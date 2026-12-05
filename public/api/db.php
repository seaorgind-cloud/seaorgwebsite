<?php
declare(strict_types=1);

function getSeaConfig(): ?array {
  $configPath = __DIR__ . '/config.php';
  if (!file_exists($configPath)) {
    return null;
  }
  $cfg = require $configPath;
  if (!is_array($cfg) || empty($cfg['db_name']) || $cfg['db_name'] === 'YOUR_GODADDY_DB_NAME') {
    return null;
  }
  return $cfg;
}

function getSeaPdo(): ?PDO {
  $cfg = getSeaConfig();
  if (!$cfg) {
    return null;
  }

  $host = $cfg['db_host'] ?? 'localhost';
  $name = $cfg['db_name'];
  $user = $cfg['db_user'] ?? '';
  $pass = $cfg['db_pass'] ?? '';
  $dsn = "mysql:host={$host};dbname={$name};charset=utf8mb4";

  return new PDO($dsn, $user, $pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);
}
