# uninstall.ps1 — Windows
# Retire le native messaging host et ses manifests.

$ErrorActionPreference = "SilentlyContinue"
$HostName   = "com.speedcubemaster.discord_rpc"
$InstallDir = "$env:APPDATA\speedcubemaster-discord-rpc"

$hives = @(
  "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$HostName",
  "HKCU:\Software\Microsoft\Edge\NativeMessagingHosts\$HostName",
  "HKCU:\Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\$HostName",
  "HKCU:\Software\Chromium\NativeMessagingHosts\$HostName",
  "HKCU:\Software\Mozilla\NativeMessagingHosts\$HostName"
)
foreach ($hive in $hives) { Remove-Item -Recurse -Force -Path $hive }

if (Test-Path $InstallDir) { Remove-Item -Recurse -Force -Path $InstallDir }

Write-Host "OK - native host desinstalle." -ForegroundColor Green
Write-Host "Retire l'extension depuis chrome://extensions (ou about:addons) manuellement."
