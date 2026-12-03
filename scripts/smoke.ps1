# Smoke test for the Santa GPT API routes. Usage: powershell -File scripts/smoke.ps1 [baseUrl]
param([string]$Base = "http://localhost:3000")
$cases = @(
  @{ name = "missing relationship"; path = "/api/gifts/recommend"; body = '{"profile":{"occasion":"Christmas","budgetMax":1000}}' },
  @{ name = "bad json"; path = "/api/gifts/recommend"; body = '{oops' },
  @{ name = "valid recommend"; path = "/api/gifts/recommend"; body = '{"profile":{"relationship":"Friend","occasion":"Christmas","budgetMin":0,"budgetMax":1000,"interests":"Technology, Coffee"},"mode":"initial","previousGifts":[]}' }
)
foreach ($c in $cases) {
  try {
    $r = Invoke-WebRequest "$Base$($c.path)" -Method POST -ContentType "application/json" -Body $c.body -UseBasicParsing -TimeoutSec 120
    $txt = $r.Content
    "[$($c.name)] $($r.StatusCode) $($txt.Substring(0, [Math]::Min(600, $txt.Length)))"
  } catch {
    $resp = $_.Exception.Response
    if ($resp) {
      $t = (New-Object IO.StreamReader $resp.GetResponseStream()).ReadToEnd()
      "[$($c.name)] $([int]$resp.StatusCode) $t"
    } else { "[$($c.name)] ERR $($_.Exception.Message)" }
  }
}
