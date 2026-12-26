// ---------------------------------------------------------------------
// MISE EN SCÈNE : l'état du quartier pour chaque outil, à chaque instant de son histoire.
// Un état est une liste de nombres. La page les suit en douceur : passer d'un outil à l'autre, revenir ou s'arrêter ne fait jamais de saut.
// ---------------------------------------------------------------------
const MISE = (() => {
  const borne = t => Math.max(0, Math.min(1, t)), doux = t => { t = borne(t); return t * t * (3 - 2 * t); }, part = (t, a, b) => borne((t - a) / (b - a));
  // x, y, az, el, l (log de la largeur en mètres) : caméra. k : diapositive (0 ouverte, 1 rangée). ville : 0 tout en carte, 1 tout en volumes, 0,5 la ville debout autour du terrain (la forme du passage est dans champ.js). reseau : lignes et numéros visibles aussi dans la ville.
  // trace : périmètre du site visible à travers les volumes. p : travaux (0 site actuel, 1 à démolir, 2 phase 1, 3 à démolir, 4 phase 2, 5 phase 3). bil : le projet se copie en maquettes (equation.js). cadrer : la caméra montre toute la rangée, quelle que soit la scène. haut : hauteur visée, en mètres. d : diapositive montrée (0 Cartes, 1 Axonométries)
  const CARTE = { x: -5.486, y: 11.786, az: -0.4107, el: 90, l: Math.log(1386.5) }, AXO = { x: -3.18, y: 17.77, az: 35, el: 36, l: Math.log(169.82) }, RAD = Math.PI / 180;
  const REPOS = { lignes: 900, equip: 1, zones: 0, rues: 0, repere: 0, plein: 0, k: 0, leg: 0, vois: 0, bil: 0, voile: 0, d: 0, pano: 0, reseau: 0, trace: 0, bas: 0, ville: 0, cadrer: 0, haut: 0 };
  // arrivée : la carte, et la ville debout autour du terrain. La caméra ne bouge pas : ses images sont préparées une fois (scene.js, la pile)
  const arrivee = t => ({ ...REPOS, x: -24, y: 50, az: -7, el: 48, l: Math.log(760), ville: 0.5 * doux(part(t, 0.2, 2)), reseau: 1, rues: 1, repere: 1, pano: 1, p: 5, bas: 1, zones: 1 });
  const ETAPES = {
    cartes: [['Terrain', 0], ['Transports', 1.2], ['Équipements', 3.2], ['Abords', 4.6], ['Diapositive', 5.9]],
    axonometries: [['Site actuel', 0], ['Phase 1', 1.7], ['Phase 2', 3.5], ['Phase 3', 5.3], ['Diapositive', 6.7]], tri: [], '': []
  };
  const DUREE = { '': 2.3, cartes: 8.2, axonometries: 9, tri: EQUATION.DUREE };
  const ouvert = (c, l, k) => ({ ...c, l: l + (c.l - l) * k });
  function cartes(t) { const k = doux(part(t, 5.9, 7.2)); return { ...REPOS, ...CARTE, p: 0, plein: doux(part(t, 0.1, 0.7)), repere: part(t, 0.35, 0.8), lignes: 60 + 940 * part(t, 1.2, 3.0) ** 1.35, equip: part(t, 3.2, 4.5), zones: doux(part(t, 4.6, 5.3)), rues: doux(part(t, 5, 5.7)), k, leg: part(t, 6.4, 7.5), vois: part(t, 7.1, 8.2), d: 0 }; }
  function axonometries(t) { const k = doux(part(t, 6.7, 8)); return { ...REPOS, ...ouvert(AXO, Math.log(232), k), lignes: 60, equip: 0, ville: 1, voile: 0.45, trace: 1 - part(t, 1.8, 2.6), p: part(t, 1.2, 1.7) + part(t, 1.9, 3.1) + part(t, 3.3, 3.7) + part(t, 3.9, 5.1) + part(t, 5.3, 6.5), k, leg: part(t, 7.1, 8.2), vois: part(t, 7.9, 9), d: 1 }; }
  // Les travaux, bâtiment par bâtiment : présence de l'existant (h), part « à démolir » (r), projet (n), arbres (a), sols (g). D'un outil à l'autre, tout le projet s'élève ou s'efface d'un même mouvement, sans repasser par les phases. Un bâtiment démoli, donc absent, perd sa marque : il ne revient pas en rouge
  const phases = p => ({ h1: 1 - doux(part(p, 1, 1.5)), r1: p < 1.5 ? doux(p) : 1 - part(p, 1.5, 2), h2: 1 - doux(part(p, 3, 3.5)), r2: p < 3.5 ? doux(part(p, 2, 3)) : 1 - part(p, 3.5, 4), n1: part(p, 1.25, 2), n2: part(p, 3.25, 4), n3: part(p, 4, 5), a1: part(p, 1.6, 2), a2: part(p, 3.6, 4), a3: part(p, 4.6, 5), g1: doux(part(p, 1.5, 2)), g2: doux(part(p, 3.4, 3.8)), g3: doux(part(p, 4.4, 4.8)) });
  const etat = (mode, t) => { const { p, ...e } = (({ cartes, axonometries, tri: t => EQUATION.etat(t, REPOS, AXO) })[mode] || arrivee)(t); return { ...e, ...phases(p) }; };
  // Travaux : présence de chaque groupe et part « à démolir »
  function groupes(e) {
    const v = doux(part(e.bil, 0, EQUATION.DEPART)), a = x => 1 - (1 - x) * (1 - v), [n1, n2, n3] = [e.n1, e.n2, e.n3].map(a);   // avant de se copier, le projet s'achève, d'où que l'on vienne
    return { demoli1: [e.h1 * (1 - v), e.r1], demoli2: [e.h2 * (1 - v), e.r2], commerces: 1, volumes: [n1, n1, n1, n2, n2, n2, n3, n3], arbres1: a(e.a1), arbres2: a(e.a2), arbres3: a(e.a3), sol1: a(e.g1), sol2: a(e.g2), sol3: a(e.g3), bande: e.zones, qpv: e.zones, siteplein: e.plein, site: 1 };
  }
  // Place de la diapositive et de la carte dans la scène [x, y, largeur, hauteur]. k = 0 : la carte couvre toute la scène, k = 1 : la diapositive tient dans la scène
  const LARGEUR = 820;   // petit écran : la carte garde au moins cette largeur, ses noms restent lisibles et seul son milieu se voit
  // Scène large et basse : le haut et le bas de la carte sont coupés. bas = 1 (arrivée) : on garde un peu plus du bas, où est « LE SITE » (même cadrage que object-position des images, portail.css)
  function cadres(k, L, H, marge, bas = 0) {
    const [zx, zy, zw, zh] = CALQUE.zone, F = CALQUE.format, w1 = Math.min(L - 2 * marge, (H - 2 * marge) * F), w0 = Math.max(L / zw, H / zh * F, LARGEUR / zw) * 1.0001, w = Math.exp(Math.log(w0) + (Math.log(w1) - Math.log(w0)) * k), h = w / F;
    const X1 = (L - w) / 2, Y1 = (H - h) / 2, X0 = L / 2 - (zx + zw / 2) * w, Y0 = H / 2 - (zy + zh / 2) * h - bas * 0.14 * Math.max(0, zh * h - H), X = X0 + (X1 - X0) * k, Y = Y0 + (Y1 - Y0) * k; return { diapo: [X, Y, w, h], carte: [X + zx * w, Y + zy * h, zw * w, zh * h] };
  }
  // Une image complète : fond (diapositive), scène, calque. o : { L, H, ech, echM, marge, anime }, ech pour le dessin, echM pour la scène en mouvement. etages : vue d'arrivée immobile, nombre de hauteurs de ville à préparer. sol : présence de la photo du sol. anime : le champ suit son propre mouvement (théâtre), sinon il est posé tout de suite
  function image(e, o, M, xf, xc, passes) {
    const { L, H, ech = 1, echM = ech, marge = 20 } = o, C = cadres(e.k, L, H, marge, e.bas), R = C.carte.map(v => v * ech), ptpx = C.carte[2] / 618.01 / L, n = Math.min(1, H / C.carte[3]) * C.carte[3] / C.carte[2], v = Math.min(1, L / C.carte[2]); let l = e.l; if (!o.anime) CHAMP.poser(e.ville);
    if (e.cadrer > 0) { const [a, b] = EQUATION.cadre(L / H); l += (Math.log(Math.max(a / v, b / n)) - l) * e.cadrer; }   // toute la rangée, en largeur comme en hauteur
    const W = Math.exp(l), dz = e.haut / Math.tan(e.el * RAD), gx = e.x - Math.sin(e.az * RAD) * dz, gy = e.y + Math.cos(e.az * RAD) * dz;   // viser plus haut revient à viser plus loin au sol
    const E = { cam: { x: gx, y: gy, az: e.az, el: Math.min(90, e.el), W }, cadre: C.carte.map((v, i) => v / (i % 2 ? H : L)), groupes: groupes(e), ptpx, rayon: e.lignes, reseau: e.reseau, trace: e.trace, voile: e.voile, outil: doux(part(e.k, 0.15, 0.95)), sol: o.sol ?? 1, bil: e.bil, fixe: !!o.etages };
    Object.assign(E, EQUATION.scene(e.bil)); const fini = M ? M.image(E, passes, echM / ech, { etages: o.etages }).fini : true; let places = [];
    const cam = SCENE.camera(E.cam, R[2] / R[3]); cam.incline = 1 - Math.sin(E.cam.el * Math.PI / 180); const leve = CHAMP.lire;
    if (xf) { xf.clearRect(0, 0, L * ech, H * ech); if (e.k > 0.001 && e.vois > 0) CALQUE.voisines(xf, C.diapo, L, ech, e.d < 0.5 ? 'cartes' : 'axonometries', e.vois * borne(Math.abs(e.d - 0.5) * 4)); if (e.k > 0.001) CALQUE.diapo(xf, [C.diapo[0] * ech, C.diapo[1] * ech, C.diapo[2] * ech], e.d < 0.5 ? 'cartes' : 'axonometries', e.leg, borne(Math.abs(e.d - 0.5) * 4), 1); }
    if (xc) { xc.setTransform(1, 0, 0, 1, 0, 0); xc.clearRect(0, 0, L * ech, H * ech); CALQUE.pieces(xc, { ...e, net: !!passes, vif: !!o.anime }, cam, R, leve, [L * ech, H * ech]); xc.setTransform(1, 0, 0, 1, 0, 0); if (e.bil > EQUATION.DEPART) places = EQUATION.mots(xc, e, cam, R, ech, [L * ech, H * ech], passes > 1); }
    return { fini, cadres: C, places };
  }
  return { phases, etat, ETAPES, DUREE, cadres, image, groupes };
})();
