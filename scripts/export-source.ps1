$ErrorActionPreference = 'Stop'

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$archivePath = Join-Path $projectRoot "bilsem-zeka-source-$timestamp.zip"
$stagingPath = Join-Path ([System.IO.Path]::GetTempPath()) "bilsem-zeka-share-$timestamp"

$excludedDirectories = @(
  (Join-Path $projectRoot '.git'),
  (Join-Path $projectRoot 'node_modules'),
  (Join-Path $projectRoot 'dist'),
  (Join-Path $projectRoot '.firebase'),
  (Join-Path $projectRoot 'coverage')
)
$excludedFiles = @(
  '.env',
  '.env.*',
  '*.log',
  '*serviceAccount*.json',
  '*firebase-adminsdk*.json',
  'bilsem-zeka-source-*.zip'
)

New-Item -ItemType Directory -Path $stagingPath | Out-Null
try {
  $copyArgs = @(
    $projectRoot,
    $stagingPath,
    '/E',
    '/R:1',
    '/W:1',
    '/XD'
  ) + $excludedDirectories + @('/XF') + $excludedFiles

  & robocopy @copyArgs | Out-Null
  if ($LASTEXITCODE -ge 8) {
    throw "Kaynak dosyalar arşiv hazırlama klasörüne kopyalanamadı (robocopy $LASTEXITCODE)."
  }

  $archiveItems = Get-ChildItem -LiteralPath $stagingPath -Force
  if (-not $archiveItems) {
    throw 'Arşivlenecek dosya bulunamadı.'
  }

  Compress-Archive -Path $archiveItems.FullName -DestinationPath $archivePath -CompressionLevel Optimal
  Write-Output "Kaynak arşivi oluşturuldu: $archivePath"
}
finally {
  if (Test-Path -LiteralPath $stagingPath) {
    Remove-Item -LiteralPath $stagingPath -Recurse -Force
  }
}
