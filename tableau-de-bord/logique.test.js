// Tests des calculs (node --test tableau-de-bord/logique.test.js). Aucune dépendance.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./logique.js');
const D = require('./donnees.js');

const { ventes, charges } = D;

test('les données de démonstration couvrent 12 mois et 12 charges', () => {
  assert.ok(ventes.length > 0);
  assert.equal(charges.length, 12);
  assert.ok(charges.every((c) => c > 0));
});

test('chaque vente a un montant positif, un mois valide et un client connu', () => {
  for (const v of ventes) {
    assert.ok(v.montant > 0);
    assert.ok(v.mois >= 1 && v.mois <= 12);
    assert.ok(D.CLIENTS.includes(v.client));
    assert.ok(D.CATEGORIES.includes(v.categorie));
  }
});

test('données identiques à chaque génération avec la même graine', () => {
  assert.deepEqual(D.generer(2026), { ventes: D.ventes, charges: D.charges });
  assert.notDeepEqual(D.generer(1).ventes, D.ventes);
});

test('periodeValide remplace une période inconnue par l’année entière', () => {
  assert.equal(T.periodeValide('T3'), 'T3');
  assert.equal(T.periodeValide('T9'), 'annee');
  assert.equal(T.periodeValide(undefined), 'annee');
});

test('dansPeriode range chaque mois dans le bon trimestre', () => {
  assert.equal(T.dansPeriode(1, 'T1'), true);
  assert.equal(T.dansPeriode(3, 'T1'), true);
  assert.equal(T.dansPeriode(4, 'T1'), false);
  assert.equal(T.dansPeriode(12, 'T4'), true);
  assert.equal(T.dansPeriode(7, 'annee'), true);
});

test('les 4 trimestres additionnés donnent l’année entière', () => {
  const annee = T.totaux(ventes, charges, 'annee');
  const somme = ['T1', 'T2', 'T3', 'T4'].map((p) => T.totaux(ventes, charges, p));
  assert.equal(somme.reduce((s, t) => s + t.ca, 0), annee.ca);
  assert.equal(somme.reduce((s, t) => s + t.charges, 0), annee.charges);
  assert.equal(somme.reduce((s, t) => s + t.nbVentes, 0), annee.nbVentes);
});

test('totaux : résultat = CA - charges, marge et panier moyen cohérents', () => {
  const t = T.totaux(ventes, charges, 'annee');
  assert.equal(t.ca, ventes.reduce((s, v) => s + v.montant, 0));
  assert.equal(t.charges, charges.reduce((s, c) => s + c, 0));
  assert.equal(t.resultat, t.ca - t.charges);
  assert.ok(Math.abs(t.marge - t.resultat / t.ca) < 1e-12);
  assert.ok(Math.abs(t.panierMoyen - t.ca / t.nbVentes) < 1e-9);
});

test('totaux sans vente : marge inconnue (null) et panier moyen à 0', () => {
  const t = T.totaux([], charges, 'annee');
  assert.equal(t.ca, 0);
  assert.equal(t.marge, null);
  assert.equal(t.panierMoyen, 0);
  assert.equal(t.resultat, -t.charges);
});

test('caParMois donne 12 montants dont la somme est le CA annuel', () => {
  const mois = T.caParMois(ventes);
  assert.equal(mois.length, 12);
  assert.equal(mois.reduce((s, m) => s + m, 0), T.totaux(ventes, charges, 'annee').ca);
});

test('repartitionCategories : triée, et les parts font 100 %', () => {
  const rep = T.repartitionCategories(ventes);
  for (let i = 1; i < rep.length; i++) {
    assert.ok(rep[i - 1].montant >= rep[i].montant);
  }
  const somme = rep.reduce((s, c) => s + c.part, 0);
  assert.ok(Math.abs(somme - 1) < 1e-9);
});

test('meilleursClients : au plus n clients, triés par CA décroissant', () => {
  const top = T.meilleursClients(ventes, 5);
  assert.equal(top.length, 5);
  for (let i = 1; i < top.length; i++) {
    assert.ok(top[i - 1].montant >= top[i].montant);
  }
  const tous = T.meilleursClients(ventes, 100);
  assert.equal(tous.reduce((s, c) => s + c.nb, 0), ventes.length);
  assert.equal(T.meilleursClients(ventes, 0).length, 0);
});

test('versCsv : en-tête, un ligne par vente, séparateur « ; »', () => {
  const csv = T.versCsv(ventes.slice(0, 2));
  const lignes = csv.split('\n');
  assert.equal(lignes[0], 'Date;Client;Catégorie;Montant (€)');
  assert.equal(lignes.length, 3);
  assert.equal(lignes[1].split(';').length, 4);
});

test('versCsv protège les points-virgules et les guillemets', () => {
  const csv = T.versCsv([{ date: '2026-01-01', client: 'Dupont; "fils"', categorie: 'Services', montant: 100 }]);
  assert.equal(csv.split('\n')[1], '2026-01-01;"Dupont; ""fils""";Services;100');
});

test('formatEuros et formatPourcent produisent du texte français', () => {
  assert.ok(T.formatEuros(1234).includes('€'));
  assert.ok(T.formatEuros(1234).includes('1'));
  assert.equal(T.formatPourcent(null), '—');
  assert.ok(T.formatPourcent(0.25).includes('%'));
});
