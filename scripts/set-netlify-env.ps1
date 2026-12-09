# Sparar Netlify-uppgifter i site/.env.local (läses av deploy.ps1 och sync-skit.mjs).
# Användning:
#   powershell -File scripts/set-netlify-env.ps1 -Token "..." -SiteId "..."
# eller utan parametrar – då frågar skriptet efter värdena.
param(
  [string]$Token = "",
  [string]$SiteId = ""
)

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$file = Join-Path $root '.env.local'

if (-not $Token)  { $Token  = Read-Host 'NETLIFY_AUTH_TOKEN' }
if (-not $SiteId) { $SiteId = Read-Host 'NETLIFY_SITE_ID' }
if (-not $Token -or -not $SiteId) {
  Write-Host 'Båda värdena behövs.' -ForegroundColor Red
  exit 1
}

$lines = @()
if (Test-Path $file) {
  $lines = Get-Content $file | Where-Object { $_ -notmatch '^\s*NETLIFY_(AUTH_TOKEN|SITE_ID)\s*=' }
}
$lines += "NETLIFY_AUTH_TOKEN=$Token"
$lines += "NETLIFY_SITE_ID=$SiteId"

# Skriv UTF-8 utan BOM så att läsarna tolkar första raden korrekt.
[System.IO.File]::WriteAllLines($file, $lines, (New-Object System.Text.UTF8Encoding($false)))

Write-Host "Sparat i $file (gitignorerad)." -ForegroundColor Green
Write-Host "Testa med: powershell -File deploy.ps1" -ForegroundColor Cyan
