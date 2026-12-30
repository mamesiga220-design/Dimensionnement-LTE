// Carte du Sénégal au démarrage
const carte = L.map("carte").setView([14.5, -14.5], 7);
const esri = "https://server.arcgisonline.com/ArcGIS/rest/services/";

const satellite = L.tileLayer(esri + "World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { attribution: "Imagery © Esri", maxZoom: 19 }).addTo(carte);
const plan = L.tileLayer(esri + "World_Street_Map/MapServer/tile/{z}/{y}/{x}",
  { attribution: "© Esri", maxZoom: 19 });
L.control.layers({ "Satellite": satellite, "Plan": plan }).addTo(carte);

// Outils de dessin : rectangle et polygone
const zones = L.featureGroup().addTo(carte);
carte.addControl(new L.Control.Draw({
  draw: { rectangle: { showArea: false }, polygon: true,
          polyline: false, circle: false, marker: false, circlemarker: false }
}));

// Quand une zone est dessinée, on calcule sa surface
carte.on(L.Draw.Event.CREATED, e => {
  zones.clearLayers();
  zones.addLayer(e.layer);
  e.layer.setStyle({ color: "#ff7a00", fillOpacity: 0.1 });

  const surface = L.GeometryUtil.geodesicArea(e.layer.getLatLngs()[0]) / 1e6;
  document.getElementById("surface").value = surface.toFixed(2);
  document.getElementById("etat").textContent =
    "Zone dessinée : " + surface.toFixed(2) + " km²";
});
