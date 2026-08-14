#!/usr/bin/env bash
# install.sh — Linux / macOS
# Usage : ./install.sh [CHROME_EXTENSION_ID]
set -euo pipefail

HOST_NAME="com.speedcubemaster.discord_rpc"
EXTENSION_ID="${1:-__EXTENSION_ID__}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIST_DIR="$SCRIPT_DIR/../dist"
INSTALL_DIR="$HOME/.speedcubemaster-discord-rpc"

# Détecte le binaire selon l'OS
if [[ "$OSTYPE" == "darwin"* ]]; then
  BIN_SRC="$DIST_DIR/scm-discord-rpc-mac"
  CHROME_HOST_DIR="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"
  CHROME_CANARY_DIR="$HOME/Library/Application Support/Google/Chrome Canary/NativeMessagingHosts"
  FIREFOX_HOST_DIR="$HOME/Library/Application Support/Mozilla/NativeMessagingHosts"
else
  BIN_SRC="$DIST_DIR/scm-discord-rpc-linux"
  CHROME_HOST_DIR="$HOME/.config/google-chrome/NativeMessagingHosts"
  CHROME_CANARY_DIR="$HOME/.config/google-chrome-beta/NativeMessagingHosts"
  FIREFOX_HOST_DIR="$HOME/.mozilla/native-messaging-hosts"
fi

if [[ ! -f "$BIN_SRC" ]]; then
  echo "❌ Binaire introuvable : $BIN_SRC"
  echo "   Lance d'abord : npm run pkg:mac   (macOS)"
  echo "                   npm run pkg:linux  (Linux)"
  exit 1
fi

mkdir -p "$INSTALL_DIR"
cp "$BIN_SRC" "$INSTALL_DIR/scm-discord-rpc"
chmod +x "$INSTALL_DIR/scm-discord-rpc"

BIN_PATH="$INSTALL_DIR/scm-discord-rpc"

# Manifest Chrome
mkdir -p "$CHROME_HOST_DIR"
cat > "$CHROME_HOST_DIR/$HOST_NAME.json" <<EOF
{
  "name": "$HOST_NAME",
  "description": "Speedcube Master Discord RPC bridge",
  "path": "$BIN_PATH",
  "type": "stdio",
  "allowed_origins": ["chrome-extension://$EXTENSION_ID/"]
}
EOF

# Chrome Canary (si dossier parent existe)
if [[ -d "$(dirname "$CHROME_CANARY_DIR")" ]]; then
  mkdir -p "$CHROME_CANARY_DIR"
  cp "$CHROME_HOST_DIR/$HOST_NAME.json" "$CHROME_CANARY_DIR/$HOST_NAME.json"
fi

# Manifest Firefox
mkdir -p "$FIREFOX_HOST_DIR"
cat > "$FIREFOX_HOST_DIR/$HOST_NAME.json" <<EOF
{
  "name": "$HOST_NAME",
  "description": "Speedcube Master Discord RPC bridge",
  "path": "$BIN_PATH",
  "type": "stdio",
  "allowed_extensions": ["speedcubemaster-discord-rpc@speedcubemaster.app"]
}
EOF

echo "✅ Installation terminée !"
echo "   Chrome  : $CHROME_HOST_DIR/$HOST_NAME.json"
echo "   Firefox : $FIREFOX_HOST_DIR/$HOST_NAME.json"
echo ""
echo "Redémarre ton navigateur, puis installe l'extension."
