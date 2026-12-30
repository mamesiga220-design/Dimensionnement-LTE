// Onglets du panneau de gauche
function ouvrirVue(nom) {
  document.querySelectorAll(".vue").forEach(v => v.hidden = v.id !== nom);
  document.querySelectorAll("[data-vue]").forEach(b => b.classList.toggle("actif", b.dataset.vue === nom));
}
document.querySelectorAll("[data-vue]").forEach(b => b.onclick = () => ouvrirVue(b.dataset.vue));

// Cases à cocher : afficher ou masquer les couches
const couches = { zones, sites };
document.querySelectorAll("[data-couche]").forEach(c => c.onchange = () =>
  c.checked ? carte.addLayer(couches[c.dataset.couche]) : carte.removeLayer(couches[c.dataset.couche]));

// Boutons de dessin de la barre d'outils
actions.rectangle = () => new L.Draw.Rectangle(carte, { showArea: false }).enable();
actions.polygone = () => new L.Draw.Polygon(carte).enable();
actions.radio = () => { ouvrirVue("parametres"); document.getElementById("frequence").focus(); };

// Échelle et coordonnées
L.control.scale({ imperial: false }).addTo(carte);
carte.on("mousemove", e => document.getElementById("position").textContent =
  "Lat " + e.latlng.lat.toFixed(5) + "  Lon " + e.latlng.lng.toFixed(5));
