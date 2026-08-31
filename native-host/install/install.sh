#!/usr/bin/env bash
# install.sh — macOS / Linux
#
# Installe le native messaging host "com.speedcubemaster.discord_rpc" pour
# Chrome / Chromium / Brave / Edge / Firefox.
#
# Deux modes :
#   1. Depuis une release : le binaire est fourni à côté de ce script.
#   2. Depuis les sources  : lance d'abord `npm run pkg:mac` ou `npm run pkg:linux`.
#
# Usage :
#   ./install.sh
#   ./install.sh --chrome-store-id abcdefghijklmnopabcdefghijklmnop
#   ./install.sh --extra-id id1 --extra-id id2
set -euo pipefail

HOST_NAME="com.speedcubemaster.discord_rpc"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ID stable dérivé de la clé publique figée dans extension/manifest.json ("key").
PINNED_ID="mnggeieeajjaegjljfgobcgbjlakfhkg"
FIREFOX_ID="speedcubemaster-discord-rpc@speedcubemaster.app"

CHROME_STORE_ID=""
EXTRA_IDS=()
BIN_OVERRIDE=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --chrome-store-id) CHROME_STORE_ID="$2"; shift 2 ;;
    --extra-id)        EXTRA_IDS+=("$2"); shift 2 ;;
    --bin)             BIN_OVERRIDE="$2"; shift 2 ;;
    *) echo "Option inconnue : $1"; exit 1 ;;
  esac
done

INSTALL_DIR="$HOME/.speedcubemaster-discord-rpc"

if [[ "$OSTYPE" == "darwin"* ]]; then
  BIN_NAME="scm-discord-rpc-mac"
  CHROME_DIRS=(
    "$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"
    "$HOME/Library/Application Support/Google/Chrome Beta/NativeMessagingHosts"
    "$HOME/Library/Application Support/Chromium/NativeMessagingHosts"
    "$HOME/Library/Application Support/BraveSoftware/Brave-Browser/NativeMessagingHosts"
    "$HOME/Library/Application Support/Microsoft Edge/NativeMessagingHosts"
  )
  FIREFOX_DIR="$HOME/Library/Application Support/Mozilla/NativeMessagingHosts"
else
  BIN_NAME="scm-discord-rpc-linux"
  CHROME_DIRS=(
    "$HOME/.config/google-chrome/NativeMessagingHosts"
    "$HOME/.config/google-chrome-beta/NativeMessagingHosts"
    "$HOME/.config/chromium/NativeMessagingHosts"
    "$HOME/.config/BraveSoftware/Brave-Browser/NativeMessagingHosts"
    "$HOME/.config/microsoft-edge/NativeMessagingHosts"
  )
  FIREFOX_DIR="$HOME/.mozilla/native-messaging-hosts"
fi

# Résolution du binaire
if [[ -n "$BIN_OVERRIDE" ]]; then
  BIN_SRC="$BIN_OVERRIDE"
elif [[ -f "$SCRIPT_DIR/$BIN_NAME" ]]; then
  BIN_SRC="$SCRIPT_DIR/$BIN_NAME"
else
  BIN_SRC="$SCRIPT_DIR/../dist/$BIN_NAME"
fi

if [[ ! -f "$BIN_SRC" ]]; then
  echo "Binaire introuvable : $BIN_SRC"
  echo "Depuis les sources : cd native-host && npm ci && npm run pkg:mac|pkg:linux"
  exit 1
fi

mkdir -p "$INSTALL_DIR"
cp "$BIN_SRC" "$INSTALL_DIR/scm-discord-rpc"
chmod +x "$INSTALL_DIR/scm-discord-rpc"
BIN_PATH="$INSTALL_DIR/scm-discord-rpc"

# Liste des origines Chrome autorisées
IDS=("$PINNED_ID")
[[ -n "$CHROME_STORE_ID" ]] && IDS+=("$CHROME_STORE_ID")
IDS+=("${EXTRA_IDS[@]}")

ORIGINS_JSON=""
for id in "${IDS[@]}"; do
  [[ -z "$id" ]] && continue
  ORIGINS_JSON+="\"chrome-extension://$id/\", "
done
ORIGINS_JSON="[ ${ORIGINS_JSON%, } ]"

write_chrome_manifest() {
  local dir="$1"
  mkdir -p "$dir"
  cat > "$dir/$HOST_NAME.json" <<EOF
{
  "name": "$HOST_NAME",
  "description": "Speedcube Master Discord RPC bridge",
  "path": "$BIN_PATH",
  "type": "stdio",
  "allowed_origins": $ORIGINS_JSON
}
EOF
}

for dir in "${CHROME_DIRS[@]}"; do
  # écrit seulement si le navigateur est (ou a été) installé
  if [[ -d "$(dirname "$dir")" ]]; then
    write_chrome_manifest "$dir"
  fi
done

mkdir -p "$FIREFOX_DIR"
cat > "$FIREFOX_DIR/$HOST_NAME.json" <<EOF
{
  "name": "$HOST_NAME",
  "description": "Speedcube Master Discord RPC bridge",
  "path": "$BIN_PATH",
  "type": "stdio",
  "allowed_extensions": ["$FIREFOX_ID"]
}
EOF

echo "OK - native host installe."
echo "   Binaire : $BIN_PATH"
echo "   Origines : ${IDS[*]}"
echo ""
echo "Redemarre completement ton navigateur, puis installe / recharge l'extension."
