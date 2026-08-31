# install.ps1 — Windows
#
# Installe le native messaging host "com.speedcubemaster.discord_rpc" pour
# Chrome / Edge / Brave / Firefox.
#
# Deux modes :
#   1. Depuis une release  : le .exe est fourni à côté de ce script.
#   2. Depuis les sources   : lance d'abord `npm run pkg:win` (le .exe est dans ../dist).
#
# Exemples :
#   .\install.ps1
#   .\install.ps1 -ChromeStoreId abcdefghijklmnopabcdefghijklmnop
#   .\install.ps1 -ExtraExtensionIds id1,id2

param(
  # ID de l'extension publiée sur le Chrome Web Store (connu seulement après
  # la 1re publication). Ajouté à allowed_origins s'il est fourni.
  [string]$ChromeStoreId = "",

  # IDs supplémentaires à autoriser (extension chargée non empaquetée sur une
  # autre machine, build interne, etc.).
  [string[]]$ExtraExtensionIds = @(),

  # Chemin explicite vers le binaire, sinon détection automatique.
  [string]$BinPath = ""
)

$ErrorActionPreference = "Stop"
$HostName   = "com.speedcubemaster.discord_rpc"
$InstallDir = "$env:APPDATA\speedcubemaster-discord-rpc"

# ID stable dérivé de la clé publique figée dans extension/manifest.json ("key").
# Vaut pour l'extension chargée non empaquetée ET pour un .crx signé avec cette clé.
$PinnedId = "mnggeieeajjaegjljfgobcgbjlakfhkg"

# Extension Firefox : ID fixe déclaré dans browser_specific_settings.
$FirefoxId = "speedcubemaster-discord-rpc@speedcubemaster.app"

# --- Résolution du binaire -------------------------------------------------

if (-not $BinPath) {
  $candidates = @(
    "$PSScriptRoot\scm-discord-rpc-win.exe",
    "$PSScriptRoot\..\dist\scm-discord-rpc-win.exe"
  )
  $BinPath = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
}

if (-not $BinPath -or -not (Test-Path $BinPath)) {
  Write-Error "Binaire introuvable.`nDepuis les sources : cd native-host && npm ci && npm run pkg:win"
  exit 1
}

New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
$BinDest = "$InstallDir\scm-discord-rpc-win.exe"
Copy-Item -Force $BinPath $BinDest

# --- Construction de la liste d'origines autorisées ----------------------

$ids = @($PinnedId)
if ($ChromeStoreId)      { $ids += $ChromeStoreId }
if ($ExtraExtensionIds)  { $ids += $ExtraExtensionIds }
$ids = $ids | Where-Object { $_ } | Select-Object -Unique
$origins = $ids | ForEach-Object { "chrome-extension://$_/" }

$chromePath  = "$InstallDir\chrome_$HostName.json"
$firefoxPath = "$InstallDir\firefox_$HostName.json"

$chromeJson = [ordered]@{
  name            = $HostName
  description     = "Speedcube Master Discord RPC bridge"
  path            = $BinDest
  type            = "stdio"
  allowed_origins = @($origins)
} | ConvertTo-Json -Depth 5
[System.IO.File]::WriteAllText($chromePath, $chromeJson, [System.Text.UTF8Encoding]::new($false))

$firefoxJson = [ordered]@{
  name               = $HostName
  description        = "Speedcube Master Discord RPC bridge"
  path               = $BinDest
  type               = "stdio"
  allowed_extensions = @($FirefoxId)
} | ConvertTo-Json -Depth 5
[System.IO.File]::WriteAllText($firefoxPath, $firefoxJson, [System.Text.UTF8Encoding]::new($false))

# --- Clés de registre ---------------------------------------------------

$chromiumHives = @(
  "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$HostName",
  "HKCU:\Software\Microsoft\Edge\NativeMessagingHosts\$HostName",
  "HKCU:\Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\$HostName",
  "HKCU:\Software\Chromium\NativeMessagingHosts\$HostName"
)
foreach ($hive in $chromiumHives) {
  New-Item -Force -Path $hive | Out-Null
  Set-ItemProperty -Path $hive -Name "(default)" -Value $chromePath
}

$firefoxHive = "HKCU:\Software\Mozilla\NativeMessagingHosts\$HostName"
New-Item -Force -Path $firefoxHive | Out-Null
Set-ItemProperty -Path $firefoxHive -Name "(default)" -Value $firefoxPath

Write-Host "OK - native host installe." -ForegroundColor Green
Write-Host "   Binaire        : $BinDest"
Write-Host "   Manifest Chrome : $chromePath"
Write-Host "   Origines        : $($ids -join ', ')"
Write-Host ""
Write-Host "Redemarre completement ton navigateur, puis installe / recharge l'extension."
