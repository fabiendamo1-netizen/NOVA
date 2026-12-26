/*
 * Données de démonstration (fictives) : ventes et charges de l'année 2026.
 * Générées avec une graine fixe, donc toujours les mêmes à chaque ouverture.
 */
(function (racine) {
  'use strict';

  var ANNEE = 2026;
  var CLIENTS = [
    'Atelier Lumière', 'Boulangerie Martin', 'Cabinet Dubois', 'Garage Leroy',
    'Librairie du Port', 'Studio Ardoise', 'Clinique du Parc', 'Maraîchers Bonnet'
  ];
  // Catégorie et montant de référence d'une vente.
  var CATEGORIES = [
    { nom: 'Logiciels', base: 1800 },
    { nom: 'Formations', base: 900 },
    { nom: 'Matériel', base: 2600 },
    { nom: 'Services', base: 1200 }
  ];

  function deux(n) { return (n < 10 ? '0' : '') + n; }

  function generer(graine) {
    var s = graine >>> 0;
    function hasard() {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    }

    var ventes = [];
    for (var m = 1; m <= 12; m++) {
      var nombre = 9 + Math.floor(hasard() * 6);
      for (var k = 0; k < nombre; k++) {
        var cat = CATEGORIES[Math.floor(hasard() * CATEGORIES.length)];
        var montant = Math.round(cat.base * (0.5 + hasard() * 1.2) / 10) * 10;
        var jour = 1 + Math.floor(hasard() * 28);
        ventes.push({
          date: ANNEE + '-' + deux(m) + '-' + deux(jour),
          mois: m,
          client: CLIENTS[Math.floor(hasard() * CLIENTS.length)],
          categorie: cat.nom,
          montant: montant
        });
      }
    }

    var charges = [];
    for (var i = 0; i < 12; i++) {
      charges.push(Math.round((6200 + hasard() * 1500) / 10) * 10);
    }
    return { ventes: ventes, charges: charges };
  }

  var demo = generer(2026);

  var API = {
    ANNEE: ANNEE,
    CLIENTS: CLIENTS,
    CATEGORIES: CATEGORIES.map(function (c) { return c.nom; }),
    ventes: demo.ventes,
    charges: demo.charges,
    generer: generer
  };

  racine.DonneesDemo = API;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
