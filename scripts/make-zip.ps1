# Builds ../santa-gpt.zip without node_modules, build output, logs or secrets (.env.local).
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$zip = Join-Path (Split-Path $root -Parent) "santa-gpt.zip"
$stage = Join-Path $env:TEMP "santa-gpt-zip-stage"
$log = Join-Path $root "zip-log.txt"
try {
  if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
  New-Item -ItemType Directory -Path (Join-Path $stage "santa-gpt") | Out-Null
  robocopy $root (Join-Path $stage "santa-gpt") /E /NFL /NDL /NJH /NJS /NP `
    /XD node_modules .next .git `
    /XF .env.local .env "*.log" "*.tsbuildinfo" zip-log.txt | Out-Null
  if (Test-Path $zip) { Remove-Item $zip -Force }
  Compress-Archive -Path (Join-Path $stage "santa-gpt") -DestinationPath $zip -CompressionLevel Optimal
  $files = Get-ChildItem (Join-Path $stage "santa-gpt") -Recurse -File
  $hasSecrets = [bool]($files | Where-Object { $_.Name -in ".env.local", ".env" })
  $hasModules = [bool]($files | Where-Object { $_.FullName -match "\\node_modules\\" })
  @(
    "ZIP=$zip",
    "SIZE_KB=$([math]::Round((Get-Item $zip).Length / 1KB, 1))",
    "FILES=$($files.Count)",
    "HAS_ENV_LOCAL=$hasSecrets",
    "HAS_NODE_MODULES=$hasModules",
    "TOP=" + ((Get-ChildItem (Join-Path $stage "santa-gpt") -Force | ForEach-Object Name) -join ", ")
  ) | Set-Content $log
  Remove-Item $stage -Recurse -Force
} catch {
  "ERROR $($_.Exception.Message)" | Set-Content $log
}
