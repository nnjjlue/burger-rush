# Burger Rush v3 — Version Bêta (Lots 1 à 6)

Jeu de restaurant incrémental jouable sur mobile et ordinateur.

## Contenu du dossier
- `index.html` : page principale du jeu (sans serveur, fonctionne aussi hors-ligne).
- `js/game.js` : logique complète du jeu (Lots 1 à 6 + suivi des parties + options développeur masquées).
- `img/` : dossier contenant vos 23 sprites `.webp` d'origine (à ajouter sur GitHub à la racine du dépôt).

## Nouveautés incluses (Lots 1 à 6)
- **Interface (Lot 1)** : bandeau du haut agrandi, compteur de popularité `❤️` à la place de `★`, bannières et messages lisibles.
- **Progression & boutique (Lot 2)** : sushi débloqué à 100 `❤️`, 3 niveaux de bottes nommés (*Chaussures de course*, *Bottes de sept lieues*, *Sandales d’Hermès*).
- **Salle & équilibre (Lot 3)** : argent bloquant sur la table, portée d'interaction resserrée, clients assis +25 %.
- **Déplacements fluides & IA (Lot 4)** : glissement arrondi du chef, trajets directs sans escalier (*line-of-sight*), légère variation organique pour clients et serveurs, évitement doux entre personnages et serveurs intelligents qui changent de client si un comptoir est vide ou en panne.
- **Prestige & serveurs (Lot 5)** : grille évolutive **7×10 → 9×13 → 11×15** (vitesses et tailles adaptées à l'échelle), serveurs pouvant livrer depuis les **4 côtés libres** d'une table avec **tri de profondeur Y**.
- **Serveurs & réorganisation (Lot 6)** : **6 serveurs maximum** (`80 / 200 / 400 / 600 / 800 / 1000 €`, salaire `8 €`), cases d'attente placées **au plus près des cuisines**, et **suppression d'une table** en mode *Réorganiser* (remboursement 50 % du dernier palier, double confirmation, sécurité sur la dernière table).

## Outils de bêta (Options ⚙️)
- **Suivi des parties** : historique automatique enregistré à la fin de chaque service (`localStorage`), avec un bouton **Copier** pour partager les données et un bouton **Effacer** à double confirmation.
- **Afficher les options développeur** : masque par défaut les boutons `Recommencer`, `+100 €` et `Prestige +1`.

## Mise à jour rapide sur GitHub Pages
1. Ouvrez le dossier `js/` de votre dépôt sur GitHub.
2. Remplacez uniquement le fichier `js/game.js` par la nouvelle version.
3. Attendez 30 à 60 secondes puis rechargez la page `https://<votre-pseudo>.github.io/burger-rush/`.