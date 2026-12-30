const sites = L.layerGroup().addTo(carte);
const champ = id => document.getElementById(id);
const valeur = id => Number(champ(id).value);

function calculer() {
  const S = valeur("surface"), N = valeur("abonnes"), f = valeur("frequence"), B = valeur("bande");
  if (!(S > 0 && N > 0 && B > 0)) return afficher("Saisissez des valeurs positives.");
  if (!(f >= 1500 && f <= 2000)) return afficher("COST 231-Hata : fréquence entre 1500 et 2000 MHz.");

  // Bilan de liaison montant (hypothèses de notre exemple)
  const sensibilite = -174 + 10 * Math.log10(360000) + 2 - 4;
  const type = champ("type").value, hb = valeur("hauteur"), debit = valeur("debit") / 1000;
  const marges = valeur("interference") + valeur("masquage") + valeur("penetration");
  if (!(hb >= 30 && hb <= 200)) return afficher("Hauteur d'antenne : entre 30 et 200 m.");
  if (!(debit > 0)) return afficher("Saisissez un débit positif.");
  const maplMontant = valeur("puissance") - sensibilite + 18 - 2 - marges;
  // Descendant : bruit du mobile 7 dB, interférence majorée de 2 dB (hypothèses)
  const sensibiliteMobile = -174 + 10 * Math.log10(B * 900000) + 7 - 4;
  const maplDescendant = valeur("station") + 18 - 2 - sensibiliteMobile - (marges + 2);
  const mapl = Math.min(maplMontant, maplDescendant);

  // Rayon de cellule (mobile à 1,5 m)
  const lf = Math.log10(f), lh = Math.log10(hb);
  const a = (1.1 * lf - 0.7) * 1.5 - (1.56 * lf - 0.8);
  // Correction selon le type de zone (suburbain et rural : corrections de Hata, approximation)
  const correction = { dense: 3, urbain: 0,
    suburbain: -2 * Math.log10(f / 28) ** 2 - 5.4,
    rural: -4.78 * lf ** 2 + 18.33 * lf - 40.94 }[type];
  const L0 = 46.3 + 33.9 * lf - 13.82 * lh - a + correction;
  const R = Math.pow(10, (mapl - L0) / (44.9 - 6.55 * lh));

  // Couverture et capacité (40 kbit/s par abonné, 1,5 bit/s/Hz, charge 70 %)
  const K = valeur("reutilisation"), blocs = { 1.4: 6, 3: 15, 5: 25, 10: 50, 15: 75, 20: 100 }[B];
  if (!blocs) return afficher("Bande LTE : 1,4, 3, 5, 10, 15 ou 20 MHz.");
  // Hypothèse : moins d'interférences avec le facteur 3, donc meilleure efficacité
  const efficacite = K === 3 ? 2.2 : 1.5, utile = 3 * (B / K) * efficacite * 0.7;
  const couverture = Math.ceil(S / (1.95 * R * R));
  const capacite = Math.ceil((N * debit) / utile);
  const total = Math.max(couverture, capacite);

  tableaux = {
    synthese: [["Surface", S + " km²"], ["Sites couverture", couverture], ["Sites capacité", capacite],
               ["Sites à déployer", total], ["Limité par", couverture >= capacite ? "couverture" : "capacité"]],
    bilan: [["Poste", "Montant</b></td><td><b>Descendant"],
      ...[["Puissance émise (dBm)", valeur("puissance"), valeur("station")], ["Gain d’antenne d’émission (dBi)", 0, 18],
        ["Pertes à l’émission (dB)", 0, 2], ["Bande allouée (MHz)", 0.36, B * 0.9], ["Facteur de bruit (dB)", 2, 7],
        ["SINR requis (dB)", -4, -4], ["Sensibilité (dBm)", sensibilite.toFixed(1), sensibiliteMobile.toFixed(1)],
        ["Gain d’antenne de réception (dBi)", 18, 0], ["Pertes à la réception (dB)", 2, 0],
        ["Marge d’interférence (dB)", valeur("interference"), valeur("interference") + 2],
        ["Marge de masquage (dB)", valeur("masquage"), valeur("masquage")],
        ["Pénétration bâtiment (dB)", valeur("penetration"), valeur("penetration")],
        ["MAPL (dB)", maplMontant.toFixed(1), maplDescendant.toFixed(1)]].map(([p, m, d]) => [p, `${m}</b></td><td><b>${d}`]),
      ["MAPL retenu", mapl.toFixed(1) + " dB</b></td><td><b>limité par la liaison " + (maplMontant <= maplDescendant ? "montante" : "descendante")]],
    couverture: [["Rayon de cellule", R.toFixed(2) + " km"], ["Surface par site", (1.95 * R * R).toFixed(2) + " km²"],
                 ["Sites", couverture]],
    capacite: [["Trafic total", (N * debit).toFixed(0) + " Mbit/s"], ["Capacité utile par site", utile.toFixed(1) + " Mbit/s"],
               ["Sites", capacite]]
  };
  // Sous-bande et identifiant de cellule (PCI) de chaque secteur
  tableaux.frequences = [["Bande par secteur", (B / K).toFixed(2) + " MHz, environ " + Math.floor(blocs / K) + " blocs de ressources"],
    ["Efficacité spectrale supposée", efficacite + " bit/s/Hz"]];
  for (let s = 0; s < Math.min(total, 168); s++)
    tableaux.frequences.push(["Site " + (s + 1),
      [0, 1, 2].map(i => `S${i + 1} : ${K === 3 ? "sous-bande " + "ABC"[i] : "bande entière"}, PCI ${3 * s + i}`).join(" | ")]);
  // Projection sur 5 ans : trafic en hausse de 20 % par an (hypothèse)
  const projection = [0, 1, 2, 3, 4, 5].map(an => Math.max(couverture, Math.ceil(N * debit * 1.2 ** an / utile)));
  tableaux.graphiques = [[
    graphique("bar", "Nombre de sites", ["Couverture", "Capacité", "À déployer"], [couverture, capacite, total],
              ["#3b82f6", "#f59e0b", "#0f7a4a"]),
    graphique("line", "Sites nécessaires (+20 % de trafic par an)", ["Aujourd’hui", "An 1", "An 2", "An 3", "An 4", "An 5"],
              projection, "#0a4fa8")]];
  // Coûts en millions de FCFA (valeurs d'essai modifiables)
  const capex = valeur("capex"), opex = valeur("opex");
  const fcfa = m => Math.round(m).toLocaleString("fr-FR") + " millions FCFA";
  const investissement = projection[5] * capex;
  const exploitation = projection.slice(1).reduce((somme, n) => somme + n * opex, 0);
  tableaux.couts = [["Investissement initial (CAPEX)", fcfa(total * capex)],
    ["Exploitation la première année (OPEX)", fcfa(total * opex)],
    ["Investissement cumulé sur 5 ans (" + projection[5] + " sites)", fcfa(investissement)],
    ["Exploitation cumulée, ans 1 à 5", fcfa(exploitation)],
    ["Coût total sur 5 ans", fcfa(investissement + exploitation)]];
  // Qualité de service : charge des cellules à l'heure de pointe
  const charge = N * debit / (total * utile / 0.7) * 100;
  const etat = c => c <= 50 ? "Bonne" : c <= 70 ? "Acceptable" : "Saturée";
  const plusTard = charge * 1.2 ** 5;
  tableaux.qos = [["Charge des cellules aujourd’hui", charge.toFixed(0) + " %"],
    ["Qualité aujourd’hui", etat(charge)],
    ["Charge dans 5 ans sans nouveau site", plusTard.toFixed(0) + " %"],
    ["Qualité dans 5 ans sans nouveau site", etat(plusTard)],
    ["Critère utilisé", "bonne jusqu’à 50 %, acceptable jusqu’à 70 %, saturée au-delà"]];
  const pente = 44.9 - 6.55 * lh;
  tableaux.schema = [
    [schema("Liaison montante", valeur("puissance"), 0, 0, 18, 2, mapl, pente, R, sensibilite), ""],
    [schema("Liaison descendante", valeur("station"), 2, 18, 0, 0, mapl, pente, R, sensibiliteMobile), ""]];
  montrer(onglet);
  afficher(`Calcul terminé : ${total} sites à déployer.`);
  if (R < 1) afficher("Alerte : rayon sous 1 km, hors du domaine de COST 231-Hata.");
  placer(Math.sqrt((S / total) / 1.95));
}

let tableaux = null, onglet = "synthese";

// Journal des événements, le plus récent en haut
function afficher(texte) {
  const ligne = document.createElement("li");
  ligne.textContent = new Date().toLocaleTimeString("fr-FR") + "  " + texte;
  champ("evenements").prepend(ligne);
}

function montrer(nom) {
  onglet = nom;
  document.querySelectorAll("[data-onglet]").forEach(b => b.classList.toggle("actif", b.dataset.onglet === nom));
  if (tableaux) champ("sortie").innerHTML = "<table>" +
    tableaux[nom].map(([l, v]) => `<tr><td>${l}</td><td><b>${v}</b></td></tr>`).join("") + "</table>";
}

// Emplacements indicatifs dans la zone dessinée
function placer(R) {
  sites.clearLayers();
  const zone = zones.getLayers()[0];
  if (!zone) return;
  const sommets = zone.getLatLngs()[0], b = zone.getBounds(), d = 1.5 * R;
  const pasLat = d * Math.sqrt(3) / 2 / 111.32;
  const pasLng = d / (111.32 * Math.cos(b.getCenter().lat * Math.PI / 180));
  if ((b.getNorth() - b.getSouth()) / pasLat * (b.getEast() - b.getWest()) / pasLng > 5000) return;
  let ligne = 0;
  for (let y = b.getSouth() + pasLat / 2; y < b.getNorth(); y += pasLat, ligne++)
    for (let x = b.getWest() + (ligne % 2 ? pasLng : pasLng / 2); x < b.getEast(); x += pasLng)
      if (dedans(y, x, sommets))
        L.circleMarker([y, x], { radius: 5, color: "#0a4fa8", fillColor: "white", fillOpacity: 1 }).addTo(sites);
}

function dedans(y, x, s) {
  let oui = false;
  for (let i = 0, j = s.length - 1; i < s.length; j = i++)
    if ((s[i].lat > y) !== (s[j].lat > y) &&
        x < (s[j].lng - s[i].lng) * (y - s[i].lat) / (s[j].lat - s[i].lat) + s[i].lng) oui = !oui;
  return oui;
}

const ids = ["surface", "abonnes", "frequence", "bande"];
const actions = {
  calculer,
  nouveau() {
    if (!confirm("Effacer le projet en cours ?")) return;
    ids.forEach(id => champ(id).value = "");
    zones.clearLayers(); sites.clearLayers(); effacer();
    afficher("Nouveau projet : dessinez une zone ou saisissez la surface.");
  },
  enregistrer() {
    const projet = {};
    ids.forEach(id => projet[id] = champ(id).value);
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(new Blob([JSON.stringify(projet)], { type: "application/json" }));
    lien.download = "projet_lte.json";
    lien.click();
  },
  ouvrir() { champ("fichier").click(); },
  rapport() { window.print(); },
  zone() {
    const z = zones.getLayers()[0];
    z ? carte.fitBounds(z.getBounds()) : afficher("Dessinez d'abord une zone sur la carte.");
  },
  pays() { carte.setView([14.5, -14.5], 7); },
  radio() { champ("frequence").focus(); },
  aide() { alert("1. Dessinez une zone.\n2. Vérifiez les propriétés.\n3. Cliquez sur Calculer."); }
};

document.querySelectorAll("[data-action]").forEach(bouton =>
  bouton.onclick = () => {
    document.querySelectorAll("details").forEach(d => d.open = false);
    actions[bouton.dataset.action]();
  });

champ("fichier").onchange = async e => {
  const fichier = e.target.files[0];
  if (!fichier) return;
  try {
    const projet = JSON.parse(await fichier.text());
    ids.forEach(id => champ(id).value = projet[id] ?? "");
    zones.clearLayers(); sites.clearLayers(); effacer();
    afficher("Projet ouvert. Cliquez sur Calculer.");
  } catch { afficher("Ce fichier n'est pas un projet valide."); }
  e.target.value = "";
};

function effacer() { tableaux = null; champ("sortie").textContent = "Aucun résultat : cliquez sur Calculer."; }

document.querySelectorAll("[data-onglet]").forEach(b => b.onclick = () => montrer(b.dataset.onglet));
champ("ville").onchange = e => {
  if (e.target.value) carte.setView(e.target.value.split(",").map(Number), 13);
};
// Recalcul automatique après un dessin ou une modification
carte.on(L.Draw.Event.CREATED, calculer);
ids.forEach(id => champ(id).addEventListener("change", calculer));
montrer("synthese");
afficher("Session démarrée.");

// Hypothèses ajoutées : enregistrées avec le projet et prises en compte aussitôt
champ("type").addEventListener("change", () =>
  champ("penetration").value = { dense: 20, urbain: 15, suburbain: 10, rural: 5 }[champ("type").value]);
["type", "puissance", "hauteur", "penetration", "masquage", "interference", "debit"].forEach(id => {
  ids.push(id);
  champ(id).addEventListener("change", calculer);
});

ids.push("reutilisation");
champ("reutilisation").addEventListener("change", calculer);

// Dessine un graphique et le renvoie sous forme d'image (écran et rapport)
function graphique(type, titre, etiquettes, donnees, couleur) {
  if (!window.Chart) return "Graphique indisponible sans connexion internet.";
  const toile = document.createElement("canvas");
  toile.width = 480; toile.height = 230;
  const dessin = new Chart(toile, {
    type,
    data: { labels: etiquettes, datasets: [{ data: donnees, backgroundColor: couleur, borderColor: couleur,
            borderRadius: 6, maxBarThickness: 60, tension: 0.3, pointRadius: 5 }] },
    options: { responsive: false, animation: false, devicePixelRatio: 2,
               plugins: { legend: { display: false }, title: { display: true, text: titre, font: { size: 14 } } },
               scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
  });
  const image = `<img alt="${titre} : ${donnees.join(", ")}" style="width:100%;max-width:480px" src="${toile.toDataURL()}">`;
  dessin.destroy();
  return image;
}

["capex", "opex"].forEach(id => { ids.push(id); champ(id).addEventListener("change", calculer); });

ids.push("station");
champ("station").addEventListener("change", calculer);

// Puissance du signal de l'émetteur au récepteur, en bordure de cellule
function schema(titre, P, pertesE, gainE, gainR, pertesR, affaiblissement, pente, R, sens) {
  const cable = P - pertesE, pire = cable + gainE;
  const arrivee = pire - affaiblissement, recu = arrivee + gainR - pertesR;
  const haut = pire + 8, bas = sens - 12;
  const y = p => (40 + (haut - p) / (haut - bas) * 220).toFixed(1);
  let courbe = "";
  for (let i = 1; i <= 50; i++)
    courbe += ` L${150 + i * 7.6},${y(Math.min(pire, pire - affaiblissement - pente * Math.log10(i / 50)))}`;
  const t = (x, ty, texte, c = "#14263d") => `<text x="${x}" y="${ty}" fill="${c}" font-size="12">${texte}</text>`;
  const n = v => v.toFixed(1);
  return `<svg viewBox="0 0 720 300" style="width:100%;max-width:720px" role="img" aria-label="${titre}">
    ${t(10, 18, titre + " : puissance (dBm) selon la distance", "#0a4fa8")}
    <path fill="none" stroke="#0a4fa8" stroke-width="2.5" d="M20,${y(P)} L80,${y(P)} L150,${y(cable)} L150,${y(pire)}${courbe}
      L530,${y(arrivee + gainR)} L590,${y(recu)} L640,${y(recu)}"/>
    <line x1="20" x2="640" y1="${y(sens)}" y2="${y(sens)}" stroke="#c2410c" stroke-dasharray="6 4"/>
    <line x1="625" x2="625" y1="${y(recu)}" y2="${y(sens)}" stroke="#0f7a4a" stroke-width="3"/>
    ${t(20, y(P) - 8, "Émission " + P + " dBm")}
    ${t(155, +y(pire) + 4, "PIRE " + n(pire) + " dBm")}
    ${t(300, y((pire + arrivee) / 2 + 12), "Affaiblissement " + n(affaiblissement) + " dB")}
    ${t(540, y(recu) - 8, "Reçu " + n(recu) + " dBm")}
    ${t(20, y(sens) - 6, "Sensibilité " + n(sens) + " dBm", "#c2410c")}
    ${t(510, (+y(recu) + +y(sens)) / 2, "Marge " + n(recu - sens) + " dB", "#0f7a4a")}
    ${t(150, 290, "Émetteur")}${t(495, 290, "Bord de cellule : " + R.toFixed(2) + " km")}
  </svg>`;
}
