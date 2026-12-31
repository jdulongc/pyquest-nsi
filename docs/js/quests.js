// Catalogue complet de PyQuest NSI : 6 mondes (24 quêtes) + Arène du Bac (6 défis)
// + Diagnostic rapide (5 questions) + Grimoire Python + Badges.

export const WORLDS = [
  {
    id: 'm1',
    number: 1,
    name: 'Le Village de Départ',
    chapter: 'Bases de Première',
    subtitle: 'Variables, conditions, boucles et return vs print',
    description:
      'Reprends des bases solides sans pression : soigner ton héros, calculer des coups critiques et ramasser ton premier butin.',
    scene: 'village',
    color: '#2eb872',
    recommendedLabel: 'Idéal pour reprendre confiance',
  },
  {
    id: 'm2',
    number: 2,
    name: 'La Forge & Le Marché',
    chapter: 'Listes, Dicos & Algos',
    subtitle: 'Filtrage, dictionnaires, dichotomie et tri',
    description:
      'Gère ton inventaire comme un pro, fouille un bestiaire trié en un éclair et forge un tri par insertion.',
    scene: 'forge',
    color: '#e89b2d',
    recommendedLabel: 'Incontournable pour les DS',
  },
  {
    id: 'm3',
    number: 3,
    name: 'La Guilde des Héros',
    chapter: 'Programmation Orientée Objet',
    subtitle: 'Classes, attributs, self et méthodes',
    description:
      'Donne vie à tes propres personnages de RPG et construis un sac à dos réutilisable grâce aux classes Python.',
    scene: 'arena',
    color: '#4aa8d8',
    recommendedLabel: 'Chapitre clé de Terminale',
  },
  {
    id: 'm4',
    number: 4,
    name: 'Le Donjon des Sorts',
    chapter: 'Piles & Files',
    subtitle: 'Structures linéaires LIFO et FIFO',
    description:
      'Enchaîne les combos magiques avec des piles, ouvre le portail des monstres avec des files et vérifie tes incantations.',
    scene: 'dungeon',
    color: '#d97742',
    recommendedLabel: 'Très fréquent au Bac',
  },
  {
    id: 'm5',
    number: 5,
    name: 'La Tour Infinie',
    chapter: 'Récursivité',
    subtitle: 'Cas de base, appels récursifs et terminaison',
    description:
      'Gravis une tour dont chaque étage appelle le précédent. Apprivoise enfin la récursivité sans tourner en boucle.',
    scene: 'tower',
    color: '#e0a938',
    recommendedLabel: 'Le boss redouté — démystifié',
  },
  {
    id: 'm6',
    number: 6,
    name: 'La Carte du Monde',
    chapter: 'Arbres & Graphes',
    subtitle: 'Arbres binaires, ABR et parcours BFS',
    description:
      'Explore les arbres de compétences, recherche dans un ABR et trouve le chemin dans les royaumes connectés.',
    scene: 'map',
    color: '#38b2ac',
    recommendedLabel: 'Niveau sommet Terminale',
  },
];

export const BAC_WORLD = {
  id: 'bac',
  name: 'Arène du Bac',
  chapter: 'Épreuve Pratique NSI',
  subtitle: '6 défis inspirés des sujets officiels (8 pts / 20)',
  description:
    'Entraîne-toi sur des exercices courts très rentables pour remonter rapidement ta moyenne et arriver serein le jour J.',
  scene: 'bac',
  color: '#e89b2d',
};

export const TYPE_LABELS = {
  guided: 'Frappe guidée',
  bug: 'Chasse au bug',
  fill: 'Code à trous',
  code: 'Défi libre',
  bac: 'Épreuve pratique',
};

export const QUESTS = [
  // =========================================================================
  // MONDE 1 — Le Village de Départ (Bases de Première)
  // =========================================================================
  {
    id: 'm1_q1',
    worldId: 'm1',
    order: 1,
    type: 'guided',
    title: 'Potion de Soin',
    story:
      "Ton héros sort d'une escarmouche contre un gobelin. Il boit une potion rouge, mais ses points de vie (PV) ne doivent jamais dépasser son maximum !",
    objective:
      'Tape au clavier la fonction `soigner(pv, soin, pv_max)` qui renvoie les nouveaux PV du héros, plafonnés à `pv_max`.',
    conceptTag: 'Fonctions & if/return',
    xp: 60,
    starterCode: '# Tape la fonction soigner(pv, soin, pv_max) ci-dessous\n',
    guidedLines: [
      { id: 'l1', text: 'def soigner(pv, soin, pv_max):', targetOrder: 0, targetIndent: 0 },
      { id: 'l2', text: 'nouveaux_pv = pv + soin', targetOrder: 1, targetIndent: 1 },
      { id: 'l3', text: 'if nouveaux_pv > pv_max:', targetOrder: 2, targetIndent: 1 },
      { id: 'l4', text: 'return pv_max', targetOrder: 3, targetIndent: 2 },
      { id: 'l5', text: 'return nouveaux_pv', targetOrder: 4, targetIndent: 1 },
    ],
    solution: `def soigner(pv, soin, pv_max):
    nouveaux_pv = pv + soin
    if nouveaux_pv > pv_max:
        return pv_max
    return nouveaux_pv`,
    hints: [
      'Commence toujours par la ligne `def ...:` sans indentation, puis calcule `nouveaux_pv` à l’intérieur.',
      'Teste avec `if nouveaux_pv > pv_max:` si le soin dépasse le maximum autorisé.',
      'Dans le `if`, décale `return pv_max` de 2 crans (8 espaces). Le `return nouveaux_pv` final reste décalé d’un seul cran (4 espaces).',
    ],
    explanation:
      'En Python, `return` quitte immédiatement la fonction. Donc si `nouveaux_pv > pv_max` est vrai, on renvoie `pv_max` et la dernière ligne n’est pas exécutée.',
    stagePreset: { scene: 'village', heroHp: 45, heroMaxHp: 100, potion: 35, label: 'soigner(45, 35, 100)' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("soigner(45, 35, 100)", soigner(45, 35, 100), 80)
_check("Plafond atteint : soigner(85, 30, 100)", soigner(85, 30, 100), 100)
_check("Déjà au max : soigner(100, 15, 100)", soigner(100, 15, 100), 100)
_check("Soin nul : soigner(20, 0, 100)", soigner(20, 0, 100), 20)
`,
  },
  {
    id: 'm1_q2',
    worldId: 'm1',
    order: 2,
    type: 'bug',
    title: 'Coup Critique',
    story:
      "Le forgeron a codé le calcul des dégâts d'une épée, mais le jeu reçoit `None` au lieu d'un nombre, et les coups critiques frappent deux fois moins fort que prévu !",
    objective:
      'Corrige `calculer_degats(base, critique)` : si `critique` est `True`, les dégâts sont doublés (`base * 2`) ; sinon ils valent `base`. La fonction doit RENVOYER le résultat.',
    conceptTag: 'return vs print & booléens',
    xp: 75,
    starterCode: `def calculer_degats(base, critique):
    if critique == True:
        print(base * 2)
    else:
        print(base)
`,
    solution: `def calculer_degats(base, critique):
    if critique:
        return base * 2
    return base`,
    hints: [
      'Regarde le mot-clé utilisé pour sortir la valeur : la fonction affiche au lieu de renvoyer !',
      'Remplace les deux `print(...)` par `return ...`.',
      'En Python, tu peux écrire `return base * 2` dans le `if` et `return base` dans le `else`.',
    ],
    explanation:
      'C’est le piège n°1 au lycée : `print()` écrit pour un humain dans la console, mais la fonction renvoie `None`. Il faut utiliser `return` pour que le résultat soit réutilisable.',
    stagePreset: { scene: 'village', heroHp: 100, heroMaxHp: 100, attackBase: 25, crit: true, label: 'calculer_degats(25, True)' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("Coup normal : calculer_degats(25, False)", calculer_degats(25, False), 25)
_check("Coup critique : calculer_degats(25, True)", calculer_degats(25, True), 50)
_check("Dégâts faibles : calculer_degats(7, True)", calculer_degats(7, True), 14)
_check("Attaque nulle : calculer_degats(0, True)", calculer_degats(0, True), 0)
`,
  },
  {
    id: 'm1_q3',
    worldId: 'm1',
    order: 3,
    type: 'fill',
    title: 'Récolte de Pièces',
    story:
      "Après le raid du village, tu ouvres plusieurs coffres contenant chacun un nombre de pièces d'or.",
    objective:
      'Complète `total_pieces(coffres)` en remplaçant les `___` pour additionner toutes les pièces contenues dans la liste `coffres`.',
    conceptTag: 'Boucle for & accumulateur',
    xp: 80,
    starterCode: `def total_pieces(coffres):
    total = ___
    for pieces in ___:
        total = total + ___
    return ___
`,
    solution: `def total_pieces(coffres):
    total = 0
    for pieces in coffres:
        total = total + pieces
    return total`,
    hints: [
      'Avant de compter, combien de pièces as-tu dans ta bourse ? `0`.',
      'La boucle doit parcourir la liste `coffres` élément par élément.',
      'À chaque tour, ajoute `pieces` à `total`, puis renvoie `total` à la fin (en dehors de la boucle).',
    ],
    explanation:
      'Le motif « accumulateur » (`total = 0`, boucle qui fait `total = total + x`, puis `return total`) est partout en NSI. Attention : le `return` est toujours après la boucle !',
    stagePreset: { scene: 'village', coins: [12, 30, 8, 25], label: 'total_pieces([12, 30, 8, 25])' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("Plusieurs coffres [12, 30, 8, 25]", total_pieces([12, 30, 8, 25]), 75)
_check("Un seul coffre [42]", total_pieces([42]), 42)
_check("Aucun coffre []", total_pieces([]), 0)
_check("Coffres vides [0, 0, 5]", total_pieces([0, 0, 5]), 5)
`,
  },
  {
    id: 'm1_q4',
    worldId: 'm1',
    order: 4,
    type: 'code',
    title: 'Trésor Légendaire',
    story:
      "Un marchand t'offre de choisir un seul coffre parmi ceux alignés devant toi. Tu veux trouver la plus grande valeur **sans utiliser la fonction `max()`**.",
    objective:
      'Écris `meilleur_coffre(coffres)` qui renvoie la plus grande valeur d’une liste non vide `coffres` (sans appeler `max`).',
    conceptTag: 'Recherche de maximum',
    xp: 100,
    starterCode: `def meilleur_coffre(coffres):
    # Initialise le meilleur avec le premier coffre
    # puis parcours les autres pour garder le plus grand
    pass
`,
    solution: `def meilleur_coffre(coffres):
    maxi = coffres[0]
    for valeur in coffres:
        if valeur > maxi:
            maxi = valeur
    return maxi`,
    hints: [
      'Initialise `maxi = coffres[0]` (ne mets pas `0`, car la liste pourrait contenir des nombres négatifs !).',
      'Parcours chaque `valeur` dans `coffres` avec une boucle `for`.',
      'Si `valeur > maxi`, mets à jour `maxi = valeur`. À la fin de la boucle, `return maxi`.',
    ],
    explanation:
      'Initialiser le maximum avec `coffres[0]` évite les bugs si les nombres sont négatifs. Cet algorithme classique tombe très souvent à l’épreuve pratique du Bac.',
    stagePreset: { scene: 'village', coins: [18, 64, 32, 95, 41], best: 95, label: 'meilleur_coffre([18, 64, 32, 95, 41])' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("Coffres classiques [18, 64, 32, 95, 41]", meilleur_coffre([18, 64, 32, 95, 41]), 95)
_check("Max au début [50, 10, 20]", meilleur_coffre([50, 10, 20]), 50)
_check("Valeurs négatives [-12, -3, -25]", meilleur_coffre([-12, -3, -25]), -3)
_check("Un seul élément [7]", meilleur_coffre([7]), 7)
`,
  },

  // =========================================================================
  // MONDE 2 — La Forge & Le Marché (Listes, Dicos, Dichotomie, Tris)
  // =========================================================================
  {
    id: 'm2_q1',
    worldId: 'm2',
    order: 1,
    type: 'guided',
    title: 'Armes Épiques',
    story:
      "Le forgeron expose des dizaines d'épées, mais tu ne veux garder que celles dont la puissance est supérieure ou égale à `seuil`.",
    objective:
      'Tape au clavier `filtrer_armes(puissances, seuil)` qui renvoie une nouvelle liste contenant uniquement les puissances `>= seuil`.',
    conceptTag: 'Filtrage de liste & .append()',
    xp: 75,
    starterCode: '# Tape la fonction filtrer_armes(puissances, seuil) ci-dessous\n',
    guidedLines: [
      { id: 'l1', text: 'def filtrer_armes(puissances, seuil):', targetOrder: 0, targetIndent: 0 },
      { id: 'l2', text: 'epiques = []', targetOrder: 1, targetIndent: 1 },
      { id: 'l3', text: 'for p in puissances:', targetOrder: 2, targetIndent: 1 },
      { id: 'l4', text: 'if p >= seuil:', targetOrder: 3, targetIndent: 2 },
      { id: 'l5', text: 'epiques.append(p)', targetOrder: 4, targetIndent: 3 },
      { id: 'l6', text: 'return epiques', targetOrder: 5, targetIndent: 1 },
    ],
    solution: `def filtrer_armes(puissances, seuil):
    epiques = []
    for p in puissances:
        if p >= seuil:
            epiques.append(p)
    return epiques`,
    hints: [
      'Crée d’abord une liste vide `epiques = []` juste après la ligne `def`.',
      'Dans la boucle `for p in puissances:`, teste `if p >= seuil:`.',
      'Ajoute `p` avec `epiques.append(p)` (3 crans d’indentation), puis renvoie `epiques` tout à la fin (1 cran).',
    ],
    explanation:
      'Pour filtrer une liste sans la casser, on crée une liste vide et on ajoute (`append`) seulement les éléments qui valident la condition.',
    stagePreset: { scene: 'forge', bars: [22, 58, 35, 74, 49, 88], threshold: 50, label: 'seuil >= 50' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("Filtrer >= 50", filtrer_armes([22, 58, 35, 74, 49, 88], 50), [58, 74, 88])
_check("Égalité incluse", filtrer_armes([10, 50, 49], 50), [50])
_check("Aucune arme", filtrer_armes([5, 12, 18], 40), [])
_check("Liste vide", filtrer_armes([], 10), [])
`,
  },
  {
    id: 'm2_q2',
    worldId: 'm2',
    order: 2,
    type: 'bug',
    title: 'Inventaire du Marchand',
    story:
      "Le marchand veut compter combien de fois chaque objet apparaît dans ton sac de butin, mais son programme plante avec un `KeyError` dès qu'un objet est nouveau !",
    objective:
      'Corrige `compter_loot(butin)` pour qu’elle renvoie un dictionnaire `{objet: nombre}` sans provoquer de `KeyError`.',
    conceptTag: 'Dictionnaires & KeyError',
    xp: 90,
    starterCode: `def compter_loot(butin):
    compteur = {}
    for objet in butin:
        compteur[objet] = compteur[objet] + 1
    return compteur
`,
    solution: `def compter_loot(butin):
    compteur = {}
    for objet in butin:
        if objet in compteur:
            compteur[objet] = compteur[objet] + 1
        else:
            compteur[objet] = 1
    return compteur`,
    hints: [
      'Pourquoi Python lève-t-il `KeyError` au premier objet ? Parce que la clé `objet` n’existe pas encore dans `compteur` !',
      'Ajoute un test `if objet in compteur:` avant d’additionner 1.',
      'Dans le `else:`, initialise la première apparition avec `compteur[objet] = 1`.',
    ],
    explanation:
      'Compter des occurrences avec un dictionnaire suit toujours la même règle : si la clé existe on incrémente, sinon on l’initialise à `1`.',
    stagePreset: { scene: 'forge', bars: [3, 2, 1, 4], label: 'compter_loot(butin)' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("Butin varié", compter_loot(["epee", "potion", "epee", "arc", "potion", "epee"]), {"epee": 3, "potion": 2, "arc": 1})
_check("Butin vide", compter_loot([]), {})
_check("Un seul type", compter_loot(["gemme", "gemme"]), {"gemme": 2})
`,
  },
  {
    id: 'm2_q3',
    worldId: 'm2',
    order: 3,
    type: 'fill',
    title: 'Bestiaire Trié',
    story:
      "Le grand bestiaire du royaume contient des niveaux de monstres **déjà triés par ordre croissant**. Trouve vite si le niveau `cible` s'y trouve grâce à la recherche dichotomique !",
    objective:
      'Complète `recherche_dicho(niveaux, cible)` qui renvoie l’indice de `cible` dans la liste triée `niveaux`, ou `-1` si elle est absente.',
    conceptTag: 'Recherche dichotomique',
    xp: 110,
    starterCode: `def recherche_dicho(niveaux, cible):
    gauche = 0
    droite = len(niveaux) - 1
    while gauche <= ___:
        milieu = (gauche + droite) // ___
        if niveaux[milieu] == cible:
            return ___
        elif niveaux[milieu] < cible:
            gauche = milieu + 1
        else:
            droite = milieu - ___
    return -1
`,
    solution: `def recherche_dicho(niveaux, cible):
    gauche = 0
    droite = len(niveaux) - 1
    while gauche <= droite:
        milieu = (gauche + droite) // 2
        if niveaux[milieu] == cible:
            return milieu
        elif niveaux[milieu] < cible:
            gauche = milieu + 1
        else:
            droite = milieu - 1
    return -1`,
    hints: [
      'On continue la recherche tant que la zone est non vide : `gauche <= droite`.',
      'Le milieu s’obtient par division entière par `2` (`// 2`).',
      'Si `niveaux[milieu] == cible`, on renvoie l’indice `milieu`. Sinon, si c’est trop grand, on recule `droite = milieu - 1`.',
    ],
    explanation:
      'La dichotomie divise la zone de recherche par 2 à chaque tour : elle est beaucoup plus rapide qu’une boucle simple (complexité logarithmique). Attention à ne jamais oublier `+ 1` et `- 1` pour éviter la boucle infinie !',
    stagePreset: { scene: 'forge', bars: [5, 12, 20, 34, 48, 63, 79, 95], highlight: 48, label: 'dichotomie sur 8 entrées' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("Trouvé au milieu", recherche_dicho([5, 12, 20, 34, 48, 63, 79, 95], 34), 3)
_check("Trouvé au début", recherche_dicho([5, 12, 20, 34, 48], 5), 0)
_check("Trouvé à la fin", recherche_dicho([5, 12, 20, 34, 48], 48), 4)
_check("Absent", recherche_dicho([5, 12, 20, 34, 48], 15), -1)
_check("Liste vide", recherche_dicho([], 10), -1)
`,
  },
  {
    id: 'm2_q4',
    worldId: 'm2',
    order: 4,
    type: 'code',
    title: 'Tri de la Forge',
    story:
      "Le maître forgeron veut ranger les lames par ordre croissant de puissance, **sans tricher avec `.sort()` ni `sorted()`**.",
    objective:
      'Écris `trier_puissances(tab)` qui renvoie une liste triée par ordre croissant (tri par insertion ou par sélection). Ne modifie pas l’ordre avec `.sort()` ou `sorted()`.',
    conceptTag: 'Tri par insertion',
    xp: 120,
    starterCode: `def trier_puissances(tab):
    copie = list(tab)
    # Implémente le tri par insertion ou par sélection sur copie
    return copie
`,
    solution: `def trier_puissances(tab):
    copie = list(tab)
    for i in range(1, len(copie)):
        cle = copie[i]
        j = i - 1
        while j >= 0 and copie[j] > cle:
            copie[j + 1] = copie[j]
            j -= 1
        copie[j + 1] = cle
    return copie`,
    hints: [
      'Principe du tri par insertion : on suppose le début `copie[0..i-1]` déjà trié, et on insère `cle = copie[i]` au bon endroit.',
      'Utilise une boucle `while j >= 0 and copie[j] > cle:` qui décale les éléments plus grands vers la droite.',
      'À la sortie du `while`, place `copie[j + 1] = cle`.',
    ],
    explanation:
      'Le tri par insertion est redoutable sur les petites listes ou celles presque triées. Retiens l’image des cartes à jouer qu’on insère une par une dans sa main.',
    stagePreset: { scene: 'forge', bars: [72, 18, 54, 9, 41, 88, 27], sorting: true, label: 'Tri par insertion' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("Liste désordonnée", trier_puissances([72, 18, 54, 9, 41]), [9, 18, 41, 54, 72])
_check("Doublons", trier_puissances([5, 2, 5, 1, 2]), [1, 2, 2, 5, 5])
_check("Déjà triée", trier_puissances([1, 2, 3]), [1, 2, 3])
_check("Liste vide", trier_puissances([]), [])
_check("Un élément", trier_puissances([42]), [42])
`,
  },

  // =========================================================================
  // MONDE 3 — La Guilde des Héros (POO)
  // =========================================================================
  {
    id: 'm3_q1',
    worldId: 'm3',
    order: 1,
    type: 'guided',
    title: 'Fiche de Héros',
    story:
      "Bienvenue à la Guilde ! Avant de partir en donjon, il faut définir le modèle (`class`) d'un héros avec son nom, ses points de vie et une méthode pour savoir s'il est encore debout.",
    objective:
      'Tape au clavier `class Heros` avec `__init__(self, nom, pv)` et `est_vivant(self)` qui renvoie `True` si `self.pv > 0`.',
    conceptTag: 'POO : classe & __init__',
    xp: 85,
    starterCode: '# Tape la classe Heros ci-dessous\n',
    guidedLines: [
      { id: 'l1', text: 'class Heros:', targetOrder: 0, targetIndent: 0 },
      { id: 'l2', text: 'def __init__(self, nom, pv):', targetOrder: 1, targetIndent: 1 },
      { id: 'l3', text: 'self.nom = nom', targetOrder: 2, targetIndent: 2 },
      { id: 'l4', text: 'self.pv = pv', targetOrder: 3, targetIndent: 2 },
      { id: 'l5', text: 'def est_vivant(self):', targetOrder: 4, targetIndent: 1 },
      { id: 'l6', text: 'return self.pv > 0', targetOrder: 5, targetIndent: 2 },
    ],
    solution: `class Heros:
    def __init__(self, nom, pv):
        self.nom = nom
        self.pv = pv

    def est_vivant(self):
        return self.pv > 0`,
    hints: [
      'Tout appartient à `class Heros:`, donc `__init__` et `est_vivant` ont 1 cran d’indentation.',
      'Dans `__init__`, stocke `nom` et `pv` sur `self` (2 crans d’indentation).',
      '`est_vivant` renvoie directement l’expression booléenne `self.pv > 0`.',
    ],
    explanation:
      'En Python, `self` désigne l’objet précis qu’on est en train de créer ou de manipuler. `self.pv` est son attribut propre.',
    stagePreset: { scene: 'arena', heroName: 'Aria', heroHp: 80, heroMaxHp: 100, enemyName: 'Gobelin', enemyHp: 45, enemyMaxHp: 60 },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

h = Heros("Aria", 80)
_check("Attribut nom", h.nom, "Aria")
_check("Attribut pv", h.pv, 80)
_check("est_vivant() à 80 PV", h.est_vivant(), True)
h2 = Heros("Golem", 0)
_check("est_vivant() à 0 PV", h2.est_vivant(), False)
`,
  },
  {
    id: 'm3_q2',
    worldId: 'm3',
    order: 2,
    type: 'bug',
    title: 'Potion de Guilde',
    story:
      "La classe `Heros` de la guilde plante quand on appelle `h.soigner(20)` : Python dit que `pv` et `pv_max` n'existent pas !",
    objective:
      'Corrige la méthode `soigner(self, montant)` pour qu’elle utilise bien `self.pv` et `self.pv_max` sans dépasser `self.pv_max`.',
    conceptTag: 'POO : oubli de self.',
    xp: 90,
    starterCode: `class Heros:
    def __init__(self, nom, pv, pv_max):
        self.nom = nom
        self.pv = pv
        self.pv_max = pv_max

    def soigner(self, montant):
        pv = pv + montant
        if pv > pv_max:
            pv = pv_max
`,
    solution: `class Heros:
    def __init__(self, nom, pv, pv_max):
        self.nom = nom
        self.pv = pv
        self.pv_max = pv_max

    def soigner(self, montant):
        self.pv = self.pv + montant
        if self.pv > self.pv_max:
            self.pv = self.pv_max`,
    hints: [
      'À l’intérieur d’une méthode, les attributs de l’objet doivent toujours commencer par `self.`.',
      'Remplace `pv` par `self.pv` et `pv_max` par `self.pv_max` dans `soigner`.',
      'Tu peux aussi écrire `self.pv = min(self.pv + montant, self.pv_max)`.',
    ],
    explanation:
      'Sans `self.`, Python cherche une variable locale ordinaire qui n’existe pas dans la méthode. C’est l’erreur la plus courante en début de POO !',
    stagePreset: { scene: 'arena', heroName: 'Kael', heroHp: 50, heroMaxHp: 100, enemyName: 'Orc', enemyHp: 70, enemyMaxHp: 80 },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

h = Heros("Kael", 50, 100)
h.soigner(30)
_check("Soin normal 50 + 30", h.pv, 80)
h.soigner(45)
_check("Plafonné à pv_max (100)", h.pv, 100)
h2 = Heros("Mira", 10, 40)
h2.soigner(0)
_check("Soin nul", h2.pv, 10)
`,
  },
  {
    id: 'm3_q3',
    worldId: 'm3',
    order: 3,
    type: 'fill',
    title: 'Duel en Arène',
    story:
      "Deux héros s'affrontent ! Quand `hero.attaquer(cible)` est appelé, les PV de la `cible` doivent baisser de `self.force`, sans jamais devenir négatifs.",
    objective:
      'Complète la méthode `attaquer(self, cible)` pour retirer `self.force` aux PV de `cible`, en les bloquant à `0` minimum.',
    conceptTag: 'POO : interaction entre objets',
    xp: 105,
    starterCode: `class Heros:
    def __init__(self, nom, pv, force):
        self.nom = nom
        self.pv = pv
        self.force = force

    def attaquer(self, cible):
        cible.pv = cible.pv - ___
        if cible.pv < ___:
            cible.pv = ___
`,
    solution: `class Heros:
    def __init__(self, nom, pv, force):
        self.nom = nom
        self.pv = pv
        self.force = force

    def attaquer(self, cible):
        cible.pv = cible.pv - self.force
        if cible.pv < 0:
            cible.pv = 0`,
    hints: [
      'C’est `self` qui frappe avec `self.force` !',
      'Retire `self.force` de `cible.pv`.',
      'Si `cible.pv < 0`, remets `cible.pv = 0`.',
    ],
    explanation:
      'Une méthode peut recevoir un autre objet de la même classe en paramètre (`cible`) et modifier directement ses attributs (`cible.pv`).',
    stagePreset: { scene: 'arena', heroName: 'Lina', heroHp: 90, heroMaxHp: 100, enemyName: 'Chevalier Noir', enemyHp: 35, enemyMaxHp: 80, slash: true },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

a = Heros("Lina", 90, 25)
b = Heros("Boss", 40, 15)
a.attaquer(b)
_check("Après 1 coup : Boss à 15 PV", b.pv, 15)
a.attaquer(b)
_check("Après 2 coups : Boss à 0 PV (pas négatif)", b.pv, 0)
_check("Lina intacte à 90 PV", a.pv, 90)
`,
  },
  {
    id: 'm3_q4',
    worldId: 'm3',
    order: 4,
    type: 'code',
    title: 'Sac à Dos de Guilde',
    story:
      "Chaque aventurier a besoin d'un `Inventaire` capable d'ajouter des objets, de consulter la quantité d'un objet et de compter le total d'objets transportés.",
    objective:
      'Écris `class Inventaire` avec `__init__(self)` (dictionnaire `self.contenu = {}`), `ajouter(self, nom, qte=1)`, `quantite(self, nom)` (0 si absent) et `total_objets(self)`.',
    conceptTag: 'POO & dictionnaire interne',
    xp: 125,
    starterCode: `class Inventaire:
    def __init__(self):
        self.contenu = {}

    def ajouter(self, nom, qte=1):
        pass

    def quantite(self, nom):
        pass

    def total_objets(self):
        pass
`,
    solution: `class Inventaire:
    def __init__(self):
        self.contenu = {}

    def ajouter(self, nom, qte=1):
        if nom in self.contenu:
            self.contenu[nom] += qte
        else:
            self.contenu[nom] = qte

    def quantite(self, nom):
        if nom in self.contenu:
            return self.contenu[nom]
        return 0

    def total_objets(self):
        total = 0
        for qte in self.contenu.values():
            total += qte
        return total`,
    hints: [
      'Dans `ajouter`, si `nom in self.contenu`, fais `+= qte`, sinon crée la clé avec `= qte`.',
      'Dans `quantite`, vérifie si `nom in self.contenu` avant de retourner `self.contenu[nom]`, sinon retourne `0`.',
      'Dans `total_objets`, additionne toutes les valeurs de `self.contenu.values()`.',
    ],
    explanation:
      'Combiner une classe (POO) et un dictionnaire encapsule proprement la logique : le reste du jeu appelle simplement `sac.ajouter("potion")` sans se soucier du `KeyError`.',
    stagePreset: { scene: 'arena', heroName: 'Sac', heroHp: 100, heroMaxHp: 100, enemyName: 'Coffre', enemyHp: 100, enemyMaxHp: 100 },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

sac = Inventaire()
_check("Sac vide : total 0", sac.total_objets(), 0)
_check("Objet absent : quantité 0", sac.quantite("potion"), 0)
sac.ajouter("potion")
sac.ajouter("fleche", 10)
sac.ajouter("potion", 2)
_check("Quantité potions", sac.quantite("potion"), 3)
_check("Quantité flèches", sac.quantite("fleche"), 10)
_check("Total objets", sac.total_objets(), 13)
`,
  },

  // =========================================================================
  // MONDE 4 — Le Donjon des Sorts (Piles & Files)
  // =========================================================================
  {
    id: 'm4_q1',
    worldId: 'm4',
    order: 1,
    type: 'guided',
    title: 'Pile de Combos',
    story:
      "Dans le Donjon, les combos de sorts fonctionnent en **LIFO** (Last In, First Out) : le dernier sort empilé est le premier lancé !",
    objective:
      'Tape au clavier `class Pile` avec `est_vide()`, `empiler(valeur)` et `depiler()`.',
    conceptTag: 'Pile (LIFO)',
    xp: 90,
    starterCode: '# Tape la classe Pile ci-dessous\n',
    guidedLines: [
      { id: 'l1', text: 'class Pile:', targetOrder: 0, targetIndent: 0 },
      { id: 'l2', text: 'def __init__(self):', targetOrder: 1, targetIndent: 1 },
      { id: 'l3', text: 'self.donnees = []', targetOrder: 2, targetIndent: 2 },
      { id: 'l4', text: 'def est_vide(self):', targetOrder: 3, targetIndent: 1 },
      { id: 'l5', text: 'return len(self.donnees) == 0', targetOrder: 4, targetIndent: 2 },
      { id: 'l6', text: 'def empiler(self, val):', targetOrder: 5, targetIndent: 1 },
      { id: 'l7', text: 'self.donnees.append(val)', targetOrder: 6, targetIndent: 2 },
      { id: 'l8', text: 'def depiler(self):', targetOrder: 7, targetIndent: 1 },
      { id: 'l9', text: 'return self.donnees.pop()', targetOrder: 8, targetIndent: 2 },
    ],
    solution: `class Pile:
    def __init__(self):
        self.donnees = []

    def est_vide(self):
        return len(self.donnees) == 0

    def empiler(self, val):
        self.donnees.append(val)

    def depiler(self):
        return self.donnees.pop()`,
    hints: [
      'Toutes les méthodes sont indentées d’un cran sous `class Pile:`.',
      'Le corps de chaque méthode est indenté de 2 crans (8 espaces).',
      '`append` ajoute au sommet (à droite) et `pop()` retire aussi au sommet (à droite) : c’est le principe LIFO !',
    ],
    explanation:
      'Une **Pile** ressemble à une pile d’assiettes : on pose dessus (`empiler` / `append`) et on retire celle du dessus (`depiler` / `pop()`).',
    stagePreset: { scene: 'dungeon', mode: 'stack', items: ['Feu', 'Glace', 'Foudre'], label: 'Pile LIFO' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

p = Pile()
_check("Pile vide au départ", p.est_vide(), True)
p.empiler("Feu")
p.empiler("Glace")
p.empiler("Foudre")
_check("Non vide après empiler", p.est_vide(), False)
_check("1er dépilé = Foudre", p.depiler(), "Foudre")
_check("2e dépilé = Glace", p.depiler(), "Glace")
_check("3e dépilé = Feu", p.depiler(), "Feu")
_check("Pile vide à nouveau", p.est_vide(), True)
`,
  },
  {
    id: 'm4_q2',
    worldId: 'm4',
    order: 2,
    type: 'bug',
    title: 'Portail des Monstres',
    story:
      "Le portail du donjon doit faire entrer les monstres dans l'ordre d'arrivée (**FIFO** : premier arrivé, premier entré). Mais le dernier monstre passe devant tout le monde !",
    objective:
      'Corrige `defiler(self)` dans `class File` pour retirer le **premier** élément arrivé au lieu du dernier.',
    conceptTag: 'File (FIFO)',
    xp: 90,
    starterCode: `class File:
    def __init__(self):
        self.donnees = []

    def est_vide(self):
        return len(self.donnees) == 0

    def enfiler(self, val):
        self.donnees.append(val)

    def defiler(self):
        return self.donnees.pop()
`,
    solution: `class File:
    def __init__(self):
        self.donnees = []

    def est_vide(self):
        return len(self.donnees) == 0

    def enfiler(self, val):
        self.donnees.append(val)

    def defiler(self):
        return self.donnees.pop(0)`,
    hints: [
      'En Python, `pop()` sans argument retire le DERNIER élément (comportement de Pile).',
      'Quel indice correspond au PREMIER élément arrivé dans `self.donnees` ?',
      'Remplace `self.donnees.pop()` par `self.donnees.pop(0)`.',
    ],
    explanation:
      'Ne confonds plus Pile (LIFO : `pop()`) et File (FIFO : `pop(0)`). Une file fonctionne exactement comme une queue à la caisse.',
    stagePreset: { scene: 'dungeon', mode: 'queue', items: ['Slime', 'Orc', 'Dragon'], label: 'File FIFO' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

f = File()
f.enfiler("Slime")
f.enfiler("Orc")
f.enfiler("Dragon")
_check("1er défilé = Slime", f.defiler(), "Slime")
_check("2e défilé = Orc", f.defiler(), "Orc")
f.enfiler("Liche")
_check("3e défilé = Dragon", f.defiler(), "Dragon")
_check("4e défilé = Liche", f.defiler(), "Liche")
_check("File vide", f.est_vide(), True)
`,
  },
  {
    id: 'm4_q3',
    worldId: 'm4',
    order: 3,
    type: 'fill',
    title: 'Incantation Équilibrée',
    story:
      "Un sortilège ne fonctionne que si chaque parenthèse ouvrante `(` possède sa parenthèse fermante `)` au bon endroit.",
    objective:
      'Complète `sorts_equilibres(formule)` à l’aide d’une pile pour renvoyer `True` si les parenthèses sont bien équilibrées, `False` sinon.',
    conceptTag: 'Application Pile : parenthésage',
    xp: 115,
    starterCode: `def sorts_equilibres(formule):
    pile = []
    for c in formule:
        if c == '(':
            pile.append(___)
        elif c == ')':
            if len(pile) == ___:
                return False
            pile.___()
    return len(pile) == ___
`,
    solution: `def sorts_equilibres(formule):
    pile = []
    for c in formule:
        if c == '(':
            pile.append(c)
        elif c == ')':
            if len(pile) == 0:
                return False
            pile.pop()
    return len(pile) == 0`,
    hints: [
      'Quand on lit une `(`, on l’empile avec `pile.append(c)`.',
      'Quand on lit une `)`, si la pile est vide (`len(pile) == 0`), c’est raté : `return False`. Sinon on dépile avec `pile.pop()`.',
      'À la fin, tout est équilibré uniquement si `len(pile) == 0`.',
    ],
    explanation:
      'Le bon parenthésage est l’exercice phare des piles en Terminale NSI. Tester `len(pile) == 0` à la fin détecte les `(` oubliées non fermées.',
    stagePreset: { scene: 'dungeon', mode: 'stack', items: ['(', '(', ')'], label: '((feu))' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("((a+b)*c) -> True", sorts_equilibres("((a+b)*c)"), True)
_check("()() -> True", sorts_equilibres("()()"), True)
_check(")( -> False", sorts_equilibres(")("), False)
_check("(() -> False", sorts_equilibres("(()"), False)
_check("Chaîne sans parenthèses -> True", sorts_equilibres("ignis"), True)
`,
  },
  {
    id: 'm4_q4',
    worldId: 'm4',
    order: 4,
    type: 'code',
    title: 'Sort Miroir',
    story:
      "Pour briser le bouclier du mage noir, tu dois renvoyer sa séquence de sorts **exactement à l'envers** en utilisant une pile.",
    objective:
      'Écris `inverser_sorts(sorts)` qui renvoie une nouvelle liste contenant les éléments de `sorts` dans l’ordre inverse, en utilisant `append` et `pop`.',
    conceptTag: 'Inversion avec une pile',
    xp: 115,
    starterCode: `def inverser_sorts(sorts):
    pile = []
    # 1) Empile tous les sorts
    # 2) Dépile-les dans une nouvelle liste inverse
    pass
`,
    solution: `def inverser_sorts(sorts):
    pile = []
    for s in sorts:
        pile.append(s)
    inverse = []
    while len(pile) > 0:
        inverse.append(pile.pop())
    return inverse`,
    hints: [
      'Commence par copier chaque sort `s` dans `pile` avec `pile.append(s)`.',
      'Crée une liste `inverse = []`, puis boucle `while len(pile) > 0:`.',
      'À chaque tour, ajoute `pile.pop()` dans `inverse`. Retourne `inverse`.',
    ],
    explanation:
      'Empiler puis tout dépiler inverse naturellement l’ordre des éléments — c’est une propriété directe du mode LIFO.',
    stagePreset: { scene: 'dungeon', mode: 'stack', items: ['Vent', 'Eau', 'Terre'], label: 'LIFO -> inverse' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("3 sorts", inverser_sorts(["Feu", "Glace", "Vent"]), ["Vent", "Glace", "Feu"])
_check("1 sort", inverser_sorts(["Soin"]), ["Soin"])
_check("Liste vide", inverser_sorts([]), [])
_check("Nombres", inverser_sorts([1, 2, 3, 4]), [4, 3, 2, 1])
`,
  },

  // =========================================================================
  // MONDE 5 — La Tour Infinie (Récursivité)
  // =========================================================================
  {
    id: 'm5_q1',
    worldId: 'm5',
    order: 1,
    type: 'guided',
    title: "Escaliers d'XP",
    story:
      "Chaque étage `n` de la Tour Infinie rapporte `n` points d'XP. Pour connaître le total gagné jusqu'à l'étage `n`, additionne `n` au total de l'étage `n - 1` !",
    objective:
      'Tape au clavier la fonction récursive `xp_totale(n)` qui calcule `1 + 2 + ... + n` (avec `xp_totale(0) == 0`).',
    conceptTag: 'Récursivité : cas de base',
    xp: 95,
    starterCode: '# Tape la fonction récursive xp_totale(n) ci-dessous\n',
    guidedLines: [
      { id: 'l1', text: 'def xp_totale(n):', targetOrder: 0, targetIndent: 0 },
      { id: 'l2', text: 'if n == 0:', targetOrder: 1, targetIndent: 1 },
      { id: 'l3', text: 'return 0', targetOrder: 2, targetIndent: 2 },
      { id: 'l4', text: 'return n + xp_totale(n - 1)', targetOrder: 3, targetIndent: 1 },
    ],
    solution: `def xp_totale(n):
    if n == 0:
        return 0
    return n + xp_totale(n - 1)`,
    hints: [
      'Commence toujours par le cas de base : si `n == 0`, renvoie `0`.',
      'Le cas récursif réduit le problème : `xp_totale(n - 1)`.',
      'La ligne `return n + xp_totale(n - 1)` est indentée d’un seul cran (au niveau du `if`).',
    ],
    explanation:
      'Toute fonction récursive repose sur 2 piliers : le **cas de base** (qui arrête les appels) et l’**appel récursif** (qui se rapproche du cas de base).',
    stagePreset: { scene: 'tower', frames: ['xp(4)', 'xp(3)', 'xp(2)', 'xp(1)', 'xp(0)=0'], label: 'Pile d’appels' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("xp_totale(0) = 0", xp_totale(0), 0)
_check("xp_totale(1) = 1", xp_totale(1), 1)
_check("xp_totale(4) = 10", xp_totale(4), 10)
_check("xp_totale(10) = 55", xp_totale(10), 55)
`,
  },
  {
    id: 'm5_q2',
    worldId: 'm5',
    order: 2,
    type: 'bug',
    title: 'Puissance Magique',
    story:
      "Le sort `puissance(base, exp)` s'appelle lui-même à l'infini et provoque une `RecursionError` !",
    objective:
      'Corrige `puissance(base, exp)` en ajoutant le cas de base manquant (`exp == 0` -> `1`) pour qu’elle calcule `base ** exp` récursivement.',
    conceptTag: 'RecursionError & cas de base',
    xp: 100,
    starterCode: `def puissance(base, exp):
    return base * puissance(base, exp - 1)
`,
    solution: `def puissance(base, exp):
    if exp == 0:
        return 1
    return base * puissance(base, exp - 1)`,
    hints: [
      'Que vaut un nombre élevé à la puissance `0` ?',
      'Ajoute `if exp == 0:` tout au début de la fonction.',
      'Retourne `1` quand `exp == 0` : la fonction s’arrêtera net !',
    ],
    explanation:
      'Dès que tu vois `RecursionError`, vérifie d’abord le cas de base (`if exp == 0: return 1`) puis vérifie que l’argument diminue bien à chaque appel.',
    stagePreset: { scene: 'tower', frames: ['2^3', '2^2', '2^1', '2^0=1'], label: 'puissance(2, 3)' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("puissance(2, 0) = 1", puissance(2, 0), 1)
_check("puissance(2, 3) = 8", puissance(2, 3), 8)
_check("puissance(5, 2) = 25", puissance(5, 2), 25)
_check("puissance(3, 4) = 81", puissance(3, 4), 81)
`,
  },
  {
    id: 'm5_q3',
    worldId: 'm5',
    order: 3,
    type: 'fill',
    title: 'Compteur de Monstres',
    story:
      "Tu traverses une suite de salles de la tour. Compte récursivement combien de salles contiennent le monstre `cible`.",
    objective:
      'Complète la fonction récursive `compter_monstres(salles, cible)` qui compte les occurrences de `cible` dans la liste `salles`.',
    conceptTag: 'Récursivité sur liste',
    xp: 120,
    starterCode: `def compter_monstres(salles, cible):
    if len(salles) == ___:
        return ___
    if salles[0] == cible:
        return 1 + compter_monstres(salles[___:], cible)
    return compter_monstres(salles[1:], ___)
`,
    solution: `def compter_monstres(salles, cible):
    if len(salles) == 0:
        return 0
    if salles[0] == cible:
        return 1 + compter_monstres(salles[1:], cible)
    return compter_monstres(salles[1:], cible)`,
    hints: [
      'Cas de base : si la liste `salles` est vide (`len(salles) == 0`), il y a `0` monstre.',
      'Pour avancer sur le reste de la liste, on découpe à partir de l’indice `1` : `salles[1:]`.',
      'N’oublie pas de repasser le paramètre `cible` à l’appel récursif !',
    ],
    explanation:
      'On traite la tête (`salles[0]`) puis on rappelle la fonction sur la queue (`salles[1:]`) jusqu’à la liste vide.',
    stagePreset: { scene: 'tower', frames: ['[gob, orc, gob]', '[orc, gob]', '[gob]', '[] -> 0'], label: 'compter_monstres' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("2 gobelins", compter_monstres(["gob", "orc", "gob", "slime"], "gob"), 2)
_check("Aucun dragon", compter_monstres(["gob", "orc"], "dragon"), 0)
_check("Liste vide", compter_monstres([], "gob"), 0)
_check("Tous identiques", compter_monstres(["orc", "orc", "orc"], "orc"), 3)
`,
  },
  {
    id: 'm5_q4',
    worldId: 'm5',
    order: 4,
    type: 'code',
    title: 'Rune Palindrome',
    story:
      "La porte secrète de la Tour ne s'ouvre que si le mot-rune se lit pareil dans les deux sens (ex. `'radar'`, `'kayak'`).",
    objective:
      'Écris la fonction récursive `est_palindrome(mot)` qui renvoie `True` si `mot` est un palindrome, `False` sinon (sans utiliser `[::-1]`).',
    conceptTag: 'Récursivité sur chaîne',
    xp: 125,
    starterCode: `def est_palindrome(mot):
    # Cas de base : mot de longueur 0 ou 1 -> True
    # Si premier != dernier -> False
    # Sinon, teste l'intérieur : mot[1:-1]
    pass
`,
    solution: `def est_palindrome(mot):
    if len(mot) <= 1:
        return True
    if mot[0] != mot[-1]:
        return False
    return est_palindrome(mot[1:-1])`,
    hints: [
      'Un mot de longueur `0` ou `1` (`len(mot) <= 1`) est toujours un palindrome.',
      'Compare la première lettre `mot[0]` et la dernière `mot[-1]` : si elles sont différentes, renvoie `False`.',
      'Sinon, appelle récursivement `est_palindrome(mot[1:-1])`.',
    ],
    explanation:
      'On épluche le mot des deux côtés à la fois grâce au slicing `mot[1:-1]` jusqu’à tomber sur 0 ou 1 lettre.',
    stagePreset: { scene: 'tower', frames: ['radar', 'ada', 'd -> True'], label: 'est_palindrome("radar")' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("'radar' -> True", est_palindrome("radar"), True)
_check("'kayak' -> True", est_palindrome("kayak"), True)
_check("'abba' -> True", est_palindrome("abba"), True)
_check("'dragon' -> False", est_palindrome("dragon"), False)
_check("'' -> True", est_palindrome(""), True)
_check("'a' -> True", est_palindrome("a"), True)
`,
  },

  // =========================================================================
  // MONDE 6 — La Carte du Monde (Arbres binaires, ABR, Graphes BFS)
  // =========================================================================
  {
    id: 'm6_q1',
    worldId: 'm6',
    order: 1,
    type: 'guided',
    title: 'Arbre de Compétences',
    story:
      "Chaque compétence débloque une branche gauche et une branche droite (`Noeud(val, gauche, droite)`). Quelle est la **hauteur** de cet arbre ?",
    objective:
      'Tape au clavier `hauteur(arbre)` (convention : `None` a une hauteur de `0`, une feuille a une hauteur de `1`).',
    conceptTag: 'Arbres binaires & récursivité',
    xp: 110,
    starterCode: '# Tape la fonction hauteur(arbre) ci-dessous\n',
    guidedLines: [
      { id: 'l1', text: 'def hauteur(arbre):', targetOrder: 0, targetIndent: 0 },
      { id: 'l2', text: 'if arbre is None:', targetOrder: 1, targetIndent: 1 },
      { id: 'l3', text: 'return 0', targetOrder: 2, targetIndent: 2 },
      { id: 'l4', text: 'hg = hauteur(arbre.gauche)', targetOrder: 3, targetIndent: 1 },
      { id: 'l5', text: 'hd = hauteur(arbre.droite)', targetOrder: 4, targetIndent: 1 },
      { id: 'l6', text: 'return 1 + max(hg, hd)', targetOrder: 5, targetIndent: 1 },
    ],
    solution: `def hauteur(arbre):
    if arbre is None:
        return 0
    hg = hauteur(arbre.gauche)
    hd = hauteur(arbre.droite)
    return 1 + max(hg, hd)`,
    hints: [
      'Cas de base : un arbre vide (`arbre is None`) a pour hauteur `0`.',
      'Calcule la hauteur à gauche (`hg`) et à droite (`hd`).',
      'La hauteur totale vaut `1 + max(hg, hd)`.',
    ],
    explanation:
      'Sur les arbres binaires, 90% des fonctions sont récursives : on traite `None`, puis on combine le résultat de `gauche` et `droite` !',
    stagePreset: { scene: 'map', mode: 'tree', values: [10, 5, 15, 3, 7, 18], label: 'Hauteur = 3' },
    testCode: `
class Noeud:
    def __init__(self, val, gauche=None, droite=None):
        self.val = val
        self.gauche = gauche
        self.droite = droite

def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

a = Noeud(10, Noeud(5, Noeud(3), Noeud(7)), Noeud(15, None, Noeud(18)))
_check("Arbre vide -> 0", hauteur(None), 0)
_check("Feuille seule -> 1", hauteur(Noeud(42)), 1)
_check("Arbre équilibré -> 3", hauteur(a), 3)
_check("Arbre déséquilibré -> 4", hauteur(Noeud(1, Noeud(2, Noeud(3, Noeud(4))))), 4)
`,
  },
  {
    id: 'm6_q2',
    worldId: 'm6',
    order: 2,
    type: 'bug',
    title: 'Recherche dans un ABR',
    story:
      "Dans un **Arbre Binaire de Recherche (ABR)**, tout ce qui est plus petit est à gauche et tout ce qui est plus grand est à droite. Mais quelqu'un a inversé les branches !",
    objective:
      'Corrige `contient_abr(arbre, cible)` pour qu’elle cherche du bon côté et renvoie `True` si `cible` est présente.',
    conceptTag: 'ABR : recherche',
    xp: 110,
    starterCode: `def contient_abr(arbre, cible):
    if arbre is None:
        return False
    if arbre.val == cible:
        return True
    elif cible < arbre.val:
        return contient_abr(arbre.droite, cible)
    else:
        return contient_abr(arbre.gauche, cible)
`,
    solution: `def contient_abr(arbre, cible):
    if arbre is None:
        return False
    if arbre.val == cible:
        return True
    elif cible < arbre.val:
        return contient_abr(arbre.gauche, cible)
    else:
        return contient_abr(arbre.droite, cible)`,
    hints: [
      'Si `cible < arbre.val`, dans quel sous-arbre se trouvent les valeurs plus petites ?',
      'Inverse `arbre.droite` et `arbre.gauche` !',
    ],
    explanation:
      'La règle d’or de l’ABR : `gauche < racine < droite`. C’est exactement comme une recherche dichotomique stockée dans un arbre.',
    stagePreset: { scene: 'map', mode: 'tree', values: [10, 5, 15, 3, 7, 18], active: 7, label: 'contient_abr(arbre, 7)' },
    testCode: `
class Noeud:
    def __init__(self, val, gauche=None, droite=None):
        self.val = val
        self.gauche = gauche
        self.droite = droite

def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

abr = Noeud(10, Noeud(5, Noeud(3), Noeud(7)), Noeud(15, Noeud(12), Noeud(18)))
_check("Racine (10) -> True", contient_abr(abr, 10), True)
_check("À gauche (7) -> True", contient_abr(abr, 7), True)
_check("À droite (18) -> True", contient_abr(abr, 18), True)
_check("Absente (9) -> False", contient_abr(abr, 9), False)
_check("Arbre vide -> False", contient_abr(None, 5), False)
`,
  },
  {
    id: 'm6_q3',
    worldId: 'm6',
    order: 3,
    type: 'fill',
    title: 'Exploration des Royaumes (BFS)',
    story:
      "La carte du monde est un graphe représenté par un dictionnaire de listes d'adjacence. Utilise un **parcours en largeur (BFS)** avec une file pour explorer tous les royaumes accessibles depuis `depart` !",
    objective:
      'Complète `parcours_largeur(graphe, depart)` pour renvoyer la liste des sommets visités dans l’ordre BFS.',
    conceptTag: 'Graphes : parcours en largeur',
    xp: 130,
    starterCode: `def parcours_largeur(graphe, depart):
    visites = []
    file = [___]
    while len(file) > 0:
        sommet = file.pop(___)
        if sommet not in ___:
            visites.append(sommet)
            for voisin in graphe[sommet]:
                if voisin not in visites:
                    file.append(___)
    return visites
`,
    solution: `def parcours_largeur(graphe, depart):
    visites = []
    file = [depart]
    while len(file) > 0:
        sommet = file.pop(0)
        if sommet not in visites:
            visites.append(sommet)
            for voisin in graphe[sommet]:
                if voisin not in visites:
                    file.append(voisin)
    return visites`,
    hints: [
      'On commence par mettre le sommet de `depart` dans la `file`.',
      'Pour un parcours en LARGEUR, on utilise une FILE (FIFO) donc `file.pop(0)`.',
      'On vérifie `if sommet not in visites:` pour ne pas tourner en rond dans les cycles, puis on enfile chaque `voisin`.',
    ],
    explanation:
      'Le parcours en largeur (BFS) utilise une **File** (`pop(0)`) pour explorer couche par couche : les voisins à 1 saut, puis 2 sauts, etc.',
    stagePreset: { scene: 'map', mode: 'graph', label: 'Parcours en largeur (BFS)' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

g = {
    "A": ["B", "C"],
    "B": ["A", "D"],
    "C": ["A", "E"],
    "D": ["B"],
    "E": ["C"],
}
_check("BFS depuis A", parcours_largeur(g, "A"), ["A", "B", "C", "D", "E"])
g2 = {"X": ["Y"], "Y": ["Z"], "Z": ["X"]}
_check("Graphe cyclique depuis X", parcours_largeur(g2, "X"), ["X", "Y", "Z"])
`,
  },
  {
    id: 'm6_q4',
    worldId: 'm6',
    order: 4,
    type: 'code',
    title: "Parcours Infixe de l'ABR",
    story:
      "Un secret ancien dit que parcourir un ABR dans l'ordre **Gauche → Racine → Droite** révèle toutes ses valeurs parfaitement triées !",
    objective:
      'Écris `parcours_infixe(arbre)` qui renvoie la liste des valeurs de `arbre` dans l’ordre infixe.',
    conceptTag: 'Arbres : parcours infixe',
    xp: 135,
    starterCode: `def parcours_infixe(arbre):
    if arbre is None:
        return []
    # Combine : infixe(gauche) + [racine] + infixe(droite)
    pass
`,
    solution: `def parcours_infixe(arbre):
    if arbre is None:
        return []
    return parcours_infixe(arbre.gauche) + [arbre.val] + parcours_infixe(arbre.droite)`,
    hints: [
      'Un arbre vide renvoie `[]`.',
      'Pour un nœud non vide, concatène trois listes avec `+` : gauche, `[arbre.val]`, droite.',
    ],
    explanation:
      'Retiens la position de la racine : **Préfixe** (avant), **Infixe** (au milieu), **Suffixe** (après). Sur un ABR, l’infixe trie toujours les données !',
    stagePreset: { scene: 'map', mode: 'tree', values: [10, 5, 15, 3, 7, 18], active: 5, label: 'Infixe : [3,5,7,10,15,18]' },
    testCode: `
class Noeud:
    def __init__(self, val, gauche=None, droite=None):
        self.val = val
        self.gauche = gauche
        self.droite = droite

def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

abr = Noeud(10, Noeud(5, Noeud(3), Noeud(7)), Noeud(15, Noeud(12), Noeud(18)))
_check("ABR trié par infixe", parcours_infixe(abr), [3, 5, 7, 10, 12, 15, 18])
_check("Arbre vide", parcours_infixe(None), [])
_check("Feuille", parcours_infixe(Noeud(9)), [9])
`,
  },

  // =========================================================================
  // ARÈNE DU BAC — 6 Défis Épreuve Pratique
  // =========================================================================
  {
    id: 'bac_1',
    worldId: 'bac',
    order: 1,
    type: 'bac',
    title: 'Indice du Maximum',
    story: 'Classique n°1 de l’épreuve pratique du Bac NSI : repérer la position du héros le plus fort de l’équipe.',
    objective:
      'Écris `indice_max(tab)` qui renvoie l’indice de la **première** occurrence du plus grand élément de la liste non vide `tab`.',
    conceptTag: 'Bac : tableau & indices',
    xp: 120,
    starterCode: `def indice_max(tab):
    idx_max = 0
    for i in range(1, len(tab)):
        pass
    return idx_max
`,
    solution: `def indice_max(tab):
    idx_max = 0
    for i in range(1, len(tab)):
        if tab[i] > tab[idx_max]:
            idx_max = i
    return idx_max`,
    hints: [
      'Compare `tab[i]` avec `tab[idx_max]`.',
      'Utilise strictement `>` (et non `>=`) pour garder la **première** occurrence en cas d’égalité.',
      'Si la condition est vraie, mets à jour `idx_max = i`.',
    ],
    explanation:
      'Piège classique du Bac : `>` garde la première occurrence du maximum, tandis que `>=` garderait la dernière.',
    stagePreset: { scene: 'bac', label: 'Sujet type Bac : indice_max' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("[1, 5, 6, 9, 1, 2, 3, 7, 9, 8] -> 3", indice_max([1, 5, 6, 9, 1, 2, 3, 7, 9, 8]), 3)
_check("[-5, -2, -10] -> 1", indice_max([-5, -2, -10]), 1)
_check("[42] -> 0", indice_max([42]), 0)
`,
  },
  {
    id: 'bac_2',
    worldId: 'bac',
    order: 2,
    type: 'bac',
    title: "Occurrences d'une Rune",
    story: 'Analyse une incantation pour compter combien de fois une lettre-rune précise apparaît.',
    objective:
      'Écris `occurrences(caractere, chaine)` qui renvoie le nombre d’apparitions de `caractere` dans `chaine` (sans utiliser `.count()`).',
    conceptTag: 'Bac : chaînes de caractères',
    xp: 110,
    starterCode: `def occurrences(caractere, chaine):
    pass
`,
    solution: `def occurrences(caractere, chaine):
    nb = 0
    for c in chaine:
        if c == caractere:
            nb += 1
    return nb`,
    hints: [
      'Initialise un compteur `nb = 0`.',
      'Parcours `for c in chaine:` et teste `if c == caractere:`.',
      'Incrémente `nb += 1` et renvoie `nb`.',
    ],
    explanation:
      'Une chaîne de caractères se parcourt exactement comme une liste en Python.',
    stagePreset: { scene: 'bac', label: 'Sujet type Bac : occurrences' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("'e' dans 'epreuve' -> 3", occurrences('e', 'epreuve'), 3)
_check("'a' dans 'nsi' -> 0", occurrences('a', 'nsi'), 0)
_check("'x' dans '' -> 0", occurrences('x', ''), 0)
`,
  },
  {
    id: 'bac_3',
    worldId: 'bac',
    order: 3,
    type: 'bac',
    title: 'Liste Triée ?',
    story: 'Vérifie que le classement des joueurs du tournoi est bien trié par ordre croissant.',
    objective:
      'Écris `est_trie(tab)` qui renvoie `True` si `tab` est triée par ordre croissant (au sens large), `False` sinon.',
    conceptTag: 'Bac : vérification d’ordre',
    xp: 120,
    starterCode: `def est_trie(tab):
    for i in range(len(tab) - 1):
        pass
    return True
`,
    solution: `def est_trie(tab):
    for i in range(len(tab) - 1):
        if tab[i] > tab[i + 1]:
            return False
    return True`,
    hints: [
      'Pourquoi `range(len(tab) - 1)` ? Pour pouvoir lire `tab[i + 1]` sans `IndexError` !',
      'Dès qu’un élément est strictement plus grand que le suivant (`tab[i] > tab[i + 1]`), la liste n’est pas triée.',
      'Si la boucle se termine sans anomalie, `return True`.',
    ],
    explanation:
      'Sortir tôt avec `return False` dès qu’on trouve une inversion évite de parcourir inutilement la fin de la liste.',
    stagePreset: { scene: 'bac', label: 'Sujet type Bac : est_trie' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("[0, 5, 8, 8, 9] -> True", est_trie([0, 5, 8, 8, 9]), True)
_check("[8, 12, 4] -> False", est_trie([8, 12, 4]), False)
_check("[-1, 4] -> True", est_trie([-1, 4]), True)
_check("[1] -> True", est_trie([1]), True)
_check("[] -> True", est_trie([]), True)
`,
  },
  {
    id: 'bac_4',
    worldId: 'bac',
    order: 4,
    type: 'bac',
    title: "Rendu de Pièces d'Or",
    story: 'Un marchand utilise un algorithme glouton pour rendre la monnaie avec le moins de pièces possible.',
    objective:
      'Écris `rendu_monnaie(somme, pieces)` où `pieces` est triée par ordre décroissant. Renvoie la liste des pièces rendues en prenant toujours la plus grande possible.',
    conceptTag: 'Bac : algorithme glouton',
    xp: 135,
    starterCode: `def rendu_monnaie(somme, pieces):
    rendu = []
    i = 0
    while somme > 0 and i < len(pieces):
        pass
    return rendu
`,
    solution: `def rendu_monnaie(somme, pieces):
    rendu = []
    i = 0
    while somme > 0 and i < len(pieces):
        if pieces[i] <= somme:
            rendu.append(pieces[i])
            somme -= pieces[i]
        else:
            i += 1
    return rendu`,
    hints: [
      'Tant que la pièce `pieces[i]` tient dans `somme` (`pieces[i] <= somme`), on l’ajoute à `rendu` et on la soustrait de `somme`.',
      'On ne passe à la pièce suivante (`i += 1`) que dans le `else` !',
    ],
    explanation:
      'C’est l’algorithme glouton classique : on fait le meilleur choix local à chaque étape, sans revenir en arrière.',
    stagePreset: { scene: 'bac', label: 'Sujet type Bac : glouton' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

_check("rendu 68 avec [50,20,10,5,2,1]", rendu_monnaie(68, [50, 20, 10, 5, 2, 1]), [50, 10, 5, 2, 1])
_check("rendu 40 avec [50,20,10,5,2,1]", rendu_monnaie(40, [50, 20, 10, 5, 2, 1]), [20, 20])
_check("rendu 0", rendu_monnaie(0, [10, 5, 1]), [])
`,
  },
  {
    id: 'bac_5',
    worldId: 'bac',
    order: 5,
    type: 'bac',
    title: 'Insertion dans un ABR',
    story: 'Ajoute un nouveau score dans l’arbre binaire de recherche du classement en respectant la règle gauche < racine < droite.',
    objective:
      'Complète `inserer_abr(arbre, val)` qui insère `val` dans `arbre` (constitué de `Noeud(val, gauche, droite)`) et renvoie la racine de l’arbre mis à jour.',
    conceptTag: 'Bac : ABR & récursivité',
    xp: 145,
    starterCode: `def inserer_abr(arbre, val):
    if arbre is None:
        return Noeud(val)
    if val < arbre.val:
        arbre.gauche = inserer_abr(arbre.gauche, val)
    elif val > arbre.val:
        # À compléter
        pass
    return arbre
`,
    solution: `def inserer_abr(arbre, val):
    if arbre is None:
        return Noeud(val)
    if val < arbre.val:
        arbre.gauche = inserer_abr(arbre.gauche, val)
    elif val > arbre.val:
        arbre.droite = inserer_abr(arbre.droite, val)
    return arbre`,
    hints: [
      'Regarde comment la branche gauche est gérée : la branche droite est exactement symétrique !',
      'Écris `arbre.droite = inserer_abr(arbre.droite, val)` et renvoie bien `arbre`.',
    ],
    explanation:
      'L’insertion dans un ABR tombe régulièrement à l’épreuve pratique (exercice 2 à compléter). Retiens que le cas de base crée et retourne le nouveau `Noeud(val)`.',
    stagePreset: { scene: 'bac', label: 'Sujet type Bac : insertion ABR' },
    testCode: `
class Noeud:
    def __init__(self, val, gauche=None, droite=None):
        self.val = val
        self.gauche = gauche
        self.droite = droite

def _infixe(a):
    if a is None:
        return []
    return _infixe(a.gauche) + [a.val] + _infixe(a.droite)

def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

a = None
for v in [10, 5, 15, 3, 7, 12, 18]:
    a = inserer_abr(a, v)
_check("Infixe après insertions = trié", _infixe(a), [3, 5, 7, 10, 12, 15, 18])
_check("Racine conservée", a.val, 10)
a = inserer_abr(a, 7)
_check("Pas de doublon si déjà présent", _infixe(a), [3, 5, 7, 10, 12, 15, 18])
`,
  },
  {
    id: 'bac_6',
    worldId: 'bac',
    order: 6,
    type: 'bac',
    title: 'Route entre Royaumes',
    story: 'Le roi veut savoir s’il existe un chemin praticable entre la citadelle `depart` et le château `arrivee`.',
    objective:
      'Écris `existe_chemin(graphe, depart, arrivee)` qui renvoie `True` s’il existe un chemin dans le graphe `graphe`, `False` sinon.',
    conceptTag: 'Bac : graphes & accessibilité',
    xp: 150,
    starterCode: `def existe_chemin(graphe, depart, arrivee):
    visites = []
    file = [depart]
    while len(file) > 0:
        sommet = file.pop(0)
        if sommet == arrivee:
            return True
        if sommet not in visites:
            visites.append(sommet)
            pass
    return False
`,
    solution: `def existe_chemin(graphe, depart, arrivee):
    visites = []
    file = [depart]
    while len(file) > 0:
        sommet = file.pop(0)
        if sommet == arrivee:
            return True
        if sommet not in visites:
            visites.append(sommet)
            for voisin in graphe[sommet]:
                if voisin not in visites:
                    file.append(voisin)
    return False`,
    hints: [
      'Remplace `pass` par une boucle sur les voisins de `sommet` : `for voisin in graphe[sommet]:`.',
      'Si `voisin not in visites`, ajoute-le à `file` avec `file.append(voisin)`.',
    ],
    explanation:
      'Dès qu’un parcours (BFS ou DFS) rencontre `arrivee`, on retourne `True`. Si la file se vide sans l’avoir atteint, c’est qu’aucun chemin n’existe.',
    stagePreset: { scene: 'bac', label: 'Sujet type Bac : graphes' },
    testCode: `
def _check(name, got, exp):
    __results__.append({"name": name, "passed": got == exp, "detail": "obtenu " + repr(got) + ", attendu " + repr(exp)})

g = {
    "A": ["B"],
    "B": ["C", "A"],
    "C": ["B"],
    "D": ["E"],
    "E": ["D"],
}
_check("Chemin A -> C : True", existe_chemin(g, "A", "C"), True)
_check("Chemin A -> E : False", existe_chemin(g, "A", "E"), False)
_check("Chemin D -> D : True", existe_chemin(g, "D", "D"), True)
`,
  },
];

export const DIAGNOSTIC_QUESTIONS = [
  {
    id: 'd1',
    worldId: 'm1',
    prompt: 'Que renvoie cette fonction quand on appelle `f(5)` ?\n```python\ndef f(x):\n    print(x * 2)\n```',
    options: [
      { label: '10', correct: false },
      { label: 'None (elle affiche 10 mais ne renvoie rien)', correct: true },
      { label: 'Une erreur de syntaxe', correct: false },
    ],
  },
  {
    id: 'd2',
    worldId: 'm2',
    prompt: 'Si `d = {"epee": 2}` et qu’on exécute `d["arc"] += 1`, que se passe-t-il ?',
    options: [
      { label: 'Python crée la clé "arc" avec la valeur 1', correct: false },
      { label: 'Python lève une KeyError', correct: true },
      { label: 'd["arc"] vaut None', correct: false },
    ],
  },
  {
    id: 'd3',
    worldId: 'm3',
    prompt: 'Dans une classe Python, à quoi sert `self` dans `def attaquer(self, cible):` ?',
    options: [
      { label: 'C’est un nom obligatoire qui désigne la cible', correct: false },
      { label: 'Il désigne l’objet précis sur lequel on appelle la méthode', correct: true },
      { label: 'Il rend la méthode privée', correct: false },
    ],
  },
  {
    id: 'd4',
    worldId: 'm4',
    prompt: 'Quelle instruction retire le premier élément arrivé dans une File FIFO `f` (liste) ?',
    options: [
      { label: 'f.pop(0)', correct: true },
      { label: 'f.pop()', correct: false },
      { label: 'f.append(0)', correct: false },
    ],
  },
  {
    id: 'd5',
    worldId: 'm5',
    prompt: 'Quelle est la cause n°1 d’une `RecursionError` ?',
    options: [
      { label: 'Oublier le mot-clé `def`', correct: false },
      { label: 'Un cas de base manquant ou jamais atteint', correct: true },
      { label: 'Utiliser une boucle `for` dans une fonction', correct: false },
    ],
  },
];

export const GRIMOIRE_SECTIONS = [
  {
    id: 'bases',
    title: 'Bases & Boucles',
    items: [
      {
        label: 'return vs print',
        code: `def double(n):\n    return n * 2   # renvoie la valeur\n# print(...) affiche seulement et renvoie None !`,
        note: 'Dans un test ou une épreuve pratique, utilise presque toujours return.',
      },
      {
        label: 'Parcourir une liste (par valeur ou par indice)',
        code: `for x in tab:              # par valeur\n    ...\nfor i in range(len(tab)):  # par indice (0 à len-1)\n    ...`,
        note: 'Pour comparer tab[i] et tab[i+1], utilise range(len(tab) - 1).',
      },
      {
        label: 'Accumulateur & Maximum',
        code: `total = 0\nfor x in tab:\n    total += x\n\nmaxi = tab[0]\nfor x in tab:\n    if x > maxi:\n        maxi = x`,
        note: 'Initialise toujours maxi avec tab[0], jamais avec 0.',
      },
    ],
  },
  {
    id: 'dicos',
    title: 'Listes & Dicos',
    items: [
      {
        label: 'Compter dans un dictionnaire',
        code: `compteur = {}\nfor x in liste:\n    if x in compteur:\n        compteur[x] += 1\n    else:\n        compteur[x] = 1`,
        note: 'Teste toujours `if x in compteur:` pour éviter KeyError.',
      },
      {
        label: 'Recherche dichotomique',
        code: `g, d = 0, len(tab) - 1\nwhile g <= d:\n    m = (g + d) // 2\n    if tab[m] == cible: return m\n    elif tab[m] < cible: g = m + 1\n    else: d = m - 1\nreturn -1`,
        note: 'Fonctionne UNIQUEMENT si tab est déjà triée.',
      },
    ],
  },
  {
    id: 'poo',
    title: 'POO (Classes)',
    items: [
      {
        label: 'Structure type d’une classe',
        code: `class Heros:\n    def __init__(self, nom, pv):\n        self.nom = nom\n        self.pv = pv\n\n    def est_vivant(self):\n        return self.pv > 0`,
        note: 'Chaque méthode reçoit `self` en 1er paramètre et préfixe les attributs par `self.`.',
      },
    ],
  },
  {
    id: 'lin',
    title: 'Piles & Files',
    items: [
      {
        label: 'Pile (LIFO) vs File (FIFO)',
        code: `# Pile : dernier entré, premier sorti\npile.append(x)   # empiler\npile.pop()       # depiler\n\n# File : premier entré, premier sorti\nfile.append(x)   # enfiler\nfile.pop(0)      # defiler`,
        note: 'Retiens : Pile = assiettes (pop()), File = caisse du supermarché (pop(0)).',
      },
    ],
  },
  {
    id: 'rec',
    title: 'Récursivité',
    items: [
      {
        label: 'Recette en 2 étapes',
        code: `def f(n):\n    if n == 0:        # 1. Cas de base\n        return 0\n    return n + f(n-1) # 2. Appel plus petit`,
        note: 'Vérifie toujours que la taille du problème diminue à chaque appel.',
      },
    ],
  },
  {
    id: 'arbres',
    title: 'Arbres & Graphes',
    items: [
      {
        label: 'ABR : règle d’or & parcours infixe',
        code: `# gauche < racine < droite\ndef infixe(a):\n    if a is None: return []\n    return infixe(a.gauche) + [a.val] + infixe(a.droite)`,
        note: 'L’infixe sur un ABR donne toujours les valeurs triées.',
      },
      {
        label: 'Parcours en largeur (BFS)',
        code: `visites, file = [], [depart]\nwhile file:\n    s = file.pop(0)\n    if s not in visites:\n        visites.append(s)\n        for v in graphe[s]:\n            if v not in visites:\n                file.append(v)`,
        note: 'File = BFS (largeur). Pile = DFS (profondeur).',
      },
    ],
  },
];

export const BADGES = [
  { id: 'first_quest', name: 'Premier Pas', desc: 'Terminer ta 1ère quête Python', check: (s) => s.completedCount >= 1 },
  { id: 'streak_3', name: 'Flamme Régulière', desc: 'Atteindre une série de 3 jours', check: (s) => s.streak >= 3 },
  { id: 'm1_clear', name: 'Héros du Village', desc: 'Terminer tout le Monde 1', check: (s) => s.worldDone.m1 },
  { id: 'm3_clear', name: 'Maître des Objets', desc: 'Terminer tout le Monde 3 (POO)', check: (s) => s.worldDone.m3 },
  { id: 'm5_clear', name: 'Dompteur de Récursivité', desc: 'Terminer tout le Monde 5', check: (s) => s.worldDone.m5 },
  { id: 'bac_3', name: 'Prêt pour le Bac', desc: 'Réussir 3 défis de l’Arène du Bac', check: (s) => s.bacCount >= 3 },
  { id: 'stars_10', name: 'Chasseur d’Étoiles', desc: 'Obtenir 10 étoiles au total', check: (s) => s.totalStars >= 10 },
  { id: 'all_clear', name: 'Légende NSI', desc: 'Terminer les 30 quêtes', check: (s) => s.completedCount >= 30 },
];

export const HERO_RANKS = [
  { minLevel: 1, title: 'Apprenti Codeur' },
  { minLevel: 3, title: 'Éclaireur Python' },
  { minLevel: 5, title: 'Chevalier des Boucles' },
  { minLevel: 7, title: 'Architecte POO' },
  { minLevel: 9, title: 'Mage Récursif' },
  { minLevel: 12, title: 'Champion du Bac NSI' },
];

export const DOJO_DRILLS = [
  // Bases de Première (8)
  {
    id: 'dojo_def',
    category: 'bases',
    title: 'Définir une fonction',
    prompt: 'Déclare une fonction nommée `attaquer` prenant les paramètres `pv` et `degats`.',
    expected: 'def attaquer(pv, degats):',
    hint: 'Mot-clé `def`, nom, parenthèses avec les paramètres séparés par une virgule, et `:` à la fin.',
  },
  {
    id: 'dojo_return',
    category: 'bases',
    title: 'Renvoyer un résultat',
    prompt: 'Renvoie la différence entre `pv` et `degats` (sans utiliser `print`).',
    expected: 'return pv - degats',
    hint: 'Utilise le mot-clé `return` suivi du calcul.',
  },
  {
    id: 'dojo_for_val',
    category: 'bases',
    title: 'Parcourir une liste (par valeur)',
    prompt: 'Écris l’en-tête de boucle qui parcourt chaque élément `x` de la liste `coffres`.',
    expected: 'for x in coffres:',
    hint: 'Forme : `for element in liste:` sans oublier les deux-points `:`.',
  },
  {
    id: 'dojo_for_idx',
    category: 'bases',
    title: 'Parcourir par indice',
    prompt: 'Écris l’en-tête de boucle parcourant les indices `i` de `0` à `len(tab) - 1`.',
    expected: 'for i in range(len(tab)):',
    hint: 'Combine `for i in range(...)` avec `len(tab)` et termine par `:`.',
  },
  {
    id: 'dojo_append',
    category: 'bases',
    title: 'Ajouter à une liste',
    prompt: 'Ajoute la valeur `p` à la fin de la liste `epiques`.',
    expected: 'epiques.append(p)',
    hint: 'On appelle la méthode `.append(...)` sur la liste.',
  },
  {
    id: 'dojo_in_dict',
    category: 'bases',
    title: 'Vérifier une clé dans un dictionnaire',
    prompt: 'Écris la condition qui teste si `objet` est déjà une clé du dictionnaire `compteur`.',
    expected: 'if objet in compteur:',
    hint: 'Utilise `if cle in dico:` avant de faire `+= 1` pour éviter `KeyError`.',
  },
  {
    id: 'dojo_div_int',
    category: 'bases',
    title: 'Calculer le milieu (division entière)',
    prompt: 'Calcule l’indice `milieu` entre `gauche` et `droite` avec une division entière.',
    expected: 'milieu = (gauche + droite) // 2',
    hint: 'En Python, la division entière s’écrit avec un double slash `//`.',
  },
  {
    id: 'dojo_eq',
    category: 'bases',
    title: 'Tester une égalité',
    prompt: 'Écris la condition qui vérifie si `a` est égal à `b`.',
    expected: 'if a == b:',
    hint: 'Pour comparer deux valeurs, on utilise `==` (double égal), pas `=`.',
  },

  // Terminale NSI (8)
  {
    id: 'dojo_class',
    category: 'terminale',
    title: 'Déclarer une classe',
    prompt: 'Déclare une classe nommée `Heros`.',
    expected: 'class Heros:',
    hint: 'Mot-clé `class`, nom avec majuscule, et deux-points `:`.',
  },
  {
    id: 'dojo_init',
    category: 'terminale',
    title: 'Constructeur POO',
    prompt: 'Écris l’en-tête du constructeur recevant `self`, `nom` et `pv`.',
    expected: 'def __init__(self, nom, pv):',
    hint: 'Deux underscores avant ET après `init`, et toujours `self` en premier paramètre.',
  },
  {
    id: 'dojo_self_attr',
    category: 'terminale',
    title: 'Créer un attribut d’objet',
    prompt: 'Range le paramètre `pv` dans l’attribut `pv` de l’objet courant `self`.',
    expected: 'self.pv = pv',
    hint: 'Préfixe le nom de l’attribut par `self.`.',
  },
  {
    id: 'dojo_stack_pop',
    category: 'terminale',
    title: 'Dépiler (Pile LIFO)',
    prompt: 'Retire et renvoie le sommet de la liste `pile` (dernier entré, premier sorti).',
    expected: 'pile.pop()',
    hint: 'Sur une Pile, on retire à la fin avec `.pop()` sans argument.',
  },
  {
    id: 'dojo_queue_pop',
    category: 'terminale',
    title: 'Défiler (File FIFO)',
    prompt: 'Retire et renvoie le premier élément arrivé dans la liste `file`.',
    expected: 'file.pop(0)',
    hint: 'Sur une File, on retire à l’indice `0` avec `.pop(0)`.',
  },
  {
    id: 'dojo_slice',
    category: 'terminale',
    title: 'Découper la queue d’une liste',
    prompt: 'Écris l’expression qui donne la liste `salles` sans son premier élément (indice 0).',
    expected: 'salles[1:]',
    hint: 'Utilise le slicing `[1:]` à partir de l’indice `1` jusqu’à la fin.',
  },
  {
    id: 'dojo_is_none',
    category: 'terminale',
    title: 'Tester un arbre vide',
    prompt: 'Écris la condition de cas de base qui vérifie si `arbre` est vide (`None`).',
    expected: 'if arbre is None:',
    hint: 'En Python, pour tester `None`, on écrit `is None` suivi de `:`.',
  },
  {
    id: 'dojo_graph_neighbors',
    category: 'terminale',
    title: 'Parcourir les voisins d’un graphe',
    prompt: 'Écris l’en-tête de boucle qui parcourt chaque `voisin` de `sommet` dans le dictionnaire `graphe`.',
    expected: 'for voisin in graphe[sommet]:',
    hint: 'Les voisins de `sommet` sont stockés dans la liste `graphe[sommet]`.',
  },
];

export const QUEST_KEY_COMMANDS = {
  m1_q1: ['def nom(a, b):', 'if cond:', 'return val'],
  m1_q2: ['def nom(a, b):', 'if cond:', 'return val'],
  m1_q3: ['total = 0', 'for x in liste:', 'return total'],
  m1_q4: ['maxi = liste[0]', 'for x in liste:', 'if x > maxi:'],
  m2_q1: ['epiques = []', 'for p in liste:', '.append(p)'],
  m2_q2: ['compteur = {}', 'if cle in dico:', 'dico[cle] = 1'],
  m2_q3: ['while g <= d:', '(g + d) // 2', 'g = m + 1'],
  m2_q4: ['for i in range(1, len(tab)):', 'while j >= 0 and ...:'],
  m3_q1: ['class Heros:', 'def __init__(self, ...):', 'self.pv = pv'],
  m3_q2: ['self.pv = ...', 'if self.pv > self.pv_max:'],
  m3_q3: ['def attaquer(self, cible):', 'cible.pv -= self.force'],
  m3_q4: ['self.contenu = {}', 'self.contenu.values()', 'if nom in self.contenu:'],
  m4_q1: ['class Pile:', 'self.donnees.append(val)', 'self.donnees.pop()'],
  m4_q2: ['self.donnees.append(val)', 'self.donnees.pop(0)'],
  m4_q3: ['pile.append(c)', 'len(pile) == 0', 'pile.pop()'],
  m4_q4: ['pile.append(s)', 'while len(pile) > 0:', 'inverse.append(pile.pop())'],
  m5_q1: ['if n == 0:', 'return 0', 'xp_totale(n - 1)'],
  m5_q2: ['if exp == 0:', 'return 1', 'puissance(base, exp - 1)'],
  m5_q3: ['if len(salles) == 0:', 'salles[0]', 'salles[1:]'],
  m5_q4: ['if len(mot) <= 1:', 'mot[0] != mot[-1]', 'mot[1:-1]'],
  m6_q1: ['if arbre is None:', 'arbre.gauche', '1 + max(hg, hd)'],
  m6_q2: ['if arbre is None:', 'cible < arbre.val', 'arbre.gauche'],
  m6_q3: ['file.pop(0)', 'if sommet not in visites:', 'for v in graphe[s]:'],
  m6_q4: ['if arbre is None:', 'parcours_infixe(arbre.gauche)', '[arbre.val]'],
  bac_1: ['range(1, len(tab))', 'tab[i] > tab[idx_max]'],
  bac_2: ['for c in chaine:', 'if c == caractere:', 'nb += 1'],
  bac_3: ['range(len(tab) - 1)', 'tab[i] > tab[i + 1]', 'return False'],
  bac_4: ['while somme > 0 and i < len(pieces):', 'pieces[i] <= somme', 'i += 1'],
  bac_5: ['if arbre is None:', 'return Noeud(val)', 'arbre.droite = inserer_abr(...)'],
  bac_6: ['file.pop(0)', 'if sommet == arrivee:', 'for voisin in graphe[sommet]:'],
};

export function getQuestCommands(quest) {
  if (!quest) return [];
  return QUEST_KEY_COMMANDS[quest.id] || [];
}

export function getQuestById(id) {
  return QUESTS.find((q) => q.id === id) || null;
}

export function getWorldQuests(worldId) {
  return QUESTS.filter((q) => q.worldId === worldId).sort((a, b) => a.order - b.order);
}

export function getNextQuest(currentId) {
  const idx = QUESTS.findIndex((q) => q.id === currentId);
  if (idx === -1 || idx + 1 >= QUESTS.length) return null;
  return QUESTS[idx + 1];
}
