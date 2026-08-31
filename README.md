# Speedcube Master — Discord Rich Presence

Affiche ta session [Speedcube Master](https://speedcubemaster.app) dans ton
statut Discord (puzzle, état, chrono).

```
Page web (SCM) ──postMessage──► Content script ──sendMessage──► Background
   ──NativeMessaging──► Host natif ──IPC──► Discord (desktop)
```

## Installation

Utilisateur final → **[`docs/INSTALL.md`](docs/INSTALL.md)**.

Il faut deux morceaux : l'**extension** (navigateur) et le **native host**
(pont local vers le Discord du bureau). Discord **desktop** doit tourner.

## Composants

| Dossier | Rôle |
|---|---|
| `extension/` | Extension MV3. ID figé par `key` : `mnggeieeajjaegjljfgobcgbjlakfhkg` (Chrome) / `speedcubemaster-discord-rpc@speedcubemaster.app` (Firefox) |
| `native-host/` | Pont Node (`discord-rpc`) empaqueté en binaire par `pkg` |
| `native-host/install/` | `install.ps1` / `install.sh` (+ `uninstall.*`) — écrivent les manifests Native Messaging pour Chrome/Edge/Brave/Chromium/Firefox |
| `scm-integration/discord-rpc.ts` | Module à copier dans `speedcube-master/src/lib/discord-rpc.ts` (déjà intégré) |
| `discord-assets/` | Les 13 images à uploader dans le portail Discord |
| `scripts/generate-icons/` | Génération des PNG de puzzles (SVG pur) |

## Configuration Discord (une fois)

Propriétaire de l'app Discord → **[`docs/DISCORD_SETUP.md`](docs/DISCORD_SETUP.md)**.
Client ID : `1537886948432289853`. Sans les Art Assets, la présence s'affiche
sans images.

## Développement

Pré-requis : Node 18+, Discord desktop ouvert.

```bash
# Native host
cd native-host
npm ci
DISCORD_CLIENT_ID=1537886948432289853 node src/index.js   # PowerShell : $env:DISCORD_CLIENT_ID=...

# Extension (Chrome) : chrome://extensions → mode dev → charger extension/ non empaquetée
# Extension (Firefox) : about:debugging → charger extension/manifest.json
```

Debug : `chrome://extensions` → l'extension → *service worker* → Console,
filtre `[SCM-RPC]`.

## Publication

Mainteneur → **[`RELEASING.md`](RELEASING.md)**.

Un tag `v*` déclenche `.github/workflows/release.yml` : build des 3 binaires du
host, zip des extensions, bundles d'install par OS, release draft.

## Confidentialité

Aucune donnée envoyée à un serveur tiers. Voir [`PRIVACY.md`](PRIVACY.md).

## Licence

MIT
