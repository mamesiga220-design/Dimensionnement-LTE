# Outil de dimensionnement LTE

Application web qui estime le nombre de sites LTE (eNodeB) nécessaires dans une zone, selon la couverture et la capacité.

Projet d’ingénierie des réseaux (projet 6), Master 2 Systèmes, Réseaux et Télécommunications, ESP Dakar.
Auteure : Mame Siga Diouf. Enseignant : Dr Fall.

## Fonctionnalités
- Dessin de la zone d’étude sur une carte satellite
- Types de zone : dense urbain, urbain, suburbain, rural
- Bilan de liaison montant et descendant, avec schéma
- Rayon de cellule, sites pour la couverture et pour la capacité
- Réutilisation des fréquences (facteur 1 ou 3) et PCI
- Graphiques, qualité de service et coûts
- Enregistrement du projet et rapport PDF

## Utilisation
1. Ouvrir l’application dans un navigateur (connexion internet nécessaire).
2. Créer un projet LTE.
3. Régler les valeurs avec le bouton « Propriétés… ».
4. Dessiner la zone avec l’outil rectangle ou polygone.
5. Lire les résultats sous la carte, puis générer le rapport avec l’icône imprimante.

## Technologies
HTML, CSS, JavaScript, Leaflet, Leaflet.draw, Chart.js, imagerie Esri.

## Limites
- Modèle COST 231-Hata simplifié (1500 à 2000 MHz), approximatif pour les rayons de moins de 1 km.
- Valeurs radio, abonnés et coûts : hypothèses de travail.
- Emplacements des sites indicatifs.
- Le dessin de la zone n’est pas enregistré avec le projet.
