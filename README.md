# Speedcube Master — Discord Rich Presence

Affiche ta session [Speedcube Master](https://speedcubemaster.app) dans ton statut Discord.

![Discord Rich Presence preview](docs/preview.png)

## Fonctionnement

```
Page web (SCM) ──postMessage──► Content script ──sendMessage──► Background ──NativeMessaging──► Host Node.js ──IPC──► Discord
```

## Installation

### 1. Créer une application Discord

1. Va sur [discord.com/developers/applications](https://discord.com/developers/applications) → **New Application**
2. Copie le **Client ID** (tu en auras besoin à l'étape 3)
3. Dans **Rich Presence → Art Assets**, upload les images :
   - `scm_logo` — logo Speedcube Master
   - `puzzle_3x3`, `puzzle_2x2`, `puzzle_4x4`, etc. — icônes des puzzles

### 2. Installer le native host

Télécharge le binaire correspondant à ton OS depuis les [Releases](../../releases).

**Windows**
```powershell
# Dans le dossier téléchargé
.\install.ps1 -ExtensionId EXTENSION_ID
```

**macOS / Linux**
```bash
chmod +x install.sh
./install.sh EXTENSION_ID
```

> `EXTENSION_ID` est l'ID de l'extension Chrome (visible dans `chrome://extensions` après installation).  
> Pour Firefox, l'ID est fixe : `speedcubemaster-discord-rpc@speedcubemaster.app`.

### 3. Configurer le Client ID

Ouvre le binaire installé et remplace `YOUR_DISCORD_CLIENT_ID` par ton Client ID, **ou** définis la variable d'environnement :

```bash
DISCORD_CLIENT_ID=123456789012345678
```

### 4. Installer l'extension

- **Chrome** : [Chrome Web Store](#) *(lien à venir)*
- **Firefox** : [Firefox Add-ons](#) *(lien à venir)*

### 5. Redémarre Discord et ton navigateur

La présence s'affiche dès que tu ouvres le timer sur Speedcubemaster.app.

---

## Développement

### Prérequis

- Node.js 18+
- Discord ouvert sur le bureau

### Native host

```bash
cd native-host
npm install
DISCORD_CLIENT_ID=ton_client_id node src/index.js
```

### Extension (Chrome)

1. `chrome://extensions` → activer le mode développeur
2. **Charger l'extension non empaquetée** → sélectionner le dossier `extension/`
3. Copie l'ID généré et passe-le à l'installeur du host

### Extension (Firefox)

1. `about:debugging` → **Ce Firefox** → **Charger un module complémentaire temporaire**
2. Sélectionne `extension/manifest.json`

---

## Intégration dans Speedcube Master

Copier `scm-integration/discord-rpc.ts` dans `speedcube-master/src/lib/discord-rpc.ts`, puis appeler `updateDiscordPresence()` dans les composants timer/drill/review.

Voir les commentaires du fichier pour les exemples d'usage.

---

## Licence

MIT
