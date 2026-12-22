/* ============ Réglages de la vente ============
   C'est le seul fichier à modifier pour ouvrir la vente. Le guide est dans VENDRE.md.
   Tant qu'une ligne marquée (*) est vide, le bouton d'achat reste fermé. */
window.NE={
  prix:39,                 // prix de la licence, en euros
  lienPaiement:'',         // (*) lien de paiement, de Gumroad, Lemon Squeezy, Stripe…
  clePublique:'',          // (*) clé publique donnée par la page licences.html
  delaiEnvoi:'48 heures',  // délai maximum pour envoyer la licence au client
  vendeur:{
    nom:'',                // (*) nom de l'entreprise ou du vendeur
    adresse:'',            // (*) adresse
    siret:'',              // (*) numéro SIRET
    email:'',              // (*) e-mail de contact
    mediateur:''           // (*) médiateur de la consommation : nom et site
  },
  hebergeur:''             // (*) hébergeur du site : nom et adresse (voir VENDRE.md)
};
/* La vente est ouverte seulement si tout est rempli */
window.NE.ouvert=()=>{const c=window.NE,v=c.vendeur;return /^https:\/\//.test(c.lienPaiement)&&!!c.clePublique&&!!c.hebergeur.trim()&&['nom','adresse','siret','email','mediateur'].every(k=>v[k].trim())};
