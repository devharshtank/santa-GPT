# Sends a tiny request to a few Flash models, with and without a JSON schema. Prints status codes only.
param([string[]]$Models = @("gemini-flash-latest", "gemini-3.5-flash", "gemini-flash-lite-latest", "gemini-3.1-flash-lite"))
$root = Split-Path $PSScriptRoot -Parent
$key = ((Select-String -Path (Join-Path $root ".env.local") -Pattern '^GEMINI_API_KEY=(.+)$').Matches[0].Groups[1].Value).Trim()
$plain = '{"contents":[{"parts":[{"text":"Say hi in 2 words."}]}],"generationConfig":{"maxOutputTokens":20}}'
$schema = '{"contents":[{"parts":[{"text":"Give one gift idea."}]}],"generationConfig":{"maxOutputTokens":200,"responseMimeType":"application/json","responseJsonSchema":{"type":"object","properties":{"gift":{"type":"string"}},"required":["gift"]}}}'
foreach ($m in $Models) {
  foreach ($pair in @(@("plain", $plain), @("schema", $schema))) {
    try {
      $r = Invoke-WebRequest -Uri "https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent" -Method POST -ContentType "application/json" -Headers @{ "x-goog-api-key" = $key } -Body $pair[1] -UseBasicParsing -TimeoutSec 60
      "$m [$($pair[0])] $($r.StatusCode)"
    } catch {
      $resp = $_.Exception.Response
      $msg = if ($resp) { (New-Object IO.StreamReader $resp.GetResponseStream()).ReadToEnd() } else { $_.Exception.Message }
      $short = ($msg -replace '\s+', ' '); if ($short.Length -gt 200) { $short = $short.Substring(0, 200) }
      "$m [$($pair[0])] $(if ($resp) { [int]$resp.StatusCode } else { 'ERR' }) $short"
    }
  }
}
"DONE"
