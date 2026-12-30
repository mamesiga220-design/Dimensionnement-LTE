// Rapport prêt à enregistrer en PDF depuis la fenêtre d'impression
actions.rapport = () => {
  if (!tableaux) return afficher("Lancez un calcul avant de générer le rapport.");
  const table = lignes => "<table>" + lignes.map(([l, v]) => `<tr><td>${l}</td><td>${v}</td></tr>`).join("") + "</table>";
  const parametres = ids.map(id => {
    const c = champ(id);
    return [c.closest("label").firstChild.textContent, c.tagName === "SELECT" ? c.selectedOptions[0].text : c.value];
  });
  const parties = [["Paramètres", parametres], ["Résultats", tableaux.synthese], ["Graphique", tableaux.graphiques],
    ["Bilan de liaison", tableaux.bilan], ["Schéma de liaison", tableaux.schema], ["Couverture", tableaux.couverture],
    ["Capacité", tableaux.capacite], ["Répartition des fréquences", tableaux.frequences], ["Qualité de service", tableaux.qos], ["Coûts (hypothèses)", tableaux.couts]];
  const page = window.open("");
  if (!page) return afficher("Autorisez les fenêtres surgissantes pour ce fichier.");
  page.document.write(`<meta charset="utf-8"><title>Rapport LTE</title>
    <style>body{font:13px sans-serif;margin:30px;print-color-adjust:exact;-webkit-print-color-adjust:exact}
    h1,h2{color:#0a4fa8}table{width:100%;border-collapse:collapse}td{border:1px solid #ccc;padding:4px 8px}tr,h2{break-inside:avoid;break-after:auto}h2{break-after:avoid}</style>
    <h1>Rapport de dimensionnement LTE</h1>
    <p>Mame Siga Diouf, Master 2 SRT, ESP Dakar. Le ${new Date().toLocaleDateString("fr-FR")}.</p>
    ${parties.map(([t, l]) => `<h2>${t}</h2>${table(l)}`).join("")}
    <p>Limites : modèle COST 231-Hata simplifié, hypothèses à valider, emplacements indicatifs.</p>`);
  page.document.close();
  // Attendre que les images des graphiques soient prêtes avant d'imprimer
  Promise.all([...page.document.images].map(i => i.decode().catch(() => {}))).then(() => {
    page.focus();
    page.print();
    afficher("Rapport généré.");
  });
};
