# install.ps1 — Windows
# Lance depuis le dossier native-host/ après avoir buildé le binaire (npm run pkg:win)
param(
  [string]$ExtensionId = "__EXTENSION_ID__"
)

$ErrorActionPreference = "Stop"
$HostName   = "com.speedcubemaster.discord_rpc"
$InstallDir = "$env:APPDATA\speedcubemaster-discord-rpc"
$BinSource  = "$PSScriptRoot\..\dist\scm-discord-rpc-win.exe"
$BinDest    = "$InstallDir\scm-discord-rpc-win.exe"

if (-not (Test-Path $BinSource)) {
  Write-Error "Binaire introuvable : $BinSource`nLance d'abord : npm run pkg:win"
  exit 1
}

New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
Copy-Item -Force $BinSource $BinDest

# Génère les manifests avec le bon chemin
$chromePath  = "$InstallDir\chrome_$HostName.json"
$firefoxPath = "$InstallDir\firefox_$HostName.json"

$chromeJson = @{
  name             = $HostName
  description      = "Speedcube Master Discord RPC bridge"
  path             = $BinDest
  type             = "stdio"
  allowed_origins  = @("chrome-extension://$ExtensionId/")
} | ConvertTo-Json
[System.IO.File]::WriteAllText($chromePath, $chromeJson, [System.Text.UTF8Encoding]::new($false))

$firefoxJson = @{
  name               = $HostName
  description        = "Speedcube Master Discord RPC bridge"
  path               = $BinDest
  type               = "stdio"
  allowed_extensions = @("speedcubemaster-discord-rpc@speedcubemaster.app")
} | ConvertTo-Json
[System.IO.File]::WriteAllText($firefoxPath, $firefoxJson, [System.Text.UTF8Encoding]::new($false))

# Chrome / Edge (même clé de registre)
$chromeRegPath = "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$HostName"
New-Item -Force -Path $chromeRegPath | Out-Null
Set-ItemProperty -Path $chromeRegPath -Name "(default)" -Value $chromePath

$edgeRegPath = "HKCU:\Software\Microsoft\Edge\NativeMessagingHosts\$HostName"
New-Item -Force -Path $edgeRegPath | Out-Null
Set-ItemProperty -Path $edgeRegPath -Name "(default)" -Value $chromePath

# Firefox
$firefoxRegPath = "HKCU:\Software\Mozilla\NativeMessagingHosts\$HostName"
New-Item -Force -Path $firefoxRegPath | Out-Null
Set-ItemProperty -Path $firefoxRegPath -Name "(default)" -Value $firefoxPath

Write-Host "✅ Installation terminée !" -ForegroundColor Green
Write-Host "   Chrome/Edge : $chromePath"
Write-Host "   Firefox     : $firefoxPath"
Write-Host ""
Write-Host "Redémarre ton navigateur, puis installe l'extension."
