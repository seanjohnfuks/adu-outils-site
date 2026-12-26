// ---------------------------------------------------------------------
// ÉQUATION : le projet se copie en cinq maquettes, « Recettes − Foncier − Travaux − Honoraires = Marge ».
// Exemple fictif : des nombres inventés et ronds, aucune valeur ni aucun taux du groupe (règle dans portail/CLAUDE.md).
// Les étages du projet, dessinés par Axonométries, sont des pièces qui se déplacent. Tout dépend d'un seul nombre, bil (0 le projet, 1 la rangée finie) :
// le mouvement s'interrompt, repart et revient sans saut. Sous DEPART, seul le projet s'achève : la scène et les pièces donnent alors la même image.
// Une pièce : 5 cases de 4 nombres [déplacement x y z, rotation] [échelle x y z, présence] [pivot x y z, angle propre] [teinte r v b, part] [lumière, fenêtres, hauteur de vol, feuillage]
// ---------------------------------------------------------------------
const EQUATION = (() => {
  const Q = QUARTIER, V = VOLUMES, RAD = Math.PI / 180, STYLE = { ...V.styleA('detail', 3), ...AMBIANCE.style };
  const borne = t => Math.max(0, Math.min(1, t)), doux = t => { t = borne(t); return t * t * t * (t * (t * 6 - 15) + 10); }, part = (t, a, b) => borne((t - a) / (b - a)), mele = (a, b, t) => a + (b - a) * t, coul = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); }, clair = (c, t) => c.map(v => v + (1 - v) * t);
  // de gauche à droite. dep : départ de la copie, soc : montée du socle, tr : transformation, mot : son nombre. Les copies partent une par une, les plus lointaines d'abord : jamais deux maquettes l'une sur l'autre
  const POSTES = [
    { nom: 'Recettes', v: 100, dep: 0.22, soc: 0.44, tr: [2, 3], mot: 0.60 },
    { nom: 'Foncier', v: 20, dep: 0.40, soc: 0.60, tr: [0.58, 0.82], mot: 0.75, c: '#0b8396' },
    { nom: 'Travaux', v: 50, dep: 0, soc: 0.63, tr: [0.60, 0.84], mot: 0.79, c: '#17b9a4' },
    { nom: 'Honoraires', v: 10, dep: 0.49, soc: 0.67, tr: [0.67, 0.88], mot: 0.83, c: '#5b8ff0' },
    { nom: 'Marge', v: 20, dep: 0.31, soc: 0.71, tr: [0.72, 0.94], mot: 0.90, c: '#a53ce6' },
  ];
  const USAGES = [['#f59600', 10], ['#ffcd00', 10], ['#3c78be', 20], ['#de689c', 60]];   // les recettes, de bas en haut : commerces, école, bureaux, logements
  const DEPART = 0.10, X = -1, Y = 8, ECH = 0.46, PAS = 64, AZ = 33, EL = 27, HM = 0.40, SITE = Q.projet.site;   // HM : hauteur du socle pour 1 M€, en mètres
  const U = [Math.cos(AZ * RAD), Math.sin(AZ * RAD)], place = c => [X + U[0] * PAS * (c - 2), Y + U[1] * PAS * (c - 2)];

  // ---------- pièces ----------
  let F = null; const BOITES = 46;
  function eventail(P) {   // découpe d'un contour simple en triangles
    const n = P.length, a = P.reduce((s, p, i) => { const q = P[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0); if (a < 0) P = [...P].reverse(); const T = V.earcut(P.flat(), []), R = []; for (let i = 0; i < T.length; i += 3) { const t = [P[T[i]], P[T[i + 1]], P[T[i + 2]]], s = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]); R.push(s < 0 ? [t[0], t[2], t[1]] : t); } return R; }
  function pieces() {
    if (F) return F; const sommets = [], traits = [], defs = [], hauts = [], plaque = (id, L, z) => { const T = V.earcut(L.flat(2), L.slice(1).map((_, i) => L.slice(0, i + 1).reduce((s, l) => s + l.length, 0))), P = L.flat(); for (const i of T) hauts.push(...P[i], z, 0, 0, 1, 1, 1, 1, id); }, sm = (p, n, c, id) => sommets.push(...p, ...n, ...c, id);
    const etage = (B, c, k) => { const m = new V.MailleBatiment(), id = defs.length, L = B.l; m.batiment(B, V.matieresBatiment(STYLE, c, {}), 0, [k, k + 1]); for (let i = 0; i < m.n; i += 12) sommets.push(...m.t.slice(i, i + 9), id);
      for (const [a, b, z, d, e, f, s] of m.traits) traits.push(a, b, z, d, e, f, id, ...s.c, s.a ?? 1, s.w, s.b ?? 0.14); defs.push({ c: [(L[0][0] + L[2][0]) / 2, (L[0][1] + L[2][1]) / 2], z: B.ys[k], h: B.ys[k + 1] - B.ys[k], niv: k, B, rang: Q.projet.volumes.findIndex(v => v.B === B) }); };
    for (const { B, c } of Q.projet.volumes) for (let k = 0; k < B.ys.length - 1; k++) { plaque(defs.length, [B.l, ...B.t], B.ys[k + 1]); etage(B, c, k); } const etages = defs.length;
    const groupe = f => { const id = defs.length; defs.push({}); f(id); return id; };
    const boites = Array.from({ length: BOITES }, () => groupe(id => { for (const n of [[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1]]) { const a = n[2] ? [1, 0, 0] : [-n[1], n[0], 0], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], P = (x, y) => [0, 1, 2].map(j => (n[j] + a[j] * x + b[j] * y) * 0.5 + (j === 2 ? 0.5 : 0)); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) sm(P(x, y), n, [1, 1, 1], id); } }));
    const murs = (id, L, h, mur, toit, bord) => L.forEach((l, li) => { const n = l.length, a = l.reduce((s, p, i) => { const q = l[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), P = (a > 0) === (li === 0) ? l : [...l].reverse(); for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], w = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = [(q[1] - p[1]) / w, -(q[0] - p[0]) / w, 0]; for (const [e, z] of [[p, 0], [q, 0], [q, h], [p, 0], [q, h], [p, h]]) sm([...e, z], m, mur, id); if (bord) { traits.push(...p, h, ...q, h, id, ...bord, 0.5, 0.7, 0.14); traits.push(...p, 0, ...p, h, id, ...bord, 0.5, 0.7, 0.14); } } if (!li) for (const f of eventail(P)) for (const e of f) sm([...e, h], [0, 0, 1], toit, id); });
    const terrain = [0, 1, 2, 3, 4].map(() => groupe(id => { murs(id, [SITE], 1, [1, 1, 1], [1, 1, 1]); plaque(id, [SITE], 1); }));
    const S0 = Q.projet.style, SOLS = {}; for (const k of ['ilot', 'pelouse', 'eau', 'chemin', 'site']) if (S0[k]) SOLS[S0[k].replace('#', '').toLowerCase()] = STYLE[k] || S0[k];
    const jardin = groupe(id => { for (const [, z, c, ...q] of Q.projet.sol) { const T = [0, 2, 4].map(i => [q[i], q[i + 1]]), s = (T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[1][1] - T[0][1]) * (T[2][0] - T[0][0]); for (const p of s < 0 ? [T[0], T[2], T[1]] : T) sm([...p, z], [0, 0, 1], coul(SOLS[c.toLowerCase()] || c), id); }
      for (const [x, y, , , pied] of Q.projet.arbres) if (pied) for (let k = 0; k < 8; k++) for (const p of [[x, y], ...[k, k + 1].map(i => [x + Math.cos(i * 0.7854) * 0.9, y + Math.sin(i * 0.7854) * 0.9])]) sm([...p, 0.26], [0, 0, 1], coul(STYLE.pelouse), id); });
    const arbres = groupe(id => Q.projet.arbres.forEach(([x, y, s], i) => { const m = new V.MailleBatiment(); m.arbre(x, y, 0.2, s, STYLE, i + 1); for (let k = 0; k < m.n; k += 12) sommets.push(...m.t.slice(k, k + 9), id); plaque(id, [Array.from({ length: 8 }, (_, k) => [x + Math.cos(k * 0.7854) * 1.9 * s, y + Math.sin(k * 0.7854) * 1.9 * s])], 4.6 * s); }));
    const existants = groupe(id => { for (const b of Q.existants) if (!b.c && b.h > 1) { murs(id, b.l, b.h, coul(STYLE.ctx), coul(STYLE.ctxT), [0.55, 0.50, 0.45]); plaque(id, b.l, b.h); } });
    const commerces = groupe(id => { for (const b of Q.existants) if (b.c && b.h > 1) { murs(id, b.l, b.h, clair(coul(b.c), 0.78), clair(coul(b.c), 0.25), coul('#a86a10')); plaque(id, b.l, b.h); } });
    return F = { n: defs.length, sommets: new Float32Array(sommets), traits: new Float32Array(traits), hauts: new Float32Array(hauts), defs, etages, boites, terrain, jardin, arbres, existants, commerces };
  }
  const quad = (L, a, b, c, d, col) => { for (const p of [a, b, c, a, c, d]) L.push(...p, ...col); };
  const NIVEAUX = [5, 7, 5, 4, 1, 2, 8, 6], MANQUE = [0, 2, 0, 1, 0, 0, 3, 1];   // chantier : étages du bâtiment, étages pas encore construits
  const BETON = coul('#d8d2c9'), BLEU = coul('#3f7ff0'), VIF = coul('#a53ce6'), DALLE = coul(AMBIANCE.style.site), SOCLES = ['#f3eadc', '#cdd6a4', '#e0cca8', '#2458cf', '#c79ae6'].map(coul), JARDINS = [null, '#a9b77d', '#d9c4a3', '#4b86f5', '#d9b8f0'].map(c => c && coul(c));
  const TOITS = [[-43, 25, 23], [-24, 24, 17], [-2, 50, 9], [4, -38, 29]], HAUTS = [TOITS, Q.existants.filter(b => b.h > 1).flatMap(b => b.l[0].map(p => [p[0], p[1], b.h])), [[-14.5, 12, 49]], TOITS, TOITS];   // points hauts de chaque maquette : la place de ses mots

  // ---------- la rangée à un instant ----------
  function rangee(t) {
    const G = pieces(), { defs, n } = G, A = new Float32Array(n * 100), verre = [], traits = [], lieux = [], copies = [], s = mele(1, ECH, doux(part(t, DEPART, 0.30))), haut = 54 * s;
    const leve = Q.projet.volumes.map(({ h, B }) => { const x = (Math.min(...B.l.map(p => p[0])) + Math.max(...B.l.map(p => p[0]))) / 2, y = (Math.min(...B.l.map(p => p[1])) + Math.max(...B.l.map(p => p[1]))) / 2, f = borne((CHAMP.lire(x, y) - 0.06) / 0.6); return (h + 0.1) * (1 - f * f * (3 - 2 * f)); });   // la ville se lève encore : même hauteur que dans js/scene.js
    POSTES.forEach(({ v, dep, soc, tr }, c) => {
      const centre = c === 2; if (!centre && t <= dep) return; copies.push(c); const e = centre ? 1 : doux(part(t, dep + 0.03, dep + 0.19)), vol = centre ? 0 : haut * (doux(part(t, dep, dep + 0.075)) - doux(part(t, dep + 0.125, dep + 0.215))), d = doux(part(t, ...tr)), d1 = doux(part(d, 0, 0.52)), d2 = doux(part(d, 0.48, 1));
      const [x1, y1] = place(c), O = [mele(X, x1, e), mele(Y, y1, e)], zs = v * HM * doux(part(t, soc, soc + 0.17)), zb = 0.07 + zs + vol, base = c * n;
      const mettre = (i, sz, col, p = 0, lum = 0, dz = 0, feuille = 0) => { const q = defs[i], cx = q.c ? q.c[0] : X, cy = q.c ? q.c[1] : Y, cz = q.z || 0; if (sz < 0.004) return; A.set([O[0] + s * (cx - X) - cx, O[1] + s * (cy - Y) - cy, zb + s * (cz + dz) - cz, 0, s, s, s * sz, 1, cx, cy, cz, 0, ...(col || [1, 1, 1]), col ? p : 0, lum, 0, vol, feuille], (base + i) * 20); };
      let ib = 0; const boite = (x, y, z, l, p, h, a, col) => { if (h * s > 0.01) A.set([O[0] + s * (x - X), O[1] + s * (y - Y), zb + s * z, a, l * s, p * s, h * s, 1, 0, 0, 0, 0, ...col, 1, 0, 0, 0, 0], (base + G.boites[ib++]) * 20); };
      const W = (x, y, z) => [O[0] + s * (x - X), O[1] + s * (y - Y), zb + s * z], fil = (a, b, col, o, w) => traits.push(...a, ...b, -1, ...col, o, w, 0.2);
      for (let i = 0; i < G.etages; i++) { const q = defs[i], bas = -leve[q.rang];
        if (c === 0) mettre(i, 1, null, 0, 0, bas); else if (c === 1) mettre(i, 1 - d1, null, 0, 0, -q.z * d1);
        else if (c === 2) { const cache = q.niv - NIVEAUX[q.rang] + MANQUE[q.rang]; mettre(i, mele(1, cache >= 0 ? 0 : 0.10, d), BETON, d, 0, bas + (cache >= 0 ? -d * q.h * (cache + 1) : 0)); }
        else if (c === 3) mettre(i, 1 - d, BLEU, Math.min(1, d * 1.6)); else { mettre(i, 1, VIF, d, 0.36 * d); A[(base + i) * 20 + 17] = doux(part(t, 0.80, 0.97)); } }
      mettre(G.jardin, 1, JARDINS[c], c === 3 ? 0.92 * d : 0.80 * d, c === 4 ? 0.35 * d : 0); mettre(G.arbres, c === 1 ? 1 - d1 : c === 2 || c === 3 ? 1 - d : 1, c === 4 ? coul('#b06fe0') : null, d, c === 4 ? 0.35 * d : 0, 0, 1);
      if (c === 1) mettre(G.existants, d2); mettre(G.commerces, c === 3 ? 1 - d : 1, c === 4 ? VIF : c === 2 ? BETON : null, c === 2 ? 0.75 * d : d, c === 4 ? 0.5 * d : 0);
      // le socle : la forme du terrain, sa hauteur dit le montant. Un trait blanc tous les 10
      const bord = 1.03; let z = 0.07; if (zs > 0.06) (c ? [[POSTES[c].c, v]] : USAGES).forEach(([col, m], j) => { const h = zs * m / v; A.set([O[0] - X, O[1] - Y, z, 0, s * bord, s * bord, h, 1, X, Y, 0, 0, ...coul(col), 1, c === 4 ? 0.45 * d : 0.13, 0, 0, 0], (base + G.terrain[j]) * 20); z += h; });
      A.set([O[0] - X, O[1] - Y, zb, 0, s * 1.005, s * 1.005, 0.11, 1, X, Y, 0, 0, ...DALLE.map((q, j) => mele(q, SOCLES[c][j], c ? d : doux(part(t, 0.3, 0.5)))), 1, c === 4 ? 0.1 * d : 0, 0, vol, 0], (base + G.terrain[4]) * 20);
      if (zs > 1) for (let m = 10; m <= v; m += 10) { const zz = 0.07 + zs * m / v, P = p => [O[0] + s * bord * (p[0] - X), O[1] + s * bord * (p[1] - Y), zz]; SITE.forEach((p, i) => fil(P(p), P(SITE[(i + 1) % SITE.length]), [1, 1, 1], m === v ? 0.9 : 0.42, m === v ? 1.5 : 1)); }
      if (c === 2 && d > 0.01) {   // le chantier : poteaux, noyaux et grue
        Q.projet.volumes.forEach(({ B }, r) => { if (r === 4) return; const L = B.l, H = (B.ys[B.ys.length - 1 - MANQUE[r]] - B.ys[0]) * d, z0 = B.ys[0]; for (const [a, b] of [[0.06, 0.06], [0.94, 0.06], [0.94, 0.94], [0.06, 0.94]]) boite(...[0, 1].map(j => L[0][j] + (L[1][j] - L[0][j]) * a + (L[3][j] - L[0][j]) * b), z0, 0.9, 0.9, H, 0, coul('#bdb5a9')); if (r) boite((L[0][0] + L[2][0]) / 2, (L[0][1] + L[2][1]) / 2, z0, 5, 4, H + 1.6 * d, Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]), coul('#c9c1b5')); });
        const g = [-14.5, 12], a = 24 * RAD, jaune = coul('#f7b500'), H = 42 * d, P = q => [g[0] + Math.cos(a) * q, g[1] + Math.sin(a) * q], cable = [0.32, 0.27, 0.20]; boite(...g, 0, 4, 4, 0.8 * d, 0, coul('#a79f94')); boite(...g, 0, 1.5, 1.5, H, 0, jaune); boite(...P(13), H - 2.2, 34 * d, 1.2, 1.2 * d, a, jaune); boite(...P(-8), H - 4.2, 3, 2.2, 3.2 * d, a, coul('#8d867c')); boite(...P(1.6), H - 4.2, 2, 2, 2.2 * d, a, [1, 1, 1]); boite(...g, H, 1, 1, 5 * d, 0, jaune);
        for (const [p, q] of [[[...g, H + 5], [...P(28 * d), H - 1]], [[...g, H + 5], [...P(-9 * d), H - 1]], [[...P(21 * d), H - 2], [...P(21 * d), H - 17 * d]]]) fil(W(...p), W(...q), cable, 0.9 * d, 0.9); boite(...P(21 * d), H - 19 * d, 5, 1.6, 1.6 * d, a + 0.5, BETON);
      }
      if (c === 3 && d > 0.01) for (const { B } of Q.projet.volumes) {   // le plan : volumes de verre bleu et leurs traits
        const L = B.l, H = B.ys[B.ys.length - 1]; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; quad(verre, W(...p, 0.5), W(...q, 0.5), W(...q, H), W(...p, H), [0.36, 0.60, 1, 0.42 * d]); fil(W(...p, 0.4), W(...p, H), [1, 1, 1], d, 1.4); for (const z of B.ys) { const f = z === H || !z; fil(W(...p, z || 0.4), W(...q, z || 0.4), [1, 1, 1], (f ? 1 : 0.55) * d, f ? 1.5 : 0.7); } }); quad(verre, ...L.map(p => W(...p, H)), [0.55, 0.75, 1, 0.50 * d]); }
      if (c === 4 && d > 0.01) for (const [r, o] of [[1.36, 0.11], [1.8, 0.06]]) SITE.forEach((p, i) => { const q = SITE[(i + 1) % SITE.length], S1 = (p, e) => [O[0] + s * e * (p[0] - X), O[1] + s * e * (p[1] - Y), 0.15], a = [...VIF, o * d], b = [...VIF, 0]; for (const [w, k] of [[S1(p, 1), a], [S1(q, 1), a], [S1(q, r), b], [S1(p, 1), a], [S1(q, r), b], [S1(p, r), b]]) verre.push(...w, ...k); });   // la marge éclaire le papier autour d'elle
      lieux[c] = { x: O[0], y: O[1], z: zb, hauts: HAUTS[c].map(p => W(...p)) };
    });
    return { pieces: A, copies, verre, traits, lieux };
  }
  let garde = {};
  function scene(b) {   // rien à montrer avant DEPART : le projet s'achève là où il est
    if (b <= DEPART) return null; const k = b + '|' + (CHAMP.lire(X, Y) > 0.98 ? '' : CHAMP.version); if (garde.k === k) return garde.v;
    const v = rangee(b); v.masque = { volumes: Q.projet.volumes.map(() => 0), commerces: 0, site: 1 - doux(part(b, DEPART, 0.2)) }; for (const n of ['arbres1', 'arbres2', 'arbres3', 'sol1', 'sol2', 'sol3']) v.masque[n] = 0; v.efface = doux(part(b, DEPART + 0.02, 0.34)); garde = { k, v }; return v;
  }

  // ---------- caméra ----------
  const DUREE = 7.4, [RU, RV] = (() => { const a = AZ * RAD, e = EL * RAD; return [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a) * Math.sin(e), Math.cos(a) * Math.sin(e), Math.cos(e)]]; })(), scal = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const CADRE = (() => { const B = [1e9, -1e9, 1e9, -1e9]; POSTES.forEach(({ v }, c) => { const [x, y] = place(c), P = SITE.flatMap(p => [0, v * HM].map(z => [x + ECH * 1.03 * (p[0] - X), y + ECH * 1.03 * (p[1] - Y), z])); P.push([x, y, v * HM + ECH * [31, 19, 49, 31, 31][c] + 17]); for (const p of P) { const q = [p[0] - X, p[1] - Y, p[2]], a = scal(q, RU), b = scal(q, RV); B[0] = Math.min(B[0], a); B[1] = Math.max(B[1], a); B[2] = Math.min(B[2], b); B[3] = Math.max(B[3], b); } });
    const m = (B[0] + B[1]) / 2, a = AZ * RAD; return { x: X + Math.cos(a) * m, y: Y + Math.sin(a) * m, haut: (B[2] + B[3]) / 2 / Math.cos(EL * RAD), l: B[1] - B[0], h: B[3] - B[2] }; })();
  const cadre = rapport => [CADRE.l * 1.03 + 34 * borne((rapport - 1.4) / 0.6), CADRE.h * 1.10];   // place à montrer, en mètres : de l'air de chaque côté, et toute l'ombre de la dernière maquette. Moins sur un téléphone, où les maquettes sont déjà petites
  function etat(t, REPOS, AXO) { const b = borne((t - 0.05) / 6.9), c = doux(part(b, 0.03, 0.40)), m = (a, z) => mele(a, z, c); return { ...REPOS, x: m(AXO.x, CADRE.x), y: m(AXO.y, CADRE.y), az: m(AXO.az, AZ), el: m(AXO.el, EL), l: Math.log(232), haut: CADRE.haut * c, cadrer: c, lignes: 60, equip: 0, ville: 1, voile: m(0.45, 0), p: 5, d: 1, bil: b }; }

  // ---------- mots et nombres ----------
  // Posés sur l'image à taille d'écran, jamais l'un sur l'autre ni hors de l'image. Rend leurs places [gauche, haut, droite, bas] : les tests les lisent (portail/test_portail.py)
  function mots(x, e, cam, R, ech, [L, H], net = false) {
    const S = scene(e.bil), px = R[2] / cam.W, borneT = (a, v, b) => Math.max(a * ech, Math.min(b * ech, v)), vu = g => net ? +(g >= 0.5) : doux(g), B = [], P = (...p) => { const q = cam.proj(...p); return [R[0] + q[0] * R[2], R[1] + q[1] * R[3]]; }; if (!S) return B;
    const police = (t, gras) => `${gras ? 700 : 500} ${t}px ${gras ? 'Sora' : 'Lexend'}`, large = (s, t, gras) => { x.font = police(t, gras); return x.measureText(s).width; }, ecrire = (s, X, Y, t, gras, c, halo) => { x.font = police(t, gras); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; if (halo) { x.lineWidth = halo; x.lineJoin = 'round'; x.strokeStyle = 'rgba(253,249,243,.9)'; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const petit = L / ech < 520, val = petit ? 15 * ech : borneT(16, px * 9, 38), mot = Math.max(13 * ech, val * 0.5), vM = petit ? val : Math.min(val * 1.2, val + 6 * ech), texte = ({ v }, c) => (c === 4 ? '= ' : c ? '−' : '') + v + (c % 4 ? '' : ' M€');
    const T = POSTES.map((p, c) => { const fin = c === 4, h = S.lieux[c] ? S.lieux[c].hauts.map(q => P(...q)[1]) : [0]; return { p, s: texte(p, c), fin, X0: P(...place(c), 0)[0], x: S.lieux[c] && P(S.lieux[c].x, S.lieux[c].y, 0)[0], y: Math.min(...h) - 8 * ech, w: Math.max(large(p.nom, mot), large(texte(p, c), fin ? vM : val, true)) + (fin ? (petit ? 0.9 : 1.2) * vM : 0), g: vu(part(e.bil, p.mot, p.mot + 0.07)) }; });
    // écarter les mots trop proches, sans sortir de l'image
    const C = T.map(q => q.X0), jeu = (petit ? 5 : 10) * ech, marge = 6 * ech; for (let k = 0; k < 120; k++) { for (let i = 0; i < 4; i++) { const r = (T[i].w + T[i + 1].w) / 2 + jeu - (C[i + 1] - C[i]); if (r > 0) { C[i] -= r / 2; C[i + 1] += r / 2; } } C.forEach((v, i) => { C[i] = Math.max(marge + T[i].w / 2, Math.min(L - marge - T[i].w / 2, v)); }); }
    T.forEach((q, i) => { if (q.g < 0.02 || q.x === undefined) return; const X = C[i], y = q.y + (1 - q.g) * 8 * ech; x.globalAlpha = q.g;
      if (q.fin) { const h = mot * 1.7 + vM * 1.16, y0 = y - 2 * ech - h; x.fillStyle = '#4B0B61'; x.shadowColor = 'rgba(40,10,60,.35)'; x.shadowBlur = 18 * ech; x.shadowOffsetY = 4 * ech; x.beginPath(); x.roundRect(X - q.w / 2, y0, q.w, h, 8 * ech); x.moveTo(q.X0 - 8 * ech, y0 + h - 0.5); x.lineTo(q.X0 + 8 * ech, y0 + h - 0.5); x.lineTo(q.X0, y0 + h + 8 * ech); x.closePath(); x.fill(); x.shadowColor = 'transparent'; ecrire(q.p.nom, X, y0 + mot * 1.35, mot, false, '#EBDDF3'); ecrire(q.s, X, y0 + mot * 1.7 + vM * 0.8, vM, true, '#fff'); B.push([X - q.w / 2, y0, X + q.w / 2, y0 + h]); }
      else { ecrire(q.s, X, y - 4 * ech, val, true, '#221C26', 4 * ech); ecrire(q.p.nom, X, y - 4 * ech - val, mot, false, '#4A4052', 4 * ech); B.push([X - q.w / 2, y - 4 * ech - val - mot, X + q.w / 2, y]); } });
    const a = vu(part(e.bil, 0.36, 0.44)); if (a > 0.02) { const f = 13 * ech, s = 'Exemple fictif', b = (petit ? 6 : 14) * ech, y = H - b - MENTION.bas * ech; x.globalAlpha = a; x.font = `400 ${f}px Lexend`; const w = x.measureText(s).width + 20 * ech, h = f * 1.8; x.fillStyle = 'rgba(255,253,249,.88)'; x.beginPath(); x.roundRect(b, y - h, w, h, 5 * ech); x.fill(); x.fillStyle = '#4A4052'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(s, b + 10 * ech, y - f * 0.55); B.push([b, y - h, b + w, y]); }
    x.restore(); return B.map(b => b.map(v => v / ech));
  }
  // AXE : la droite où les maquettes sont rangées (un point, sa normale). Autour d'elle, le quartier de papier est tout à fait plat : rien ne passe devant un socle (scene.js)
  const AXE = [X, Y, -Math.sin(AZ * RAD), Math.cos(AZ * RAD)], MENTION = { bas: 0 };   // MENTION.bas : pour les images de repli, dont la page coupe le bas (outils/quartier/images.py)
  return { AXE, MENTION, pieces, scene, etat, cadre, mots, DUREE, DEPART, doux, part };
})();
