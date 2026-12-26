// ---------------------------------------------------------------------
// AMBIANCE de la scène, « Plein jour », choisie par Sean le 26/12/2026 : une carte sur papier chaud, une ville au soleil.
// Dans la diapositive finie, la carte et l'axonométrie reprennent les couleurs exactes des outils.
// ---------------------------------------------------------------------
const AMBIANCE = {
  // fond de carte
  plan: { sol: '#FBF9F5', bati: '#E2DBD1', trait: '#BDB2A4', veg: '#D5E8C4', eau: '#BCDDF0', equip: '#EADFCB', route: '#FFFFFF' },
  // ville : soleil, ciel, matières. ctx et ctxT : murs et toits du quartier, un ton sous le blanc du projet
  style: { soleil: 0.80, ciel: 0.42, rebond: 0.24, plat: 0.02, expo: 1.02, teinteS: [1.14, 1.02, 0.84], teinteC: [0.88, 0.95, 1.12], L: [-0.72, -0.36, 0.60], ctx: '#efe7db', ctxT: '#f1eadf', feuille: '#6fa44e', pelouse: '#86bf5f', eau: '#4fb0de', site: '#efe4d3', ilot: '#f6ecdc' },
  // photo aérienne au sol (js/sol.js) et feuillage : couleur moyenne, part de la vraie couleur de chaque arbre
  photo: { saturation: 0.95, blanc: 0.10 }, feuillage: [[0.42, 0.60, 0.27], 0.5],
  // le quartier autour des maquettes : une maquette de papier. aplati : part de la hauteur retirée. traits : part des traits retirée
  maquette: { papier: '#f6eee2', aplati: 0.90, traits: 0.60, lumiere: { ciel: 0.62, teinteC: [0.92, 0.95, 1.08] } },
  // noms de rues de l'arrivée : vrais noms, vraies places (BD TOPO) [nom, x, y, angle]
  rues: [['Rue Désiré Préaux', -298.5, 125, 87], ['Rue Edouard Vaillant', -219, -78, 77], ['Rue Girard', -165, 63, -2], ['Rue Beaumarchais', -325, -62, 72], ['Rue Marcellin Berthelot', 190, -66, -29], ['Rue du Capitaine Dreyfus', 160, 186, 30], ['Rue de Vincennes', 100, -66, 62], ['Avenue du Président Wilson', 270.5, -102, 80]],
};
