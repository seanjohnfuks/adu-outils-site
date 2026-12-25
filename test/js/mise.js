// ---------------------------------------------------------------------
// MISE EN SCÈNE : l'état du quartier pour chaque outil, à chaque instant de son histoire.
// Un état est une liste de nombres. La page les suit en douceur : passer d'un outil à l'autre, revenir ou s'arrêter ne fait jamais de saut.
// ---------------------------------------------------------------------
const MISE = (() => {
  const borne = t => Math.max(0, Math.min(1, t)), doux = t => { t = borne(t); return t * t * (3 - 2 * t); }, part = (t, a, b) => borne((t - a) / (b - a));
  // x, y, az, el, l (log de la largeur en mètres) : caméra. k : diapositive (0 ouverte, 1 rangée). f, fl : position et largeur du front entre carte et volumes.
  // trace : périmètre du site visible à travers les volumes. p : travaux (0 site actuel, 1 à démolir, 2 phase 1, 3 à démolir, 4 phase 2, 5 phase 3). b : le projet se défait en cubes, rangés par couleur. d : diapositive montrée (0 Cartes, 1 Axonométries)
  const CARTE = { x: -5.486, y: 11.786, az: -0.4107, el: 90, l: Math.log(1386.5) }, AXO = { x: -3.18, y: 17.77, az: 35, el: 36, l: Math.log(169.82) }, RAD = Math.PI / 180;
  const PLAT = 900, LEVE = -1100, REPOS = { lignes: 900, equip: 1, zones: 0, rues: 0, repere: 0, plein: 0, k: 0, leg: 0, vois: 0, b: 0, voile: 0, d: 0, axe: 17, pano: 0, portee: 0, trace: 0, bas: 0 };
  // arrivée : la carte à gauche, les volumes à droite, le projet au milieu. La ville se lève depuis la droite et s'arrête au terrain
  const arrivee = t => ({ ...REPOS, x: -24, y: 50, az: -7, el: 48, l: Math.log(760), axe: 8, f: 620 - 740 * doux(part(t, 0.25, 2.3)), fl: 60, portee: 40, rues: 1, repere: 1, pano: 1, p: 5, bas: 1 });
  const ETAPES = {
    cartes: [['Terrain', 0], ['Transports', 1.2], ['Équipements', 3.2], ['Abords', 4.6], ['Diapositive', 5.9]],
    axonometries: [['Site actuel', 0], ['Phase 1', 1.7], ['Phase 2', 3.5], ['Phase 3', 5.3], ['Diapositive', 6.7]], tri: [], '': []
  };
  const DUREE = { '': 2.3, cartes: 8.2, axonometries: 9, tri: 4.6 };
  const ouvert = (c, l, k) => ({ ...c, l: l + (c.l - l) * k });
  function cartes(t) { const k = doux(part(t, 5.9, 7.2)); return { ...REPOS, ...CARTE, f: PLAT, fl: 260, p: 0, plein: doux(part(t, 0.1, 0.7)), repere: part(t, 0.35, 0.8), lignes: 60 + 940 * part(t, 1.2, 3.0) ** 1.35, equip: part(t, 3.2, 4.5), zones: doux(part(t, 4.6, 5.3)), rues: doux(part(t, 5, 5.7)), k, leg: part(t, 6.4, 7.5), vois: part(t, 7.1, 8.2), d: 0 }; }
  function axonometries(t) { const k = doux(part(t, 6.7, 8)); return { ...REPOS, ...ouvert(AXO, Math.log(232), k), lignes: 60, equip: 0, f: LEVE, fl: 260, voile: 0.45, trace: 1 - part(t, 1.8, 2.6), p: part(t, 1.2, 1.7) + part(t, 1.9, 3.1) + part(t, 3.3, 3.7) + part(t, 3.9, 5.1) + part(t, 5.3, 6.5), k, leg: part(t, 7.1, 8.2), vois: part(t, 7.9, 9), d: 1 }; }
  function tri(t) { return { ...REPOS, ...ouvert(AXO, Math.log(256), 0), y: AXO.y + 7, lignes: 60, equip: 0, f: LEVE, fl: 260, voile: 0.45, p: 5, b: part(t, 0.9, 4.4), d: 1 }; }
  const etat = (mode, t) => (({ cartes, axonometries, tri })[mode] || arrivee)(t);
  // Travaux : présence de chaque groupe et part « à démolir »
  function groupes(e) {
    const p = e.p, r1 = doux(p), s1 = 1 - doux(part(p, 1, 1.5)), n1 = part(p, 1.25, 2), r2 = doux(part(p, 2, 3)), s2 = 1 - doux(part(p, 3, 3.5)), n2 = part(p, 3.25, 4), n3 = part(p, 4, 5), v = 1 - doux(part(e.b, 0.05, 0.5));
    return { demoli1: [s1, p < 1.5 ? r1 : 1], demoli2: [s2, p < 3.5 ? r2 : 1], commerces: 1, volumes: [n1, n1, n1, n2, n2, n2, n3, n3], arbres1: part(p, 1.6, 2) * v, arbres2: part(p, 3.6, 4) * v, arbres3: part(p, 4.6, 5) * v, sol1: doux(part(p, 1.5, 2)) * v, sol2: doux(part(p, 3.4, 3.8)) * v, sol3: doux(part(p, 4.4, 4.8)) * v, bande: e.zones, qpv: e.zones, siteplein: e.plein };
  }
  // Place de la diapositive et de la carte dans la scène [x, y, largeur, hauteur]. k = 0 : la carte couvre toute la scène, k = 1 : la diapositive tient dans la scène
  const LARGEUR = 820;   // petit écran : la carte garde au moins cette largeur, ses noms restent lisibles et seul son milieu se voit
  // Scène large et basse : le haut et le bas de la carte sont coupés. bas = 1 (arrivée) : on garde un peu plus du bas, où est « LE SITE » (même cadrage que object-position des images, portail.css)
  function cadres(k, L, H, marge, bas = 0) {
    const [zx, zy, zw, zh] = CALQUE.zone, F = CALQUE.format, w1 = Math.min(L - 2 * marge, (H - 2 * marge) * F), w0 = Math.max(L / zw, H / zh * F, LARGEUR / zw) * 1.0001, w = Math.exp(Math.log(w0) + (Math.log(w1) - Math.log(w0)) * k), h = w / F;
    const X1 = (L - w) / 2, Y1 = (H - h) / 2, X0 = L / 2 - (zx + zw / 2) * w, Y0 = H / 2 - (zy + zh / 2) * h - bas * 0.14 * Math.max(0, zh * h - H), X = X0 + (X1 - X0) * k, Y = Y0 + (Y1 - Y0) * k; return { diapo: [X, Y, w, h], carte: [X + zx * w, Y + zy * h, zw * w, zh * h] };
  }
  // Une image complète : fond (diapositive), scène, calque. o : { L, H, ech, echM, marge }, ech pour le dessin, echM pour la scène
  function image(e, o, M, xf, xc, passes) {
    const { L, H, ech = 1, echM = ech, marge = 20 } = o, C = cadres(e.k, L, H, marge, e.bas), R = C.carte.map(v => v * ech), ptpx = C.carte[2] / 618.01 * echM, W = Math.exp(e.l), onde = [Math.cos(e.axe * RAD), Math.sin(e.axe * RAD), e.f, e.fl];
    const E = { cam: { x: e.x, y: e.y, az: e.az, el: Math.min(90, e.el), W }, cadre: C.carte.map(v => v * echM), onde, groupes: groupes(e), ptpx, rayon: e.lignes, portee: e.portee, trace: e.trace, voile: e.voile, tri: e.b };
    let fini = true; if (M) { if (passes) fini = M.affine(E, passes); else M.dessine(E); }
    const cam = SCENE.camera(E.cam, R[2] / R[3]); cam.incline = 1 - Math.sin(E.cam.el * Math.PI / 180); const leve = (x, y) => doux((x * onde[0] + y * onde[1] - onde[2]) / onde[3]);
    if (xf) { xf.clearRect(0, 0, L * ech, H * ech); if (e.k > 0.001 && e.vois > 0) CALQUE.voisines(xf, C.diapo, L, ech, e.d < 0.5 ? 'cartes' : 'axonometries', e.vois * borne(Math.abs(e.d - 0.5) * 4)); if (e.k > 0.001) CALQUE.diapo(xf, [C.diapo[0] * ech, C.diapo[1] * ech, C.diapo[2] * ech], e.d < 0.5 ? 'cartes' : 'axonometries', e.leg, borne(Math.abs(e.d - 0.5) * 4), 1); }
    if (xc) { xc.setTransform(1, 0, 0, 1, 0, 0); xc.clearRect(0, 0, L * ech, H * ech); CALQUE.pieces(xc, { ...e, net: !!passes }, cam, R, leve, [L * ech, H * ech]); xc.setTransform(1, 0, 0, 1, 0, 0); }
    return { fini, cadres: C };
  }
  return { etat, ETAPES, DUREE, cadres, image, groupes };
})();
