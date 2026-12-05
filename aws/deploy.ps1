<#
.SYNOPSIS
  Automated Build & Deploy Script for SEA on AWS S3 & CloudFront
.DESCRIPTION
  Builds the production Vite bundle, uploads static assets with optimal cache headers,
  and triggers a CloudFront invalidation.
#>

param (
    [Parameter(Mandatory=$false)]
    [string]$BucketName = "sea-community-portal-prod",

    [Parameter(Mandatory=$false)]
    [string]$DistributionId = ""
)

Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "🚀 Deploying SEA Portal to AWS S3 & CloudFront Serverless" -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Cyan

# 1. Build Production Bundle
Write-Host "`n📦 Step 1: Building production bundle with Vite..." -ForegroundColor Yellow
npm.cmd run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed! Aborting deployment." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Build succeeded! Artifacts located in /dist." -ForegroundColor Green

# Check if AWS CLI is installed
$awsCheck = Get-Command aws -ErrorAction SilentlyContinue
if (-not $awsCheck) {
    Write-Host "`n⚠️  AWS CLI is not installed or not in PATH." -ForegroundColor Yellow
    Write-Host "The production bundle is built and ready in 'dist/' folder."
    Write-Host "To deploy when AWS credentials are ready, run:"
    Write-Host "  aws s3 sync dist/ s3://$BucketName/ --delete"
    if ($DistributionId) {
        Write-Host "  aws cloudfront create-invalidation --distribution-id $DistributionId --paths '/*'"
    }
    exit 0
}

# 2. Upload immutable hashed assets with 1-year cache
Write-Host "`n☁️  Step 2: Syncing fingerprinted assets (/assets) with 1-year cache..." -ForegroundColor Yellow
aws s3 sync dist/assets s3://$BucketName/assets --cache-control "public, max-age=31536000, immutable"

# 3. Upload HTML and root files with no-cache (instant updates)
Write-Host "`n📄 Step 3: Syncing root HTML & icons with no-cache policy..." -ForegroundColor Yellow
aws s3 sync dist/ s3://$BucketName/ --exclude "assets/*" --cache-control "no-cache, no-store, must-revalidate" --delete

# 4. Invalidate CloudFront Cache
if ($DistributionId) {
    Write-Host "`n🔄 Step 4: Invalidating CloudFront edge cache..." -ForegroundColor Yellow
    aws cloudfront create-invalidation --distribution-id $DistributionId --paths "/*"
    Write-Host "✅ CloudFront invalidation requested successfully!" -ForegroundColor Green
} else {
    Write-Host "`n💡 Tip: Provide -DistributionId <ID> to invalidate CloudFront cache automatically." -ForegroundColor Cyan
}

Write-Host "`n🎉 SEA Deployment Complete! Visit your CloudFront domain." -ForegroundColor Green
