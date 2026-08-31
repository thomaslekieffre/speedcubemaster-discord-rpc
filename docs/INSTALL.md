# Installation (utilisateur final)

Deux morceaux à installer :

1. **L'extension** de navigateur (détecte ta session sur speedcubemaster.app).
2. **Le native host** (petit pont local qui parle à l'app Discord du bureau).

Les deux sont nécessaires. Discord **desktop** doit être lancé (le client web ne
supporte pas le Rich Presence).

---

## A. Depuis le Chrome Web Store (recommandé, quand disponible)

1. Installe l'extension : *(lien à venir)*
2. Installe le native host : télécharge le bundle de ta plateforme depuis la
   page [Releases](../../releases) :
   - `scm-discord-host-windows.zip`
   - `scm-discord-host-macos.zip`
   - `scm-discord-host-linux.zip`
3. Dézippe puis lance l'installeur :

   **Windows** (PowerShell dans le dossier dézippé) :
   ```powershell
   .\install.ps1
   ```
   Si Windows SmartScreen bloque le `.exe` : clic droit → Propriétés →
   « Débloquer », ou « Informations complémentaires » → « Exécuter quand même ».

   **macOS / Linux** :
   ```bash
   chmod +x install.sh
   ./install.sh
   ```
   macOS : au 1er lancement Gatekeeper peut bloquer le binaire non signé →
   Réglages Système → Confidentialité et sécurité → « Ouvrir quand même ».

4. **Redémarre complètement** ton navigateur et Discord.
5. Ouvre le timer sur https://speedcubemaster.app → la présence apparaît.

---

## B. Installation manuelle (hors store)

1. Télécharge `extension-chrome.zip` (ou `-firefox.zip`) depuis les
   [Releases](../../releases) et dézippe-le.
2. **Chrome / Edge / Brave** : `chrome://extensions` → active le **mode
   développeur** → **Charger l'extension non empaquetée** → choisis le dossier
   dézippé.
   L'ID affiché doit être `mnggeieeajjaegjljfgobcgbjlakfhkg` (il est figé par la
   clé publique du manifest, donc l'installeur du host le connaît déjà).
3. **Firefox** : `about:debugging` → **Ce Firefox** → **Charger un module
   temporaire** → choisis `manifest.json`. (ID fixe :
   `speedcubemaster-discord-rpc@speedcubemaster.app`.)
4. Installe le native host comme au point A.3.
5. Redémarre navigateur + Discord.

---

## Dépannage

| Symptôme | Cause probable | Fix |
|---|---|---|
| Rien sur le profil Discord | Discord desktop fermé | ouvrir Discord |
| Rien, Discord ouvert | activité masquée | Discord → Paramètres → **Activité de jeu** → activer « Afficher l'activité de jeu … » |
| Texte OK mais pas d'images | Art Assets pas encore propagés | attendre, voir `docs/DISCORD_SETUP.md` |
| `connectNative` échoue (console du service worker) | ID d'extension pas dans `allowed_origins` | relancer `install.ps1 -ChromeStoreId <id>` avec l'ID affiché dans `chrome://extensions` |
| Marche puis s'arrête | host planté | il se relance seul ; sinon relancer le navigateur |

Console de debug : `chrome://extensions` → l'extension → **service worker** →
onglet Console, filtre `[SCM-RPC]`.
