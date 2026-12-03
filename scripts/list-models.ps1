# Lists Gemini models available to the key in .env.local that support generateContent. Prints names only.
$root = Split-Path $PSScriptRoot -Parent
$key = ((Select-String -Path (Join-Path $root ".env.local") -Pattern '^GEMINI_API_KEY=(.+)$').Matches[0].Groups[1].Value).Trim()
$r = Invoke-RestMethod -Uri "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200" -Headers @{ "x-goog-api-key" = $key } -TimeoutSec 60
$r.models | Where-Object { $_.supportedGenerationMethods -contains "generateContent" } | ForEach-Object { $_.name }
