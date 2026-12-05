$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$envFile = Join-Path $root '.env.deploy'
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith('#') -and $line.Contains('=')) {
      $parts = $line.Split('=', 2)
      $k = $parts[0].Trim()
      $v = $parts[1].Trim()
      [Environment]::SetEnvironmentVariable($k, $v, 'Process')
    }
  }
}

$ftpHost = $env:GODADDY_FTP_HOST
$ftpUser = $env:GODADDY_FTP_USER
$ftpPass = $env:GODADDY_FTP_PASS
$ftpDir  = if ($env:GODADDY_FTP_DIR) { $env:GODADDY_FTP_DIR.Trim('/') } else { '' }

if (-not $ftpHost -or -not $ftpUser -or -not $ftpPass) {
  Write-Error "Missing FTP credentials. Copy .env.deploy.example to .env.deploy and fill GODADDY_FTP_HOST, GODADDY_FTP_USER, and GODADDY_FTP_PASS."
  exit 1
}

Write-Host "1/2 Building production bundle..." -ForegroundColor Cyan
& npm.cmd run build
if ($LASTEXITCODE -ne 0) {
  Write-Error "Build failed."
  exit $LASTEXITCODE
}

$distDir = Join-Path $root 'dist'
$files = Get-ChildItem -Path $distDir -Recurse -File | Where-Object {
  $rel = $_.FullName.Substring($distDir.Length + 1).Replace('\', '/')
  $rel -ne 'api/config.php'
}

Write-Host "2/2 Deploying $($files.Count) files to GoDaddy ($ftpHost)..." -ForegroundColor Cyan

foreach ($file in $files) {
  $relPath = $file.FullName.Substring($distDir.Length + 1).Replace('\', '/')
  $remotePath = if ($ftpDir) { "$ftpDir/$relPath" } else { $relPath }
  $url = "ftp://$ftpHost/$remotePath"

  & curl.exe --silent --show-error --fail --ssl --ftp-create-dirs --user "${ftpUser}:${ftpPass}" -T $file.FullName $url
  if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to upload $relPath"
    exit $LASTEXITCODE
  }
  Write-Host "  Uploaded $relPath" -ForegroundColor Green
}

Write-Host "Deployment to GoDaddy completed successfully!" -ForegroundColor Cyan
