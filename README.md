# Nova

Nova est une IA de discussion en français qui tourne **entièrement dans le navigateur**, sur la carte graphique de l'utilisateur (WebGPU), avec le modèle open source Qwen 3.5 via [WebLLM](https://github.com/mlc-ai/web-llm). Aucun serveur, aucun compte.

## Utiliser
Ouvrir `index.html` (ou l'adresse GitHub Pages du dépôt) dans Chrome ou Edge récent sur ordinateur.

## Fonctions
- 4 tailles de modèle, choix conseillé selon la carte graphique, plan B automatique vers un modèle plus petit
- Mode Agent : planificatrice, chercheuse (Wikipédia), calculatrice, mémoire, horloge, rédactrice, correctrice
- Mode Expert : réflexion puis relecture critique
- Recherche sur le web (DuckDuckGo, sinon Bing, via r.jina.ai) et Wikipédia avec sources, lecture de pages web,
- Base de connaissances, apprentissage automatique, souvenirs des discussions, page Cerveau,
- calcul exact, mémoire longue (« retiens que… »)
- Dictée et lecture à voix haute
- Rapport de diagnostic si le démarrage échoue
- Mise à jour automatique via `version.json`

## Publier une nouvelle version
1. Modifier `index.html` et augmenter `VERSION` dans le script.
2. Mettre le même numéro dans `version.json`, avec une courte note.
3. Pousser sur `main` : GitHub Pages publie, et les pages ouvertes proposent la mise à jour.

## Nova Entrepreneur
Le dossier `entrepreneur/` contient une application séparée, à vendre : calcul de prix, devis, factures, textes, plan d'affaires et assistant.
- `index.html` : site de vente
- `app.html` : application
- `licences.html` : page du vendeur pour créer les licences
- `config.js` : prix, lien de paiement et mentions légales
- `VENDRE.md` : guide pour ouvrir la vente
