#!/usr/bin/env bash
# Tests automatiques de Nova (navigateur sans écran + carte graphique simulée).
# Le vrai modèle n'est pas téléchargé : un faux moteur simule ses réponses.
set -u
cd "$(dirname "$0")"
VER=$(grep -o "web-llm@[0-9.]*" ../index.html | head -1 | cut -d@ -f2)
if [ ! -f .webllm/package/lib/index.js ]; then
  mkdir -p .webllm && (cd .webllm && npm pack "@mlc-ai/web-llm@$VER" -q >/dev/null 2>&1 && tar xzf ./*.tgz) || { echo "ÉCHEC : téléchargement de web-llm $VER"; exit 1; }
fi
fail=0
check(){ # check <fichier> <texte attendu>...
  local out; out=$(node "$1" 2>&1); shift
  for want in "$@"; do
    if grep -qF -- "$want" <<<"$out"; then echo "  OK   $want"; else echo "  ÉCHEC $want"; fail=1; fi
  done
  if grep -q "pageerrors \[\]" <<<"$out"; then echo "  OK   aucune erreur JS"; else echo "  ÉCHEC erreurs JS :"; echo "$out" | tail -20; fail=1; fi
}
echo "1. Démarrage (moteur réel, Hugging Face bloqué)"; check e2e.test.js "✔ Moteur chargé" "✔ Stockage du modèle" "Hugging Face"
echo "2. Discussion (faux modèle)"; check fake.test.js "trop lourd pour ton appareil" "Calcul exact" "Sources : [1] Marie Curie" "Mémorisé" "auto-restart after reload, restored bubbles: 4" "identity: Fabien OK"
echo "3. Mode Agent (faux modèle)"; check agent.test.js "Chercheuse" "Je calcule : 1934-1867 · 67" "GEN+notes" "Rédactrice" "Lectrice · Je lis : Marie Curie | mort · Marie Curie : Elle reçoit deux prix Nobel" "meurt le 4 juillet 1934" "Programmeuse" "diff Résultat : 67" "plus de 3 secondes" "Résultat : undefined" "Erreur trouvée" "corrigée" "morte à 67 ans" "Vérifiée et corrigée"
echo "4. Connaissances (faux modèle)"; check kb.test.js "form: Appris : « Mon chat »" "file: Appris : equipe.txt" "q1 Pixel in prompt: true" "tag: Connaissances : Mon chat" "q2 mercredi in prompt: true" "q3 tag Appris: true" "q4 vert in prompt: true" "q5 unrelated, no kb: true" "q6 builtin guide: true" "agent bibliothecaire: true" "persist count: Connaissances (3)" "after delete: Connaissances (2)"
echo "5. Cerveau (faux modèle)"; check brain.test.js "auto pill: Retenu tout seul : Fabien a 14 ans ; Fabien joue au basket" 'mem: ["Fabien a 14 ans","Fabien joue au basket"]' "no learn on question: 1" "uses memory: true" "episode: Fabien et Nova ont parlé de basket" "uses episode: true | tag: true" "legend: Langage,Mémoire" "counts: 2 faits · 1 souvenir" "after mem delete: 1" "after ep delete: 0" "autolearn off: false"
echo "6. Recherche web (faux modèle, pages simulées)"; check web.test.js "web in prompt: true | injection fenced: true" "tags: Page lue,Web" "links: https://www.apple.com/fr/iphone/ https://www.lesnumeriques.com/test-iphone-18" "no js link: true | no ad: true" "snippet lesnum: true" "fallback bing: ddg>bing" "decoded: true" "down still answers: true | no web tag: true" "agent web: true"
echo "7. Budget (faux modèle)"; check budget.test.js "title: Mon budget" "reste: 1 097,00 €" "grid: 1 369,50 € | 143,00 € | 1 512,50 € | 415,50 €" "dispo12: 13 164 €" "advice: Mon conseil : vise 150 €" "sim950: 950 € | 11 400 € | Reste mensuel pour tes autres dépenses : 147 €" "sim6mois: 5 700 €" "neg reste: -172,50 € | class: bd-big neg | attention: true" "xss img count: 0 | shown as text: true" "after delete charges: 3" "saved salaire: 1369.5" "reopened salaire: 1369,5"
[ $fail = 0 ] && echo "TOUS LES TESTS PASSENT" || { echo "DES TESTS ÉCHOUENT"; exit 1; }
