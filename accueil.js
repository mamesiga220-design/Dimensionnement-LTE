// Écran d'accueil affiché tant qu'aucun projet n'est ouvert
const style = document.createElement("style");
style.textContent = `
  main { position:relative; }
  #accueil { position:absolute; inset:0; z-index:1500; background:white; display:flex;
             flex-direction:column; align-items:center; justify-content:center; gap:10px; }
  #accueil button { width:220px; padding:10px; border:1px solid #0a4fa8; border-radius:6px; }
  body:not(.vide) #accueil { display:none; }
  body.vide .vue, body.vide #onglets { visibility:hidden; }
  body.vide #ruban button:not([data-action=nouveau]):not([data-action=ouvrir]),
  body.vide #ville { opacity:.35; pointer-events:none; }`;
document.head.append(style);

const accueil = document.createElement("div");
accueil.id = "accueil";
accueil.innerHTML = "<p>Aucun projet ouvert.</p><button>Nouveau projet LTE</button><button>Ouvrir un projet…</button>";
document.querySelector("main").append(accueil);
document.body.classList.add("vide");

const defauts = { surface: 100, abonnes: 50000, frequence: 1800, bande: 10,
  type: "urbain", puissance: 23, hauteur: 30, penetration: 15, masquage: 8, interference: 2, debit: 40, reutilisation: 1, capex: 60, opex: 8, station: 46 };

actions.nouveau = () => {
  if (!document.body.classList.contains("vide") && !confirm("Remplacer le projet en cours ?")) return;
  ids.forEach(id => champ(id).value = defauts[id]);
  zones.clearLayers(); sites.clearLayers(); effacer();
  document.body.classList.remove("vide");
  afficher("Nouveau projet LTE créé. Dessinez une zone.");
};

// Sans projet, seules les actions Nouveau, Ouvrir et Aide sont permises
Object.keys(actions).filter(nom => !["nouveau", "ouvrir", "aide"].includes(nom)).forEach(nom => {
  const action = actions[nom];
  actions[nom] = () => document.body.classList.contains("vide")
    ? afficher("Créez ou ouvrez d'abord un projet.") : action();
});

const [boutonNouveau, boutonOuvrir] = accueil.querySelectorAll("button");
boutonNouveau.onclick = () => actions.nouveau();
boutonOuvrir.onclick = () => actions.ouvrir();
champ("fichier").addEventListener("change", e => {
  if (e.target.files.length) document.body.classList.remove("vide");
});
