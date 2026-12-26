/*
 * De A à Z — logique pure (aucun affichage ici).
 * Chargé par index.html, et testé avec Node (logic.test.js).
 */
(function (racine) {
  'use strict';

  var LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  var MOTS = [
    { lettre: 'A', mot: 'Abeille', emoji: '🐝', phrase: "L'abeille fabrique du miel." },
    { lettre: 'B', mot: 'Bateau', emoji: '⛵', phrase: "Le bateau flotte sur l'eau." },
    { lettre: 'C', mot: 'Chat', emoji: '🐱', phrase: 'Le chat dort au soleil.' },
    { lettre: 'D', mot: 'Dauphin', emoji: '🐬', phrase: "Le dauphin saute hors de l'eau." },
    { lettre: 'E', mot: 'Éléphant', emoji: '🐘', phrase: "L'éléphant a une longue trompe." },
    { lettre: 'F', mot: 'Fraise', emoji: '🍓', phrase: 'La fraise est rouge et sucrée.' },
    { lettre: 'G', mot: 'Girafe', emoji: '🦒', phrase: 'La girafe mange les feuilles des arbres.' },
    { lettre: 'H', mot: 'Hibou', emoji: '🦉', phrase: 'Le hibou chasse la nuit.' },
    { lettre: 'I', mot: 'Igloo', emoji: '❄️', phrase: "L'igloo est construit avec de la neige." },
    { lettre: 'J', mot: 'Jardin', emoji: '🌷', phrase: 'Le jardin est plein de fleurs.' },
    { lettre: 'K', mot: 'Kiwi', emoji: '🥝', phrase: 'Le kiwi a une peau brune et velue.' },
    { lettre: 'L', mot: 'Lune', emoji: '🌙', phrase: 'La lune brille la nuit.' },
    { lettre: 'M', mot: 'Maison', emoji: '🏡', phrase: 'La maison a un toit rouge.' },
    { lettre: 'N', mot: 'Nuage', emoji: '☁️', phrase: 'Le nuage cache le soleil.' },
    { lettre: 'O', mot: 'Orange', emoji: '🍊', phrase: "L'orange est un fruit juteux." },
    { lettre: 'P', mot: 'Poisson', emoji: '🐟', phrase: 'Le poisson nage dans la rivière.' },
    { lettre: 'Q', mot: 'Quiche', emoji: '🥧', phrase: 'La quiche se mange chaude ou froide.' },
    { lettre: 'R', mot: 'Renard', emoji: '🦊', phrase: 'Le renard est rusé.' },
    { lettre: 'S', mot: 'Soleil', emoji: '☀️', phrase: 'Le soleil réchauffe la terre.' },
    { lettre: 'T', mot: 'Tortue', emoji: '🐢', phrase: 'La tortue avance lentement.' },
    { lettre: 'U', mot: 'Usine', emoji: '🏭', phrase: "L'usine fabrique beaucoup d'objets." },
    { lettre: 'V', mot: 'Voiture', emoji: '🚗', phrase: 'La voiture roule sur la route.' },
    { lettre: 'W', mot: 'Wagon', emoji: '🚃', phrase: 'Le wagon est attaché au train.' },
    { lettre: 'X', mot: 'Xylophone', emoji: '🎶', phrase: 'Le xylophone fait de jolis sons.' },
    { lettre: 'Y', mot: 'Yaourt', emoji: '🥛', phrase: 'Le yaourt se mange au goûter.' },
    { lettre: 'Z', mot: 'Zèbre', emoji: '🦓', phrase: 'Le zèbre a des rayures noires et blanches.' }
  ];

  var CLE_STOCKAGE = 'de-a-z-progression-v1';

  // Première lettre d'un mot, sans accent et en majuscule : « Éléphant » -> « E ».
  function premiereLettre(texte) {
    return String(texte || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .charAt(0)
      .toUpperCase();
  }

  // Mélange une copie de la liste (Fisher-Yates). hasard : fonction qui rend un nombre dans [0, 1).
  function melanger(liste, hasard) {
    var h = hasard || Math.random;
    var copie = liste.slice();
    for (var i = copie.length - 1; i > 0; i--) {
      var j = Math.floor(h() * (i + 1));
      var tmp = copie[i];
      copie[i] = copie[j];
      copie[j] = tmp;
    }
    return copie;
  }

  // Une question : le mot, et 4 lettres proposées dont la bonne.
  function creerQuestion(entree, hasard) {
    var autres = LETTRES.filter(function (l) { return l !== entree.lettre; });
    var leurres = melanger(autres, hasard).slice(0, 3);
    return {
      lettre: entree.lettre,
      mot: entree.mot,
      emoji: entree.emoji,
      choix: melanger(leurres.concat([entree.lettre]), hasard)
    };
  }

  // Un quiz : `nombre` mots différents, tirés au hasard (au moins 1, au plus 26).
  function creerQuiz(nombre, hasard) {
    var n = Math.min(Math.max(1, Math.floor(nombre) || 1), MOTS.length);
    return melanger(MOTS, hasard).slice(0, n).map(function (e) {
      return creerQuestion(e, hasard);
    });
  }

  function corriger(question, reponse) {
    return String(reponse || '').toUpperCase() === question.lettre;
  }

  function nouvelleProgression() {
    return { vues: {}, maitrisees: {} };
  }

  // Ne garde que les lettres valides et marquées « vrai ».
  function nettoyer(donnees) {
    var p = nouvelleProgression();
    if (!donnees || typeof donnees !== 'object') return p;
    LETTRES.forEach(function (l) {
      if (donnees.vues && donnees.vues[l] === true) p.vues[l] = true;
      if (donnees.maitrisees && donnees.maitrisees[l] === true) p.maitrisees[l] = true;
    });
    return p;
  }

  // Renvoie une NOUVELLE progression (la précédente n'est pas modifiée).
  // type : 'vue' (lettre ouverte) ou 'maitrisee' (bonne réponse au quiz).
  function marquer(progression, type, lettre) {
    var p = nettoyer(progression);
    if (LETTRES.indexOf(lettre) === -1) return p;
    if (type === 'vue' || type === 'maitrisee') p.vues[lettre] = true;
    if (type === 'maitrisee') p.maitrisees[lettre] = true;
    return p;
  }

  function bilan(progression) {
    var p = nettoyer(progression);
    return {
      vues: LETTRES.filter(function (l) { return p.vues[l]; }).length,
      maitrisees: LETTRES.filter(function (l) { return p.maitrisees[l]; }).length,
      total: LETTRES.length
    };
  }

  // Index de la lettre voisine, en bouclant : sens = 1 (suivante) ou -1 (précédente).
  function indexVoisin(index, sens) {
    var n = MOTS.length;
    return ((index + sens) % n + n) % n;
  }

  // Lit la progression dans un stockage (ex. localStorage). Ne lève jamais d'erreur.
  function chargerProgression(stockage, cle) {
    try {
      var brut = stockage ? stockage.getItem(cle) : null;
      if (!brut) return nouvelleProgression();
      return nettoyer(JSON.parse(brut));
    } catch (e) {
      return nouvelleProgression();
    }
  }

  // Écrit la progression. Renvoie false si l'écriture est impossible (stockage plein ou bloqué).
  function sauvegarderProgression(stockage, cle, progression) {
    try {
      stockage.setItem(cle, JSON.stringify(nettoyer(progression)));
      return true;
    } catch (e) {
      return false;
    }
  }

  var API = {
    LETTRES: LETTRES,
    MOTS: MOTS,
    CLE_STOCKAGE: CLE_STOCKAGE,
    premiereLettre: premiereLettre,
    melanger: melanger,
    creerQuestion: creerQuestion,
    creerQuiz: creerQuiz,
    corriger: corriger,
    nouvelleProgression: nouvelleProgression,
    nettoyer: nettoyer,
    marquer: marquer,
    bilan: bilan,
    indexVoisin: indexVoisin,
    chargerProgression: chargerProgression,
    sauvegarderProgression: sauvegarderProgression
  };

  racine.DeAZ = API;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
