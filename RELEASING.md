# Publication (mainteneur)

## Vue d'ensemble

| Composant | Où | Identité |
|---|---|---|
| Extension Chrome | Chrome Web Store | ID attribué par le Store à la 1re publication |
| Extension Chrome (hors store) | GitHub Releases (`extension-chrome.zip`) | `mnggeieeajjaegjljfgobcgbjlakfhkg` (figé par `key` du manifest) |
| Extension Firefox | AMO ou hors store | `speedcubemaster-discord-rpc@speedcubemaster.app` (figé) |
| Native host | GitHub Releases (3 bundles OS) | — |
| App Discord | portail dev Discord | Client ID `1537886948432289853` |

## 0. Pré-requis une fois

- App Discord configurée : voir `docs/DISCORD_SETUP.md`.
- Compte **Chrome Web Store Developer** (5 $ une fois) : https://chrome.google.com/webstore/devconsole
- (option) Compte **Firefox AMO** (gratuit) : https://addons.mozilla.org/developers/

## 1. Bump de version

Mettre le même numéro dans :

- `extension/manifest.json` → `version`
- `native-host/package.json` → `version`

Commit, puis tag :

```bash
git tag v1.1.0
git push origin v1.1.0
```

Le workflow `.github/workflows/release.yml` construit et crée une **release
draft** avec :

- `extension-chrome.zip`, `extension-firefox.zip`
- `scm-discord-host-windows.zip` / `-macos.zip` / `-linux.zip`
  (installeur + binaire ensemble)

Vérifier la draft puis la publier.

## 2. Chrome Web Store

### Première publication (résout le problème d'ID)

1. Envoyer `extension-chrome.zip` sur le dashboard développeur.
2. Le Store attribue un **ID définitif** (32 lettres). Le noter.
3. Le Store fournit aussi la **clé publique** de l'item (onglet *Package* →
   *View public key*). **Remplacer** la valeur `key` de `extension/manifest.json`
   par celle-ci pour que la version hors-store ait le **même ID** que la version
   Store. Refaire un build/tag.
4. Mettre l'ID Store dans la doc d'install du host :
   - soit les utilisateurs lancent `install.ps1 -ChromeStoreId <id>` /
     `install.sh --chrome-store-id <id>`,
   - soit on fige l'ID Store en dur dans `install.ps1` / `install.sh`
     (variable `PinnedId` / `PINNED_ID` — en ajouter un 2e) et on rebuild les
     bundles.

> Tant que l'étape 3 n'est pas faite, l'ID Store ≠ ID hors-store : le host doit
> autoriser les deux (`allowed_origins` accepte une liste).

### Champs du Store

- Catégorie : *Productivity*
- Politique de confidentialité (URL obligatoire) : héberger `PRIVACY.md`
  (ex. page GitHub Pages ou section du site).
- Justification des permissions :
  - `nativeMessaging` : communiquer avec le pont Discord local
  - `scripting` + `tabs` : injecter le script de détection sur
    speedcubemaster.app uniquement (voir `host_permissions`)
- Captures d'écran : 1280×800, montrer la présence sur un profil Discord.

### Mises à jour suivantes

Envoyer le nouveau `extension-chrome.zip` (version incrémentée). L'ID ne change
plus.

## 3. Firefox

- Hors store : `extension-firefox.zip` + `about:debugging` (temporaire) ou
  `web-ext sign` pour un `.xpi` auto-signé.
- AMO : soumettre le zip, l'ID `browser_specific_settings.gecko.id` est conservé.

## 4. Native host — notes de signature

- **Windows** : le `.exe` `pkg` n'est pas signé → SmartScreen. Pour lever le
  warning il faut un certificat *Authenticode* (OV/EV). Doc utilisateur =
  « Informations complémentaires → Exécuter quand même » en attendant.
- **macOS** : binaire non signé → Gatekeeper. Pour distribuer largement :
  `codesign` avec un *Developer ID* + `notarytool`. Sinon doc =
  « Ouvrir quand même » dans Réglages Système.
- **Linux** : rien à signer.

## 5. Checklist de release

- [ ] `docs/DISCORD_SETUP.md` appliqué (assets propagés)
- [ ] versions alignées `manifest.json` / `package.json`
- [ ] tag poussé, workflow vert
- [ ] release draft vérifiée (5 fichiers présents) puis publiée
- [ ] `extension-chrome.zip` installable non empaqueté, ID attendu
- [ ] `install.ps1` / `install.sh` testés sur un compte neuf par OS
- [ ] présence visible sur un profil Discord tiers
- [ ] (si CWS) ID Store ajouté à la conf du host
