# Politique de confidentialité — Speedcube Master Discord Rich Presence

_Dernière mise à jour : 2026-08-31_

## Résumé

L'extension **ne collecte, ne stocke et ne transmet aucune donnée
personnelle** à un serveur tiers. Tout se passe sur ta machine.

## Ce que fait l'extension

- Elle s'active uniquement sur `speedcubemaster.app` (et `localhost` en
  développement), comme déclaré dans `host_permissions`.
- Elle lit l'état de ta session de speedcubing affiché par la page : type de
  puzzle, nom de session, état (timer, inspection, entraînement…), horodatage
  de début.
- Elle transmet ces informations, via l'API *Native Messaging* de ton
  navigateur, à un programme local (« native host ») installé sur ton
  ordinateur.
- Le native host les communique au client **Discord installé sur ton
  ordinateur**, en local, pour afficher ta « Rich Presence ».

## Ce que l'extension ne fait pas

- Aucun serveur distant contacté par l'extension.
- Aucune télémétrie, aucun traceur, aucune publicité.
- Aucun accès à ton historique, tes autres onglets, tes identifiants.
- Aucune donnée vendue ou partagée.

## Discord

L'affichage de ta présence sur Discord est régi par la politique de
confidentialité de Discord et par tes réglages Discord (« Activité de jeu »).
Tu peux désactiver l'affichage à tout moment côté Discord, ou retirer
l'extension.

## Suppression

Désinstalle l'extension depuis `chrome://extensions` (ou `about:addons`) et
lance `uninstall.ps1` / `uninstall.sh` pour retirer le native host.

## Contact

Ouvre une issue sur le dépôt du projet.
