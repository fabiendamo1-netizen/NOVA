/*
 * Tableau de bord — calculs purs (aucun affichage ici).
 * Chargé par index.html, et testé avec Node (logique.test.js).
 */
(function (racine) {
  'use strict';

  var PERIODES = [
    { id: 'annee', libelle: "Toute l'année" },
    { id: 'T1', libelle: '1er trimestre' },
    { id: 'T2', libelle: '2e trimestre' },
    { id: 'T3', libelle: '3e trimestre' },
    { id: 'T4', libelle: '4e trimestre' }
  ];

  var MOIS_COURTS = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];

  function periodeValide(periode) {
    return PERIODES.some(function (p) { return p.id === periode; }) ? periode : 'annee';
  }

  // Un mois (1 à 12) fait-il partie de la période ?
  function dansPeriode(mois, periode) {
    var p = periodeValide(periode);
    if (p === 'annee') return true;
    return Math.ceil(mois / 3) === Number(p.slice(1));
  }

  function filtrerVentes(ventes, periode) {
    return ventes.filter(function (v) { return dansPeriode(v.mois, periode); });
  }

  // Charges : tableau de 12 montants (janvier à décembre).
  function totaux(ventes, charges, periode) {
    var v = filtrerVentes(ventes, periode);
    var ca = v.reduce(function (s, x) { return s + x.montant; }, 0);
    var depenses = charges.reduce(function (s, c, i) {
      return dansPeriode(i + 1, periode) ? s + c : s;
    }, 0);
    var nb = v.length;
    return {
      ca: ca,
      charges: depenses,
      resultat: ca - depenses,
      marge: ca > 0 ? (ca - depenses) / ca : null,
      nbVentes: nb,
      panierMoyen: nb > 0 ? ca / nb : 0
    };
  }

  // Chiffre d'affaires de chaque mois : tableau de 12 montants.
  function caParMois(ventes) {
    var total = [];
    for (var i = 0; i < 12; i++) total.push(0);
    ventes.forEach(function (v) {
      if (v.mois >= 1 && v.mois <= 12) total[v.mois - 1] += v.montant;
    });
    return total;
  }

  // Par catégorie, du plus gros au plus petit. part = fraction du CA total (0 à 1).
  function repartitionCategories(ventes) {
    var par = {};
    ventes.forEach(function (v) {
      par[v.categorie] = (par[v.categorie] || 0) + v.montant;
    });
    var total = Object.keys(par).reduce(function (s, k) { return s + par[k]; }, 0);
    return Object.keys(par)
      .map(function (nom) {
        return { nom: nom, montant: par[nom], part: total > 0 ? par[nom] / total : 0 };
      })
      .sort(function (a, b) { return b.montant - a.montant; });
  }

  // Meilleurs clients par chiffre d'affaires.
  function meilleursClients(ventes, n) {
    var par = {};
    var total = 0;
    ventes.forEach(function (v) {
      if (!par[v.client]) par[v.client] = { nom: v.client, nb: 0, montant: 0 };
      par[v.client].nb++;
      par[v.client].montant += v.montant;
      total += v.montant;
    });
    return Object.keys(par)
      .map(function (k) {
        var c = par[k];
        return { nom: c.nom, nb: c.nb, montant: c.montant, part: total > 0 ? c.montant / total : 0 };
      })
      .sort(function (a, b) { return b.montant - a.montant; })
      .slice(0, Math.max(0, n));
  }

  function echapperCsv(valeur) {
    var s = String(valeur);
    return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  // Export compatible Excel en français : séparateur « ; ».
  function versCsv(ventes) {
    var lignes = ['Date;Client;Catégorie;Montant (€)'];
    ventes.forEach(function (v) {
      lignes.push([v.date, v.client, v.categorie, v.montant].map(echapperCsv).join(';'));
    });
    return lignes.join('\n');
  }

  var formatEuro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  var formatPct = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 });

  function formatEuros(n) {
    return formatEuro.format(n);
  }

  function formatPourcent(fraction) {
    return fraction === null ? '—' : formatPct.format(fraction);
  }

  var API = {
    PERIODES: PERIODES,
    MOIS_COURTS: MOIS_COURTS,
    periodeValide: periodeValide,
    dansPeriode: dansPeriode,
    filtrerVentes: filtrerVentes,
    totaux: totaux,
    caParMois: caParMois,
    repartitionCategories: repartitionCategories,
    meilleursClients: meilleursClients,
    versCsv: versCsv,
    formatEuros: formatEuros,
    formatPourcent: formatPourcent
  };

  racine.Tableau = API;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
