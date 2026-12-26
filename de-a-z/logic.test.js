// Tests de la logique (node --test de-a-z/). Aucune dépendance.
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('./logic.js');

// Générateur pseudo-aléatoire déterministe (pour des tests reproductibles).
function generateur(graine) {
  let s = graine >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function memoireFactice() {
  const donnees = new Map();
  return {
    getItem: (k) => (donnees.has(k) ? donnees.get(k) : null),
    setItem: (k, v) => donnees.set(k, String(v)),
  };
}

test('il y a 26 lettres, une entrée par lettre, sans doublon', () => {
  assert.equal(L.MOTS.length, 26);
  assert.deepEqual(L.MOTS.map((e) => e.lettre), L.LETTRES);
});

test('chaque mot commence par la lettre qui lui est associée', () => {
  for (const e of L.MOTS) {
    assert.equal(L.premiereLettre(e.mot), e.lettre, e.mot);
  }
});

test('chaque entrée a un emoji et une phrase non vides', () => {
  for (const e of L.MOTS) {
    assert.ok(e.emoji.length > 0, e.mot);
    assert.ok(e.phrase.length > 0, e.mot);
  }
});

test('premiereLettre ignore les accents et la casse', () => {
  assert.equal(L.premiereLettre('Éléphant'), 'E');
  assert.equal(L.premiereLettre('  zèbre'), 'Z');
  assert.equal(L.premiereLettre(''), '');
  assert.equal(L.premiereLettre(null), '');
});

test('melanger garde exactement les mêmes éléments et ne modifie pas la liste', () => {
  const source = ['a', 'b', 'c', 'd', 'e'];
  const melange = L.melanger(source, generateur(42));
  assert.deepEqual([...melange].sort(), [...source].sort());
  assert.deepEqual(source, ['a', 'b', 'c', 'd', 'e']);
});

test('creerQuestion propose 4 lettres différentes, dont la bonne', () => {
  const h = generateur(7);
  for (const e of L.MOTS) {
    const q = L.creerQuestion(e, h);
    assert.equal(q.choix.length, 4);
    assert.equal(new Set(q.choix).size, 4);
    assert.ok(q.choix.includes(e.lettre));
    assert.equal(q.lettre, e.lettre);
    assert.equal(q.mot, e.mot);
  }
});

test('creerQuiz donne le nombre demandé de mots différents', () => {
  const quiz = L.creerQuiz(10, generateur(3));
  assert.equal(quiz.length, 10);
  assert.equal(new Set(quiz.map((q) => q.mot)).size, 10);
});

test('creerQuiz borne le nombre entre 1 et 26', () => {
  assert.equal(L.creerQuiz(100, generateur(1)).length, 26);
  assert.equal(L.creerQuiz(0, generateur(1)).length, 1);
  assert.equal(L.creerQuiz(-5, generateur(1)).length, 1);
  assert.equal(L.creerQuiz(NaN, generateur(1)).length, 1);
});

test('corriger accepte la bonne lettre (casse indifférente) et refuse les autres', () => {
  const q = { lettre: 'C', choix: ['C', 'D', 'E', 'F'] };
  assert.equal(L.corriger(q, 'C'), true);
  assert.equal(L.corriger(q, 'c'), true);
  assert.equal(L.corriger(q, 'D'), false);
  assert.equal(L.corriger(q, undefined), false);
});

test('marquer ajoute une lettre vue, puis réussie, sans modifier l’original', () => {
  const p0 = L.nouvelleProgression();
  const p1 = L.marquer(p0, 'vue', 'A');
  assert.equal(p1.vues.A, true);
  assert.equal(p1.maitrisees.A, undefined);
  assert.deepEqual(p0, L.nouvelleProgression());

  const p2 = L.marquer(p1, 'maitrisee', 'B');
  assert.equal(p2.vues.B, true);
  assert.equal(p2.maitrisees.B, true);
});

test('marquer ignore une lettre inconnue', () => {
  const p = L.marquer(L.nouvelleProgression(), 'vue', '1');
  assert.deepEqual(p, L.nouvelleProgression());
});

test('bilan compte les lettres vues et réussies', () => {
  let p = L.nouvelleProgression();
  p = L.marquer(p, 'vue', 'A');
  p = L.marquer(p, 'maitrisee', 'B');
  assert.deepEqual(L.bilan(p), { vues: 2, maitrisees: 1, total: 26 });
  assert.deepEqual(L.bilan(L.nouvelleProgression()), { vues: 0, maitrisees: 0, total: 26 });
});

test('indexVoisin boucle de Z vers A et de A vers Z', () => {
  assert.equal(L.indexVoisin(0, 1), 1);
  assert.equal(L.indexVoisin(0, -1), 25);
  assert.equal(L.indexVoisin(25, 1), 0);
  assert.equal(L.indexVoisin(10, -1), 9);
});

test('nettoyer retire les valeurs invalides', () => {
  const p = L.nettoyer({
    vues: { A: true, B: 'oui', ZZ: true, __proto__: true },
    maitrisees: { C: true, D: 1 },
  });
  assert.deepEqual(p.vues, { A: true });
  assert.deepEqual(p.maitrisees, { C: true });
  assert.deepEqual(L.nettoyer(null), L.nouvelleProgression());
  assert.deepEqual(L.nettoyer('n’importe quoi'), L.nouvelleProgression());
});

test('sauvegarder puis charger redonne la même progression', () => {
  const stock = memoireFactice();
  let p = L.marquer(L.nouvelleProgression(), 'maitrisee', 'E');
  assert.equal(L.sauvegarderProgression(stock, L.CLE_STOCKAGE, p), true);
  assert.deepEqual(L.chargerProgression(stock, L.CLE_STOCKAGE), p);
});

test('chargerProgression ne plante pas avec un stockage absent ou abîmé', () => {
  assert.deepEqual(L.chargerProgression(null, L.CLE_STOCKAGE), L.nouvelleProgression());
  const stock = memoireFactice();
  stock.setItem(L.CLE_STOCKAGE, '{pas du json');
  assert.deepEqual(L.chargerProgression(stock, L.CLE_STOCKAGE), L.nouvelleProgression());
});

test('sauvegarderProgression renvoie false si le stockage refuse l’écriture', () => {
  const bloque = { setItem() { throw new Error('plein'); } };
  assert.equal(L.sauvegarderProgression(bloque, L.CLE_STOCKAGE, L.nouvelleProgression()), false);
});
