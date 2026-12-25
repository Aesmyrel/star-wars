# Kyber Forge

Jeu de fan en français, conçu pour le navigateur mobile en mode portrait et jouable sur ordinateur. Le décor de glace, les pièces du sabre et les épreuves ont été créés pour ce prototype. Les notices résument des éléments du lore de Star Wars. Ce projet est indépendant et non officiel.

## Jouer

- Dans l’atelier, fais défiler les pièces horizontalement sous les cinq onglets. Touche une pièce pour l’équiper, ou un cadenas pour découvrir comment la gagner.
- Glisse sur le manche pour l’examiner. La loupe montre le sabre entier. Sur ordinateur, les flèches font pivoter le sabre quand la vue a le focus, et la touche Début rétablit l’angle initial.
- Ouvre le livre des Archives. Chacune des six épreuves combine un récit, une question et une suite de symboles à reproduire. Tu peux relire le texte et revoir la suite sans limite.
- Touche le nom du sabre pour le modifier. Enregistrer mémorise un exemplaire dans la collection. Le jeu conserve aussi automatiquement le travail en cours.

## Sur Android

Ouvre la version servie en HTTPS dans Chrome. Dans le menu ⋮, choisis « Ajouter à l’écran d’accueil », puis « Installer » si cette option est proposée. Attends que l’application ait fini de charger en ligne avant de la relancer sans connexion. La version installable utilise un service worker pour conserver les ressources.

Le fichier autonome `Kyber-Forge.html` s’ouvre directement dans un navigateur compatible JavaScript. Cette version ne nécessite ni serveur ni réseau. Les visionneuses de fichiers intégrées peuvent bloquer les scripts ou le stockage.

La collection et la progression utilisent le stockage local du navigateur. Les sauvegardes sont liées à l’adresse de l’application et au profil du navigateur. Elles ne sont pas synchronisées avec une autre adresse ou la copie HTML. Supprimer les données du site efface la progression.

## Développement

Utiliser Node.js 24 et npm. Depuis le répertoire du projet, lancer les commandes suivantes.

```sh
npm ci
npm run dev
```

Le serveur de développement écoute sur le port 3000. Pour un autre port libre, utiliser par exemple `npx vite --port 5173 --host 127.0.0.1 --strictPort`.

| Commande | Résultat |
| --- | --- |
| `npm test` | Tests des déblocages, des sauvegardes et de la géométrie |
| `npm run build` | Version web dans `dist/`, avec ressources locales et cache hors connexion |
| `npm start` | Serveur de la version compilée sur le port 3000 |
| `npm run portable` | Fichier autonome dans `portable/Kyber-Forge.html` |
| `npm run format` | Formatage des sources |

Pour héberger le jeu, servir le contenu de `dist/` à la racine d’une origine HTTPS. Le cache hors ligne est aussi disponible sur localhost. Utiliser un profil de navigateur distinct pour le développement si une ancienne version est installée à la même adresse.

Le scénario tactile se lance avec `python tests/mobile.py` quand la version compilée est servie par `npm start`. Il nécessite Playwright pour Python et Chromium. La variable `CHROMIUM` permet d’indiquer un autre chemin que `/usr/bin/chromium`. Le test utilise un profil temporaire.

## Repères dans le code

- `src/game.js` contient les cinq familles de six options, les récits, les récompenses et la validation des sauvegardes.
- `src/model.js` assemble le manche en 3D et définit les matériaux. `src/stage.js` gère les contrôles tactiles, le cadrage et la lumière. Sans WebGL 2, le jeu affiche un assemblage simplifié de vignettes.
- `src/app.js` gère les menus, la collection et les épreuves. `src/sound.js` synthétise de courts effets sonores avec Web Audio.
- `public/licenses.txt` regroupe les licences de Three.js, Lucide, Manrope, Cinzel et Orbitron. Le panorama et les cristaux ont été générés pour ce jeu. Les miniatures des pièces sont des rendus du modèle 3D.
