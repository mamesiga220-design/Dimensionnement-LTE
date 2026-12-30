// Planification : sites posés à la main et couverture théorique de la zone
const poses = L.layerGroup().addTo(carte);
let liste = [], modePose = false;

const info = L.control({ position: "bottomright" });
info.onAdd = () => {
  const d = L.DomUtil.create("div");
  d.style.cssText = "background:white;padding:6px 10px;border-radius:5px;font-weight:600";
  return d;
};
info.addTo(carte);

// Disque de même surface que la cellule à trois secteurs (1,95 R²)
function rayonCouverture() {
  return tableaux ? Math.sqrt(1.95 / Math.PI) * parseFloat(tableaux.couverture[0][1]) * 1000 : 0;
}

function mettreAJour() {
  const r = rayonCouverture();
  liste.forEach(s => s.cercle.setLatLng(s.marque.getLatLng()).setRadius(r));
  if (liste.length) carte.removeLayer(sites);
  else if (document.querySelector("[data-couche=sites]").checked) carte.addLayer(sites);

  const zone = zones.getLayers()[0];
  let texte = liste.length ? "Sites posés : " + liste.length : "";
  if (liste.length && zone && r) {
    const s = zone.getLatLngs()[0], b = zone.getBounds();
    let total = 0, couverts = 0;
    for (let i = 0; i < 80; i++)
      for (let j = 0; j < 80; j++) {
        const p = L.latLng(b.getSouth() + (b.getNorth() - b.getSouth()) * (i + 0.5) / 80,
                           b.getWest() + (b.getEast() - b.getWest()) * (j + 0.5) / 80);
        if (!dedans(p.lat, p.lng, s)) continue;
        total++;
        if (liste.some(x => carte.distance(p, x.marque.getLatLng()) <= r)) couverts++;
      }
    texte += " | Zone couverte : " + (total ? 100 * couverts / total : 0).toFixed(1) + " %";
  }
  info.getContainer().textContent = texte;
  info.getContainer().hidden = !texte;
}

function poser(position) {
  const icone = L.divIcon({ className: "", iconSize: [16, 16],
    html: '<div style="width:12px;height:12px;border-radius:50%;background:#c2410c;border:2px solid white"></div>' });
  const marque = L.marker(position, { draggable: true, icon: icone, title: "Glisser pour déplacer, clic droit pour supprimer" });
  const cercle = L.circle(position, { radius: rayonCouverture(), color: "#0a4fa8", weight: 1, fillOpacity: 0.18, interactive: false });
  const site = { marque, cercle };
  marque.on("dragend", mettreAJour);
  marque.on("contextmenu", () => {
    poses.removeLayer(marque); poses.removeLayer(cercle);
    liste = liste.filter(x => x !== site);
    mettreAJour();
  });
  poses.addLayer(cercle).addLayer(marque);
  liste.push(site);
}

function vider() { poses.clearLayers(); liste = []; mettreAJour(); }

function outil(texte, action) {
  const b = document.createElement("button");
  b.textContent = texte;
  b.onclick = () => {
    if (!tableaux) return afficher("Lancez d'abord un calcul.");
    action(b);
  };
  champ("ruban").append(b);
  return b;
}
function modeSite(actif) {
  modePose = actif;
  boutonPose.textContent = actif ? "Terminer la pose" : "Poser un site";
  carte.getContainer().style.cursor = actif ? "crosshair" : "";
}
const boutonPose = outil("Poser un site", () => modeSite(!modePose));
outil("Reprendre les sites proposés", () => {
  const proposes = sites.getLayers();
  if (!proposes.length || proposes.length > 200) return afficher("Dessinez une zone de 1 à 200 sites.");
  vider();
  proposes.forEach(p => poser(p.getLatLng()));
  mettreAJour();
});
outil("Effacer les sites posés", vider);

carte.on("click", e => { if (modePose && tableaux) { poser(e.latlng); mettreAJour(); } });
carte.on("draw:drawstart", () => modeSite(false));
// Suit chaque nouveau calcul ; un projet neuf efface les sites posés
new MutationObserver(() => tableaux ? mettreAJour() : vider()).observe(champ("sortie"), { childList: true });
mettreAJour();
