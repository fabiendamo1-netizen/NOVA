# Vendre Nova Entrepreneur

L'application est prête. Le bouton d'achat reste fermé tant que `config.js` n'est pas rempli.

## 1. Avant de vendre
- **Avoir une entreprise déclarée.** La micro-entreprise suffit pour commencer. L'inscription est gratuite sur le site officiel formalites.entreprises.gouv.fr. Si vous êtes mineur, parlez-en d'abord à un parent : la plupart des services de paiement demandent un adulte.
- **Choisir un médiateur de la consommation.** C'est obligatoire pour vendre à des particuliers.
- **Faire relire** les conditions de vente du site par un professionnel, si possible.

## 2. Mettre le site en ligne
N'utilisez pas GitHub Pages pour ce site : ses conditions interdisent les sites dont le but principal est de vendre.

Cloudflare Pages a une offre gratuite :
1. Créez un compte sur cloudflare.com.
2. Créez un projet Pages et choisissez l'envoi direct de fichiers.
3. Envoyez le dossier `entrepreneur`.

Vérifiez leurs conditions et leur adresse d'hébergeur au moment de l'inscription.

## 3. Créer votre clé de licence
1. Ouvrez `licences.html` et cliquez sur « Créer ma clé secrète ».
2. Gardez deux copies du fichier téléchargé. **Ne le mettez jamais sur GitHub ni sur le site.**
3. Copiez la clé publique dans `config.js`, à la ligne `clePublique`.

## 4. Recevoir les paiements
| Service | Ce qu'il fait | Coût à vérifier sur son site |
|---|---|---|
| **Gumroad** (conseillé pour commencer) | Page de paiement et gestion de la TVA des clients | Environ 10 % + 0,50 $ par vente |
| **Stripe** (lien de paiement) | Paiement seulement, la TVA reste à votre charge | Frais par carte plus faibles |

Lemon Squeezy, souvent conseillé, ferme le 31 mars 2027 et n'accepte plus de nouveaux vendeurs.

Créez un produit « Nova Entrepreneur Pro », puis copiez son lien dans `config.js`, à la ligne `lienPaiement`.

## 5. Ouvrir la vente
Remplissez les autres lignes de `config.js` (nom, adresse, SIRET, e-mail, médiateur, hébergeur), puis renvoyez le dossier. Le bouton « Acheter » apparaît.

## 6. À chaque vente
1. Le service de paiement vous envoie l'e-mail du client.
2. Ouvrez `licences.html`, choisissez votre clé secrète, tapez cet e-mail, cliquez sur « Créer la licence ».
3. Envoyez la licence au client, avec cette phrase : « Collez-la dans Réglages, puis cliquez sur Activer. »

## 7. Trouver les premiers clients
1. Montrez la version gratuite à cinq entrepreneurs que vous connaissez et notez ce qui les bloque.
2. Présentez-la dans des groupes Facebook ou LinkedIn de micro-entrepreneurs, si leur règlement l'accepte.
3. Contactez des structures d'aide à la création d'entreprise (CCI, chambre des métiers, BGE, incubateurs).
4. Publiez une vidéo courte : « Je calcule mon tarif et j'envoie un devis en deux minutes ».

## À savoir
- **Rien ne garantit des ventes.** Des outils de facturation gratuits existent déjà. Vos arguments : le calcul de prix, pas d'abonnement, pas de compte, données gardées chez le client.
- **1er septembre 2027 :** les petites entreprises devront passer par une plateforme agréée pour leurs factures entre professionnels. Un PDF ne suffira plus pour celles-là. Le site le dit clairement : gardez cette information.
- **Chaque 1er janvier :** vérifiez les taux de cotisations dans `app.html` (ligne `const TAUX`) et sur le site (`.212` et « 21,2 % » dans `index.html`).
- **Copie :** tant que le code est public sur GitHub, une personne qui sait programmer peut contourner la licence.
