# uninstall-autostart.ps1 — ta bort autostart + stoppa körande watcher
param([string]$Name = 'GaGGo-Skit-Sync')

# schemalagd uppgift (om sådan skapades med admin)
schtasks /Delete /TN $Name /F 2>$null | Out-Null

# autostart-fil i Startup-mappen
$startup = [Environment]::GetFolderPath('Startup')
if (-not $startup) { $startup = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup' }
$cmdFile = Join-Path $startup "$Name.cmd"
if (Test-Path $cmdFile) { Remove-Item $cmdFile -Force }

# stoppa körande watcher-processer
Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
  Where-Object { $_.CommandLine -match 'sync-skit\.mjs' -and $_.CommandLine -match '--watch' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

Write-Host "🗑️ Borttaget '$Name' (autostart + schemalagd uppgift) och stoppat körande watchers." -ForegroundColor Yellow
