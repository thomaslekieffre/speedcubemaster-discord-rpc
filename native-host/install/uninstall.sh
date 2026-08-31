#!/usr/bin/env bash
# uninstall.sh — macOS / Linux
set -euo pipefail

HOST_NAME="com.speedcubemaster.discord_rpc"
INSTALL_DIR="$HOME/.speedcubemaster-discord-rpc"

if [[ "$OSTYPE" == "darwin"* ]]; then
  DIRS=(
    "$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"
    "$HOME/Library/Application Support/Google/Chrome Beta/NativeMessagingHosts"
    "$HOME/Library/Application Support/Chromium/NativeMessagingHosts"
    "$HOME/Library/Application Support/BraveSoftware/Brave-Browser/NativeMessagingHosts"
    "$HOME/Library/Application Support/Microsoft Edge/NativeMessagingHosts"
    "$HOME/Library/Application Support/Mozilla/NativeMessagingHosts"
  )
else
  DIRS=(
    "$HOME/.config/google-chrome/NativeMessagingHosts"
    "$HOME/.config/google-chrome-beta/NativeMessagingHosts"
    "$HOME/.config/chromium/NativeMessagingHosts"
    "$HOME/.config/BraveSoftware/Brave-Browser/NativeMessagingHosts"
    "$HOME/.config/microsoft-edge/NativeMessagingHosts"
    "$HOME/.mozilla/native-messaging-hosts"
  )
fi

for dir in "${DIRS[@]}"; do
  rm -f "$dir/$HOST_NAME.json"
done
rm -rf "$INSTALL_DIR"

echo "OK - native host desinstalle."
echo "Retire l'extension depuis chrome://extensions (ou about:addons) manuellement."
