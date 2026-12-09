# Skapar en deploybar ZIP och öppnar Netlify Drop.
# Om NETLIFY_AUTH_TOKEN + NETLIFY_SITE_ID finns (i miljön eller i .env.local)
# deployas sajten automatiskt med Netlify CLI istället.
# Användning: powershell -File deploy.ps1
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$zip  = Join-Path $env:TEMP 'terrarium-deploy.zip'

# Läs .env.local / .env om de finns (KEY=VALUE per rad). Miljön vinner.
foreach ($name in @('.env.local', '.env')) {
  $envFile = Join-Path $root $name
  if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
      if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') {
        $k = $Matches[1]; $v = $Matches[2].Trim('"').Trim("'")
        if (-not (Test-Path "env:$k")) { Set-Item "env:$k" $v }
      }
    }
  }
}

if ($env:NETLIFY_AUTH_TOKEN -and $env:NETLIFY_SITE_ID) {
  Write-Host "🌿 Netlify-uppgifter hittade – deployar med Netlify CLI..." -ForegroundColor Green
  npx --yes netlify-cli@latest deploy --prod --dir $root --site $env:NETLIFY_SITE_ID
  exit $LASTEXITCODE
}

$exclude = @('deploy.ps1', 'tests', 'node_modules', 'package.json', 'serve.js', '.env', '.env.local')
$items = Get-ChildItem -Path $root -Force | Where-Object { $exclude -notcontains $_.Name }

if (Test-Path $zip) { Remove-Item $zip -Force }
Compress-Archive -Path $items.FullName -DestinationPath $zip -CompressionLevel Optimal

Write-Host "🌿 Deploy-zip skapad: $zip" -ForegroundColor Green
Write-Host "Inga Netlify-uppgifter hittades – öppnar Netlify Drop. Dra in ZIP:en där så får du en gratis länk." -ForegroundColor Cyan
Write-Host "Tips: kör scripts/set-netlify-env.ps1 för att spara NETLIFY_AUTH_TOKEN + NETLIFY_SITE_ID." -ForegroundColor DarkGray
Start-Process 'https://app.netlify.com/drop'
