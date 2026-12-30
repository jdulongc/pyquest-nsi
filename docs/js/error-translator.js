// Traducteur d'erreurs Python en français bienveillant, adapté aux pièges classiques de Terminale NSI.

function extractQuotedName(message) {
  const match = /'([^']+)'/.exec(message || '');
  return match ? match[1] : null;
}

export function translatePythonError(error) {
  if (!error) return null;

  const type = error.type || 'Error';
  const message = String(error.message || '');
  const lineno = error.lineno || null;
  const linePrefix = lineno ? `Ligne ${lineno} — ` : '';

  switch (type) {
    case 'TimeoutError':
      return {
        title: 'Temps écoulé (boucle infinie probable)',
        explanation:
          "Ton programme tourne sans s'arrêter ! Vérifie que ta boucle `while` finit bien par modifier sa condition de sortie (ex. `i += 1`, `gauche = milieu + 1`, ou `droite = milieu - 1`), et que ta fonction récursive a bien un cas de base.",
        tip: 'Astuce NSI : demande-toi à chaque tour de boucle ce qui rapproche la condition de devenir fausse.',
        lineno,
        raw: `${type}: ${message}`,
      };

    case 'SyntaxError': {
      let extra = "Regarde s'il manque deux-points (`:`) à la fin d'un `def`, `if`, `else`, `for` ou `while`, une parenthèse non fermée, ou un guillemet oublié.";
      if (message.includes("expected ':'")) {
        extra = "Il manque probablement les deux-points `:` à la fin de cette ligne (`def`, `if`, `elif`, `else`, `for`, `while`, `class`).";
      } else if (message.includes('invalid syntax') && message.includes('=')) {
        extra = "Pour tester une égalité dans un `if` ou `while`, on écrit `==` (double égal), pas `=` (qui sert à ranger une valeur dans une variable).";
      }
      return {
        title: `${linePrefix}Petite erreur de syntaxe`,
        explanation: extra,
        tip: 'Vérifie aussi que tu ne confonds pas `=` (affectation) et `==` (comparaison).',
        lineno,
        raw: `${type}: ${message}`,
      };
    }

    case 'IndentationError':
    case 'TabError':
      return {
        title: `${linePrefix}Décalage d'indentation`,
        explanation:
          "En Python, les espaces en début de ligne définissent quel code appartient à une fonction, un `if`, une boucle ou une classe. Utilise toujours 4 espaces par niveau (touche `Tab`).",
        tip: "Après une ligne finissant par `:`, la ligne suivante doit être décalée d'un cran vers la droite.",
        lineno,
        raw: `${type}: ${message}`,
      };

    case 'NameError': {
      const missing = extractQuotedName(message);
      const label = missing ? `\`${missing}\`` : 'un nom';
      return {
        title: `${linePrefix}Nom inconnu : ${label}`,
        explanation: `Python ne connaît pas ${label}. Soit il y a une faute de frappe (attention aux majuscules et accents), soit la variable n'a pas encore été créée avant d'être utilisée.`,
        tip: missing
          ? `Vérifie l'orthographe exacte de \`${missing}\` et qu'il existe bien dans cette fonction.`
          : 'Dans une classe, pense à écrire `self.attribut` au lieu de `attribut`.',
        lineno,
        raw: `${type}: ${message}`,
      };
    }

    case 'TypeError': {
      let explanation =
        "Tu essaies d'assembler ou d'utiliser des types incompatibles (par exemple additionner un nombre `int` et du texte `str`, ou appeler une fonction avec le mauvais nombre de paramètres).";
      if (message.includes('NoneType')) {
        explanation =
          "Une valeur vaut `None` (vide) ! C'est très souvent le signe qu'une fonction utilise `print(...)` au lieu de `return ...`, ou oublie de renvoyer un résultat dans un des cas.";
      } else if (message.includes('positional argument')) {
        explanation =
          "Le nombre d'arguments passés à la fonction ou à la méthode ne correspond pas à sa définition. Dans une méthode de classe, n'oublie pas `self` en premier paramètre !";
      }
      return {
        title: `${linePrefix}Incompatibilité de types`,
        explanation,
        tip: "Rappel en or : `print()` affiche à l'écran, tandis que `return` renvoie la valeur au reste du programme.",
        lineno,
        raw: `${type}: ${message}`,
      };
    }

    case 'IndexError':
      return {
        title: `${linePrefix}Indice hors limites de la liste`,
        explanation:
          "Tu essaies d'accéder à une case qui n'existe pas dans la liste ! Rappel : pour une liste de longueur `n`, les indices vont de `0` à `n - 1` (jamais `n`).",
        tip: "Si tu fais `tab[i + 1]`, ta boucle doit s'arrêter à `len(tab) - 1` (`range(len(tab) - 1)`). Vérifie aussi le cas d'une liste vide.",
        lineno,
        raw: `${type}: ${message}`,
      };

    case 'KeyError': {
      const key = extractQuotedName(message);
      return {
        title: `${linePrefix}Clé absente du dictionnaire`,
        explanation: `La clé ${key ? `\`${key}\`` : 'demandée'} n'existe pas encore dans le dictionnaire.`,
        tip: 'Avant de faire `d[cle] += 1`, teste toujours `if cle in d: ... else: d[cle] = 1`.',
        lineno,
        raw: `${type}: ${message}`,
      };
    }

    case 'AttributeError': {
      const attr = extractQuotedName(message);
      return {
        title: `${linePrefix}Attribut ou méthode introuvable`,
        explanation: `L'objet manipulé n'a pas de propriété ou méthode ${attr ? `\`${attr}\`` : 'de ce nom'}. Vérifie l'orthographe exacte et que l'objet n'est pas \`None\`.`,
        tip: "En POO, pense à initialiser tous les attributs dans `__init__` avec `self.nom = ...`.",
        lineno,
        raw: `${type}: ${message}`,
      };
    }

    case 'ZeroDivisionError':
      return {
        title: `${linePrefix}Division par zéro`,
        explanation: 'Ton programme tente de diviser par `0`, ce qui est impossible en mathématiques et en Python.',
        tip: 'Vérifie si une liste peut être vide (`len(tab) == 0`) avant de diviser par sa taille.',
        lineno,
        raw: `${type}: ${message}`,
      };

    case 'RecursionError':
      return {
        title: `${linePrefix}Récursivité infinie`,
        explanation:
          "Ta fonction s'appelle elle-même trop de fois sans jamais s'arrêter ! Il manque soit le cas de base, soit le paramètre ne diminue pas vers le cas de base.",
        tip: "Dans toute fonction récursive : 1) écris d'abord le `if` du cas de base, 2) rappelle la fonction sur un sous-problème plus petit.",
        lineno,
        raw: `${type}: ${message}`,
      };

    case 'AssertionError':
      return {
        title: `${linePrefix}Un test n'a pas été validé`,
        explanation:
          "Le code s'est exécuté sans planter, mais le résultat renvoyé ne correspond pas à la valeur attendue.",
        tip: 'Compare le résultat obtenu avec le résultat attendu dans le panneau de tests ci-dessous.',
        lineno,
        raw: `${type}: ${message}`,
      };

    default:
      return {
        title: `${linePrefix}Erreur Python (${type})`,
        explanation: message || "Une erreur s'est produite pendant l'exécution de ton code.",
        tip: "Lis la ligne indiquée et utilise les indices si tu hésites — se tromper fait partie du jeu !",
        lineno,
        raw: `${type}: ${message}`,
      };
  }
}
