# discord-assets/

Images à uploader dans **Discord Developer Portal → ton app →
Rich Presence → Art Assets**.

Le **nom de la clé** de chaque asset doit être le nom du fichier **sans
`.png`** (`scm_logo`, `puzzle_3x3`, …). Ces noms sont ceux que
`native-host/src/index.js` passe à `setActivity()` — s'ils ne correspondent pas,
aucune image ne s'affiche.

Procédure complète : [`../docs/DISCORD_SETUP.md`](../docs/DISCORD_SETUP.md).

| Fichier | Clé | Dimensions |
|---|---|---|
| `scm_logo.png` | `scm_logo` | 1024×1024 |
| `puzzle_2x2.png` … `puzzle_7x7.png` | `puzzle_2x2` … `puzzle_7x7` | 512×512 |
| `puzzle_pyra.png` | `puzzle_pyra` | 512×512 |
| `puzzle_skewb.png` | `puzzle_skewb` | 512×512 |
| `puzzle_sq1.png` | `puzzle_sq1` | 512×512 |
| `puzzle_minx.png` | `puzzle_minx` | 512×512 |
| `puzzle_clock.png` | `puzzle_clock` | 512×512 |
| `puzzle_fto.png` | `puzzle_fto` | 512×512 |

Les PNG de puzzles sont régénérables via `scripts/generate-icons/`.
`scm_logo.png` est dérivé de `speedcube-master/public/speedcubemaster.png`.
