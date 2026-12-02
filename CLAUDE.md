# Nova : consignes pour les agents

Nova est une IA de discussion en français, en un seul fichier `index.html`, qui tourne dans le navigateur avec WebLLM (WebGPU) et les modèles Qwen 3.5. Pas de serveur, pas de compilation.

## Règles
- Tout le code reste dans `index.html` (HTML, CSS, JS module). Pas de dépendance nouvelle sans vraie raison.
- Les textes visibles sont en français, simples, pour un public non technique.
- Toute valeur venant de l'extérieur (Wikipédia, modèle) passe par `esc()` ou `textContent` avant d'entrer dans le HTML.
- Ne pas casser : plan B des serveurs du moteur, plan B des modèles, rapport de diagnostic, sauvegarde de la discussion, mode Agent, mise à jour automatique.
- Versions de bibliothèques épinglées (ex. `web-llm@0.2.88`), jamais « latest ».

## Avant chaque publication
1. `tests/run.sh` doit afficher « TOUS LES TESTS PASSENT ». Ajouter un test pour chaque nouvelle fonction.
2. Augmenter `VERSION` dans `index.html` et mettre le même numéro dans `version.json`, avec une note courte en français.
3. Un commit clair en français, puis push sur `main` (GitHub Pages publie automatiquement).
