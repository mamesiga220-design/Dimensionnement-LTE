// Fenêtre « Propriétés de la zone » : les champs du panneau y sont déplacés
const css = document.createElement("style");
css.textContent = `
  dialog { width:min(560px,92vw); padding:0; border:1px solid #b7c6da; border-radius:8px; box-shadow:0 12px 40px #0005; }
  dialog::backdrop { background:#0a1e3c88; }
  dialog h3 { margin:0; padding:12px 16px; background:#0a4fa8; color:white; font-size:15px; }
  dialog .page { padding:14px 16px; height:330px; overflow:auto; }
  dialog label { display:grid; grid-template-columns:1fr 1fr; gap:12px; align-items:center; margin-bottom:10px; }
  dialog input, dialog select, dialog textarea { font:inherit; padding:6px; width:100%; box-sizing:border-box; }
  dialog footer { justify-content:flex-end; gap:8px; }
  dialog footer button { border-color:#0a4fa8; border-radius:5px; padding:6px 18px; }`;
document.head.append(css);

const fenetre = document.createElement("dialog");
fenetre.innerHTML = `<h3>Propriétés de la zone</h3>
  <nav><button data-page="0">Général</button><button data-page="1">Paramètres radio</button><button data-page="2">Coûts</button></nav>
  <div class="page"><label>Nom<input id="nom" value="Mon projet"></label></div>
  <div class="page"></div><div class="page"></div>
  <footer><button id="annuler">Annuler</button><button id="valider">OK</button></footer>`;
document.body.append(fenetre);

const pages = fenetre.querySelectorAll(".page");
[["type", "surface", "abonnes", "penetration"],
 ["frequence", "bande", "puissance", "station", "hauteur", "masquage", "interference", "debit", "reutilisation"],
 ["capex", "opex"]].forEach((groupe, i) => groupe.forEach(id => pages[i].append(champ(id).closest("label"))));
pages[0].insertAdjacentHTML("beforeend", '<label>Notes<textarea id="notes" rows="3"></textarea></label>');
ids.push("nom", "notes");
Object.assign(defauts, { nom: "Mon projet", notes: "" });

function voirPage(n) {
  pages.forEach((p, i) => p.hidden = i !== n);
  fenetre.querySelectorAll("[data-page]").forEach((b, i) => b.classList.toggle("actif", i === n));
}
fenetre.querySelectorAll("[data-page]").forEach(b => b.onclick = () => voirPage(Number(b.dataset.page)));

let avant = [];
actions.radio = () => {
  if (document.body.classList.contains("vide")) return afficher("Créez ou ouvrez d'abord un projet.");
  avant = ids.map(id => champ(id).value);
  voirPage(0);
  fenetre.showModal();
};
function annuler() {
  const change = ids.some((id, i) => champ(id).value !== avant[i]);
  ids.forEach((id, i) => champ(id).value = avant[i]);
  fenetre.close();
  if (change) calculer();
}
champ("annuler").onclick = annuler;
fenetre.addEventListener("cancel", e => { e.preventDefault(); annuler(); });
champ("valider").onclick = () => {
  fenetre.close();
  document.querySelector(".document").textContent = "Carte : " + champ("nom").value;
  calculer();
};

// Ouverture depuis la barre d'outils ou le panneau Réseau
function bouton(texte, parent) {
  const b = document.createElement("button");
  b.textContent = texte;
  b.dataset.action = "radio";
  b.onclick = () => actions.radio();
  parent.append(b);
}
bouton("Propriétés…", champ("ruban"));
bouton("Propriétés de la zone…", champ("reseau"));
document.querySelector('[data-vue="parametres"]').remove();
champ("parametres").remove();
