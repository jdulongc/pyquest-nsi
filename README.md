# PyQuest NSI

Application web ludique dans un univers **RPG / jeu vidéo** pour réviser **Python** des bases de Première jusqu’à la **Terminale NSI** et l’**épreuve pratique du Bac**, sans installation et avec sauvegarde automatique dans le navigateur (`localStorage`).

## Accès en ligne
- **GitHub Pages** : https://jdulongc.github.io/pyquest-nsi/

## Contenu
- **6 Mondes thématiques (24 quêtes)** — tous ouverts dès le départ :
  1. **Le Village de Départ** *(Bases de Première : `if`/`return`, `return` vs `print`, boucles, maximum)*
  2. **La Forge & Le Marché** *(Listes, dictionnaires, `KeyError`, recherche dichotomique, tri par insertion)*
  3. **La Guilde des Héros** *(POO : classes, `__init__`, `self`, interactions entre objets)*
  4. **Le Donjon des Sorts** *(Piles LIFO, Files FIFO, parenthésage, inversion)*
  5. **La Tour Infinie** *(Récursivité : cas de base, `RecursionError`, listes, palindrome)*
  6. **La Carte du Monde** *(Arbres binaires, ABR, parcours infixe, parcours en largeur BFS)*
- **Arène du Bac (6 défis type Épreuve Pratique)** avec chronomètre optionnel de 10 min et estimation sur 8 pts.
- **4 formats progressifs 100 % clavier** : *Frappe guidée* (modèle non copiable coché ligne par ligne + mode mémoire), *Chasse au bug*, *Code à trous*, *Défi libre*.
- **Dojo des Commandes (16 réflexes Python)** : répétition clavier avec suivi caractère par caractère (mode guidé ou **Mémoire pure** avec bonus XP), copier-coller bloqué.
- **Solution à recopier au clavier** : afficher la solution ne remplit jamais l’éditeur automatiquement, il faut la retaper pour ancrer la syntaxe.
- **Vrai interpréteur Python 3 dans le navigateur** (Skulpt 1.2.0 embarqué localement dans `docs/vendor/skulpt/`, aucune dépendance externe).
- **Traducteur d’erreurs bienveillant en français**, **indices progressifs (3 niveaux)**, **Grimoire Python**, **Diagnostic rapide (5 questions)** et **export/import de sauvegarde JSON**.

## Lancer en local
```bash
npm install
npm start
# Ouvrir http://localhost:8080
```

## Vérifier les 30 quêtes
```bash
node scripts/verify-quests.mjs   # CPython
node scripts/verify-skulpt.mjs   # Skulpt 1.2.0
```
