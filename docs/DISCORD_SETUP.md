# Configuration de l'application Discord

À faire **une seule fois**, par le propriétaire de l'application Discord.
Sans ça, la présence s'affiche sans image (juste le texte) ou pas du tout.

## 1. Ouvrir l'application

1. Va sur https://discord.com/developers/applications
2. Ouvre l'application dont le **Client ID** est `1537886948432289853`
   (ou crée-en une nouvelle avec **New Application** et reporte son ID dans
   `native-host/src/index.js` → `CLIENT_ID`, ou via la variable d'env
   `DISCORD_CLIENT_ID`).

## 2. Identité de l'app

Onglet **General Information** :

| Champ | Valeur |
|---|---|
| **Name** | `Speedcube Master` — c'est le texte affiché après « joue à … » sur le profil |
| **App Icon** | `discord-assets/scm_logo.png` |
| **Description** | libre (ex. « Chrono et entraînement de speedcubing ») |

Tu peux laisser l'app en **privé** : le Rich Presence via RPC fonctionne sans
la passer en public, et sans soumettre à vérification.

## 3. Art Assets (les images de la présence)

Onglet **Rich Presence → Art Assets → Add Image(s)**.

Uploade les 13 fichiers du dossier `discord-assets/` de ce repo. **Le nom de la
clé doit être exactement celui-ci** (Discord met tout en minuscules) :

| Clé de l'asset | Fichier | Usage |
|---|---|---|
| `scm_logo`      | `scm_logo.png`      | petite icône, toujours affichée |
| `puzzle_2x2`    | `puzzle_2x2.png`    | grande icône quand puzzle = 2x2 |
| `puzzle_3x3`    | `puzzle_3x3.png`    | 3x3 (inclut OH / BLD / MBLD) |
| `puzzle_4x4`    | `puzzle_4x4.png`    | 4x4 |
| `puzzle_5x5`    | `puzzle_5x5.png`    | 5x5 |
| `puzzle_6x6`    | `puzzle_6x6.png`    | 6x6 |
| `puzzle_7x7`    | `puzzle_7x7.png`    | 7x7 |
| `puzzle_pyra`   | `puzzle_pyra.png`   | Pyraminx |
| `puzzle_skewb`  | `puzzle_skewb.png`  | Skewb |
| `puzzle_sq1`    | `puzzle_sq1.png`    | Square-1 |
| `puzzle_minx`   | `puzzle_minx.png`   | Megaminx |
| `puzzle_clock`  | `puzzle_clock.png`  | Clock |
| `puzzle_fto`    | `puzzle_fto.png`    | FTO |

Contraintes Discord : PNG/JPG, **512×512 minimum** (les fichiers fournis y sont
déjà), carré de préférence.

> ⚠️ Après **Save Changes**, les images mettent **quelques minutes à
> plusieurs heures** à se propager sur le CDN Discord. Une clé encore inconnue
> n'affiche simplement aucune image, sans erreur.

## 4. Vérification

1. Discord desktop ouvert et connecté.
2. Depuis le repo :
   ```bash
   cd native-host
   npm ci
   DISCORD_CLIENT_ID=1537886948432289853 node src/index.js
   ```
   (Windows PowerShell : `$env:DISCORD_CLIENT_ID='1537886948432289853'; node src/index.js`)
3. Dans un autre terminal, envoie un message de test :
   ```bash
   node -e 'const n=JSON.stringify({type:"SCM_RPC_UPDATE",payload:{state:"timing",puzzle:"3x3",sessionName:"Test",startTime:Date.now()}});const b=Buffer.alloc(4+n.length);b.writeUInt32LE(n.length,0);b.write(n,4);process.stdout.write(b)' | node src/index.js
   ```
   Le mode simple : ouvre le timer sur speedcubemaster.app avec l'extension
   installée, la présence apparaît toute seule.
4. Ton profil Discord doit montrer « Speedcube Master — En train de timer —
   3x3x3 » avec les deux images.

## Ce que le native host envoie

Voir `native-host/src/index.js` → `buildActivity()`. Résumé :

- `details` : l'état (`En train de timer`, `Inspection`, `Entraînement d'algos`, …)
- `state`  : le puzzle + le nom de session
- grande image : `puzzle_<clé>` · petite image : `scm_logo`
- bouton : « Ouvrir Speedcube Master » → https://speedcubemaster.app
- chrono : temps du solve en cours (`timing`), compte à rebours 15 s
  (`inspection`), ou temps depuis l'ouverture du timer (`idle`)
