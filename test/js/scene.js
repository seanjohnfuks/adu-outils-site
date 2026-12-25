// ---------------------------------------------------------------------
// SCÈNE DU PORTAIL : un vrai quartier (Croix de Chavaux, Montreuil) et le projet fictif « Les Ateliers Kléber », exemple commun des outils.
// La même géométrie est à la fois la carte (tout à plat, couleurs du fond de Cartes) et l'axonométrie (volumes, lumière d'Axonométries).
// Une image ne dépend que de l'état reçu : toute transition peut s'interrompre, repartir ou revenir sans saut.
// WebGL 2, sans bibliothèque. Repère : mètres, x vers l'est, y vers le nord, z vers le haut.
// ---------------------------------------------------------------------
const SCENE = (() => {
  const Q = QUARTIER, S = Q.projet.style, RAD = Math.PI / 180;
  const oct = h => { const t = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(t.slice(i, i + 2), 16)); };
  const oct1 = c => c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)), lin = h => oct(h).map(v => (v / 255) ** 2.2);
  const unite = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], scal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // Fond de carte : les couleurs du nouveau dessin de Cartes (PLAN_ADU.proche)
  const PLAN = { sol: '#F8F6F3', bati: '#DAD5CD', equip: '#D3CDC4', trait: '#B8B0A6', veg: '#ECEBE2', eau: '#DDE3E6', route: '#FFFFFF' };
  const GROUPES = { quartier: 0, demoli1: 1, demoli2: 2, commerces: 3, volume: 4, arbres1: 12, arbres2: 13, arbres3: 14, sol1: 15, sol2: 16, sol3: 17, fond: 18, voies: 19, bande: 20, qpv: 21, bus1: 22, bus2: 23, bus3: 24, metro: 25, site: 26, siteplein: 27, parcelles: 28, N: 29 };

  // ---------- lecture des données compactes ----------
  function lecteur(t) {
    const b = atob(t); let i = 0;
    const u = () => { let v = 0, f = 1, c; do { c = b.charCodeAt(i++); v += (c & 127) * f; f *= 128; } while (c > 127); return v; }, z = () => { const v = u(); return v % 2 ? -(v + 1) / 2 : v / 2; };
    const lignes = pas => { const L = [], n = u(); let x = 0, y = 0; for (let k = 0; k < n; k++) { const m = u(), a = []; for (let j = 0; j < m; j++) { x += z(); y += z(); a.push([x * pas, y * pas]); } L.push(a); } return L; };
    return { u, z, lignes };
  }
  function batiments(t, pas) {
    const r = lecteur(t), n = r.u(), L = []; let x = 0, y = 0;
    for (let k = 0; k < n; k++) { const h = r.u() / 4, m = r.u(), A = []; for (let a = 0; a < m; a++) { const c = r.u(), l = []; for (let j = 0; j < c; j++) { x += r.z(); y += r.z(); l.push([x * pas, y * pas]); } A.push(l); } L.push({ h, A }); }
    return L;
  }
  const surfaces = (t, pas) => { const r = lecteur(t), n = r.u(), L = []; for (let k = 0; k < n; k++) L.push(r.lignes(pas)); return L; };

  // ---------- géométrie ----------
  // Un sommet : position (3 réels), normale (4 octets), couleur sur la carte et code, couleur en volume et opacité, base (centre x, y, hauteur), groupe
  class Tas {
    constructor(n) { this.v = new ArrayBuffer(n * 40); this.vues(); this.n = 0; this.I = new Uint32Array(n * 2); this.m = 0; }
    vues() { this.f = new Float32Array(this.v); this.o = new Uint8Array(this.v); this.s = new Int8Array(this.v); }
    sommet(x, y, z, a, b, c, cp, k, cv, op, bx, by, h, g) {
      if ((this.n + 1) * 40 > this.v.byteLength) { const q = new ArrayBuffer(this.v.byteLength * 2); new Uint8Array(q).set(this.o); this.v = q; this.vues(); }
      const i = this.n * 10, j = this.n * 40, f = this.f, o = this.o, s = this.s;
      f[i] = x; f[i + 1] = y; f[i + 2] = z; s[j + 12] = Math.round(a * 127); s[j + 13] = Math.round(b * 127); s[j + 14] = Math.round(c * 127);
      o[j + 16] = cp[0]; o[j + 17] = cp[1]; o[j + 18] = cp[2]; o[j + 19] = k; o[j + 20] = cv[0]; o[j + 21] = cv[1]; o[j + 22] = cv[2]; o[j + 23] = op; f[i + 6] = bx; f[i + 7] = by; f[i + 8] = h; f[i + 9] = g;
      return this.n++;
    }
    indice(...t) { if (this.m + t.length > this.I.length) { const q = new Uint32Array(this.I.length * 2); q.set(this.I); this.I = q; } for (const v of t) this.I[this.m++] = v; }
    // un volume simple : murs et toit
    prisme(A, h, c, g) {
      const R = A.map((r, i) => (aire(r) > 0) === (i === 0) ? r : r.slice().reverse()), [bx, by] = c.centre || centre(R[0]);
      for (const r of R) for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.05) continue;
        const q = [[a, 0], [b, 0], [b, h], [a, h]].map(([p, z]) => this.sommet(p[0], p[1], z, dy / l, -dx / l, 0, c.mp, 0, c.mv, 255, bx, by, h, g)); this.indice(q[0], q[1], q[2], q[0], q[2], q[3]);
      }
      this.plat(R, h, c.tp, c.tv, bx, by, h, g);
    }
    plat(R, z, cp, cv, bx, by, h, g, k = 0, op = 255) {
      const P = [].concat(...R), T = []; let n = 0; R.forEach((r, i) => { if (i) T.push(n); n += r.length; });
      const d = this.n, t = VOLUMES.earcut(P.flat(), T); for (const p of P) this.sommet(p[0], p[1], z, 0, 0, 1, cp, k, cv, op, bx, by, h, g);
      for (const v of t) this.indice(d + v);
    }
    maille(m, cp, bx, by, h, g) {   // maille dessinée par le code d'Axonométries (12 réels par sommet, trois sommets par triangle)
      const t = m.t; for (let i = 0; i < m.n; i += 12) { const s = this.sommet(t[i], t[i + 1], t[i + 2], t[i + 3], t[i + 4], t[i + 5], cp || oct1([t[i + 6], t[i + 7], t[i + 8]]), 0, oct1([t[i + 6], t[i + 7], t[i + 8]]), Math.round(t[i + 9] * 255), bx, by, h, g); this.indice(s); }
    }
  }
  const aire = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const centre = p => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [(x0 + x1) / 2, (y0 + y1) / 2]; };
  // Traits en volume (arêtes) : a, b, base, groupe, couleur et opacité sur la carte, en volume, épaisseurs (points de carte, points d'axonométrie), décalage vers l'œil
  class Aretes { constructor() { this.t = []; }
    trait(a, b, c, g, cp, ap, cv, av, wp, wv, d = 0.14) { this.t.push(...a, ...b, ...c, g, cp[0] / 255, cp[1] / 255, cp[2] / 255, ap, cv[0] / 255, cv[1] / 255, cv[2] / 255, av, wp, wv, d); }
    contour(A, h, c, g, cp, cv, coins) { for (const r of A) r.forEach((p, i) => { const q = r[(i + 1) % r.length]; this.trait([...p, h], [...q, h], c, g, cp, 1, cv, 0.5, 0.15, 0.7);
      if (coins && h > 0.6) { const w = r[(i + r.length - 1) % r.length], ux = p[0] - w[0], uy = p[1] - w[1], vx = q[0] - p[0], vy = q[1] - p[1]; if (Math.abs(ux * vy - uy * vx) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1) > 0.3) this.trait([...p, 0], [...p, h], c, g, cp, 0, cv, 0.5, 0.15, 0.7); } }); }
  }
  // Traits au sol : a, b, largeur (points de carte), largeur mini (pixels), pas des tirets, groupe, couleur, opacité sur la carte, opacité en volume, abscisse, largeur en volume (part de la largeur sur la carte)
  class Sol { constructor() { this.t = []; }
    ligne(P, ferme, w, mini, tirets, g, c, ap, av, wv = 1) { const o = oct(c); let s = 0; const n = P.length - (ferme ? 0 : 1); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-3) continue; this.t.push(a[0], a[1], b[0], b[1], w, mini, tirets, g, o[0] / 255, o[1] / 255, o[2] / 255, ap, av, s, wv); s += l; } }
  }

  // Passage des unités de la diapositive de Cartes au terrain
  const T = Q.carte.T, det = T[0] * T[3] - T[1] * T[2];
  const auTerrain = (X, Y) => { const x = X - T[4], y = Y - T[5]; return [(T[3] * x - T[1] * y) / det, (T[0] * y - T[2] * x) / det]; };
  const paires = a => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(auTerrain(a[i], a[i + 1])); return r; };

  function geometrie() {
    const G = GROUPES, bati = new Tas(240000), hauts = new Tas(4000), fond = new Tas(20000), zones = new Tas(4000), ar = new Aretes(), sol = new Sol();
    const cPlan = { mp: oct(PLAN.trait), tp: oct(PLAN.bati), mv: oct(S.ctx), tv: oct(S.ctxT) }, tP = oct(PLAN.trait), tV = oct('#aaa198');
    for (const [L, coins] of [[batiments(Q.bat.pres, 0.1), true], [batiments(Q.bat.loin, 0.25), false]]) for (const b of L) { const c = centre(b.A[0]), h = b.h || 0.5; bati.prisme(b.A, h, { ...cPlan, centre: c }, G.quartier); ar.contour(b.A, h, [...c, h], G.quartier, tP, tV, coins); }
    const clair = (h, t) => oct(h).map(v => Math.round(v + (255 - v) * t));
    for (const b of Q.existants) { const c = centre(b.l[0]), h = b.h || 0.5, g = b.c ? G.commerces : b.ph === 1 ? G.demoli1 : G.demoli2; bati.prisme(b.l, h, b.c ? { ...cPlan, mv: clair(b.c, 0.78), tv: clair(b.c, 0.25), centre: c } : { ...cPlan, centre: c }, g); ar.contour(b.l, h, [...c, h], g, tP, b.c ? oct('#a86a10') : tV, true); }
    const nul = [0, 0, 0], nQuartier = bati.m;   // volumes simples du quartier : seuls lus par la carte des hauteurs
    // projet : façades dessinées par Axonométries
    Q.projet.volumes.forEach((v, i) => { const m = new VOLUMES.MailleBatiment(), St = VOLUMES.styleA('detail', 3), c = centre(v.B.l), h = v.h + 0.6, g = G.volume + i; m.batiment(v.B, VOLUMES.matieresBatiment(St, v.c, {})); bati.maille(m, null, ...c, h, g);
      for (const [a, b, z, d, e, f, s] of m.traits) ar.trait([a, b, z], [d, e, f], [...c, h], g, oct1(s.c), 0, oct1(s.c), s.a ?? 1, s.w, s.w, s.b ?? 0.14);
      hauts.prisme([v.B.l, ...v.B.t], v.hp, { ...cPlan, centre: c }, g); });
    Q.projet.arbres.forEach(([x, y, s, ph], i) => { const m = new VOLUMES.MailleBatiment(), St = VOLUMES.styleA('detail', 3); m.arbre(x, y, 0.2, s, St, i + 1); bati.maille(m, null, x, y, -1, G.arbres1 + ph - 1);
      const R = Array.from({ length: 8 }, (_, k) => [x + Math.cos(k * 0.7854) * 1.9 * s, y + Math.sin(k * 0.7854) * 1.9 * s]); hauts.plat([R], 4.6 * s, nul, nul, x, y, -1, G.arbres1 + ph - 1); });
    // sol, dans l'ordre du peintre
    const f = (R, cp, ap, cv, av, g) => { const d = fond.n; fond.plat(R, 0, cp, cv, 0, 0, 0, g, ap, av); return d; };
    const grand = 4000; f([[[-grand, -grand], [grand, -grand], [grand, grand], [-grand, grand]]], oct(PLAN.sol), 255, oct(S.rue), 255, G.fond);
    for (const [k, c] of [['veg', PLAN.veg], ['eau', PLAN.eau], ['equip', PLAN.equip]]) for (const R of surfaces(Q.plan[k], 0.25)) f(R, oct(c), 255, oct(k === 'eau' ? S.eau : S.rue), 0, G.fond);
    for (const R of surfaces(Q.ilots, 0.1)) { f(R, oct(PLAN.sol), 0, oct(S.parcelle), 255, G.fond); for (const r of R) sol.ligne(r, true, 0, 0.8, 0, G.parcelles, S.bordP, 0, 0.9); }
    for (const l of lecteur(Q.parcelles).lignes(0.1)) sol.ligne(l, false, 0, 0.8, 0, G.parcelles, S.bordP, 0, 0.55);
    f([Q.projet.site], oct(PLAN.sol), 0, oct(S.site), 255, G.fond);
    for (const [ph, , c, ...t] of Q.projet.sol) f([[[t[0], t[1]], [t[2], t[3]], [t[4], t[5]]]], nul, 0, oct(c), 255, G.sol1 + ph - 1);
    for (const [x, y, , ph, pied] of Q.projet.arbres) if (pied) f([Array.from({ length: 8 }, (_, k) => [x + Math.cos(k * 0.7854) * 0.9, y + Math.sin(k * 0.7854) * 0.9])], nul, 0, oct(S.pelouse), 255, G.sol1 + ph - 1);
    // voies du plan : chemins, bordures, chaussées, voies ferrées
    const V = Q.plan.voies.map(([w, t]) => [w, lecteur(t).lignes(0.1)]);
    for (const l of lecteur(Q.plan.chemins).lignes(0.1)) sol.ligne(l, false, 0.35, 0.6, 0, G.voies, PLAN.trait, 1, 0);
    for (const [k, c] of [[0.7, PLAN.trait], [0, PLAN.route]]) for (const [w, L] of V) for (const l of L) sol.ligne(l, false, w + k, 1, 0, G.voies, c, 1, 0);
    for (const l of lecteur(Q.plan.fer).lignes(0.1)) sol.ligne(l, false, 0.6, 0.8, 0, G.voies, PLAN.trait, 1, 0);
    // éléments de Cartes posés sur le terrain, dans l'ordre de la diapositive
    const dessus = new Sol(), suites = [], E = Q.carte.elements, dans = n => E.find(x => x.n === n).i;
    // un tracé coupé au bord de la carte continue un peu au-delà : son bout ne se voit jamais dans la scène
    const [zx, zy, zw, zh] = Q.carte.zone, bord = (x, y) => x < zx + 100 || x > zx + zw - 100 || y < zy + 100 || y > zy + zh - 100, sorti = a => { a = a.slice(); const n = a.length; if (n < 4) return a; for (const [i, j] of [[0, 2], [n - 2, n - 4]]) if (bord(a[i], a[i + 1])) { const dx = a[i] - a[j], dy = a[i + 1] - a[j + 1], l = Math.hypot(dx, dy) || 1; a[i] += dx / l * 900; a[i + 1] += dy / l * 900; } return a; };
    const suite = (sorte, f, toujours = false) => { const a = sorte === 'z' ? zones.m : dessus.t.length / 15; f(); const b = sorte === 'z' ? zones.m : dessus.t.length / 15; suites.push([sorte, a, b, toujours]); };
    const plein = (it, g, av = 0) => suite('z', () => zones.plat(it.a.map(paires), 0, oct(it.f[0]), oct(it.f[0]), 0, 0, 0, g, Math.round((it.f[1] ?? 1) * 255), Math.round(av * 255)));
    const trace = (it, t, g, av = 0, A = it.a) => suite('l', () => { for (const a of A) dessus.ligne(paires(it.z ? a : sorti(a)), !!it.z, t[1], 0, t[3] ? 1 : 0, g, t[0], t[2], av); });
    for (const it of dans('Bande de 300 m autour des QPV')) { if (it.f) plein(it, G.bande); if (it.l) trace(it, it.l, G.bande); }
    for (const it of dans('QPV')) { if (it.f) plein(it, G.qpv); if (it.l) trace(it, it.l, G.qpv); }
    dans('Bus – tracés').forEach((it, i) => { trace(it, it.b, G.bus1 + i, 1, it.ba || it.a); trace(it, it.l, G.bus1 + i, 1); });
    for (const it of dans('Métro – tracés')) { trace(it, it.b, G.metro, 1, it.ba || it.a); trace(it, it.l, G.metro, 1); }
    const [filet, plan] = dans('Périmètre du site'), P = Q.projet.site; suite('l', () => dessus.ligne(P, true, filet.l[1], 0, 0, G.siteplein, 'FFFFFF', 1, 0), true); suite('z', () => zones.plat([P], 0, oct(plan.f[0]), oct(plan.f[0]), 0, 0, 0, G.siteplein, Math.round(plan.f[1] * 255), 0)); suite('l', () => dessus.ligne(P, true, plan.l[1], 0, 0, G.site, plan.l[0], 1, 1, 0.42), true);
    return { nQuartier, bati, hauts, fond, zones, ar: new Float32Array(ar.t), sol: new Float32Array(sol.t), dessus: new Float32Array(dessus.t), suites };
  }

  // Le projet en cubes de 3 m, rangés par couleur en quatre barres sur le terrain. Un cube part quand la coupe, qui descend, l'atteint
  const VOL = '.30', COUPE = 0.68, HAUT = 27.6;
  function cubes() {
    const dedans = (R, x, y) => { let d = false; for (const r of R) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) d = !d; return d; };
    let s = 7; const alea = () => (s = s * 16807 % 2147483647) / 2147483647, L = [], TEINTES = { logements: '#de689c', bureaux: '#3c78be', commerce: '#f59600', equipement: '#ffcd00' }, RANGEES = ['logements', 'bureaux', 'commerce', 'equipement'];
    for (const { B, u, h } of Q.projet.volumes) {
      const a = B.l[0], b = B.l[1], q = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(q), n = Math.sin(q), loc = B.l.map(p => [p[0] * c + p[1] * n, p[1] * c - p[0] * n]), X = loc.map(p => p[0]), Y = loc.map(p => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), nx = Math.round((Math.max(...X) - x0) / 3), ny = Math.round((Math.max(...Y) - y0) / 3), px = (Math.max(...X) - x0) / nx, py = (Math.max(...Y) - y0) / ny;
      for (let z = B.h0; z < h - 1.6; z += 3) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + (i + 0.5) * px, y = y0 + (j + 0.5) * py, wx = x * c - y * n, wy = x * n + y * c, R = z >= 23 && B.att ? [B.att.c] : [B.l, ...B.t]; if (!dedans(R, wx, wy)) continue;
        const usage = z < B.h0 + 1 && B.rdcU === 'commerce' ? 'commerce' : u; L.push({ x: wx, y: wy, z, q, usage, t: Math.max(0.005, COUPE * (1 - z / HAUT)) + alea() * 0.02 + (x - x0) / 1500 }); }
    }
    const T = []; let y = 32; RANGEES.forEach(u => { const G = L.filter(k => k.usage === u).sort((a, b) => a.t - b.t), l = 4, h = 7; G.forEach((k, i) => { const n = Math.floor(i / (l * h)), r = i % (l * h), o = oct(TEINTES[u]); T.push(k.x, k.y, k.z, k.t, -46 + n * 3, y - (r % l) * 3, Math.floor(r / l) * 3, 5 + alea() * 9, k.q, 0, o[0] / 255, o[1] / 255, o[2] / 255); }); y -= l * 3 + 3; });
    return new Float32Array(T);
  }
  const coupe = t => t > 0 ? HAUT * (1 - t / COUPE) : 1e4;

  // ---------- nuanceurs ----------
  const COMMUN = `#version 300 es
precision highp float; precision highp sampler2DShadow;
uniform vec4 onde; uniform vec2 G[${GROUPES.N}];
float alea(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float doux(float t) { t = clamp(t, 0., 1.); return t * t * (3. - 2. * t); }
float leveSol(vec2 p) { return doux((dot(p, onde.xy) - onde.z) / onde.w); }`;
  const PLACE = `
vec3 place(vec3 p, vec3 b, float g, out float l, out float r) {   // l : 0 à plat (carte), 1 en volume. r : part « à démolir »
  vec2 a = G[int(g + .5)]; float h = alea(b.xy); l = leveSol(b.xy); r = a.y;
  if (b.z < 0.) { float s = doux(a.x * 1.7 - h * .7) * l; return vec3(b.xy + (p.xy - b.xy) * s, p.z * s); }
  float e = doux(a.x * 1.4 - h * .4); p.z -= (b.z - .5) * (1. - l) + (b.z + 2.) * (1. - e); return p;
}`;
  const LUMIERE = `
uniform mat4 Ms; uniform vec3 Ls; uniform sampler2DShadow o; uniform sampler2D H; uniform vec3 zoneH; uniform vec2 biais; uniform vec4 ao; uniform int pasCiel; uniform float graine, flou, avecCiel, lod0, trame, expo, voile; uniform vec4 lum, foyer; uniform vec3 teinteS, teinteC, papier, raye;
float ombre(vec3 p) { vec3 u = (Ms * vec4(p, 1.)).xyz * .5 + .5; if (any(lessThan(u.xy, vec2(0.))) || any(greaterThan(u.xy, vec2(1.)))) return 1.; u.z -= biais.y;
  if (flou <= 0.) return texture(o, u); float s = 0.; for (int i = 0; i < 6; i++) { float a = float(i) * 2.399963 + .7, d = flou * sqrt((float(i) + .5) / 6.); s += texture(o, vec3(u.xy + vec2(cos(a), sin(a)) * d, u.z)); } return s / 6.; }
float haut(vec2 q, float l) { return textureLod(H, (q - zoneH.xy) / (2. * zoneH.z) + .5, l).r; }
// Part du ciel visible, lue dans la carte des hauteurs : huit directions, quatre distances. Même calcul en mouvement et au repos.
float ciel(vec3 p, vec3 n) {
  if (avecCiel < .5) return .42 + .42 * n.z;
  bool plat = n.z > .5; float s = 0.; vec2 q0 = p.xy + n.xy * .4;
  for (int i = 0; i < 8; i++) { float a = (float(i) + graine) * .7853982; vec2 d = vec2(cos(a), sin(a)); float c = dot(d, n.xy); if (!plat && c <= .04) continue; float t = 0., r = ao.x * (.8 + .4 * fract(graine * 7.3));
    for (int j = 0; j < 6; j++) { if (j >= pasCiel) break; t = max(t, (haut(q0 + d * r, max(0., log2(r) + lod0)) - p.z) / r); r *= ao.z; } t *= ao.y;
    if (plat) s += 1. / (1. + t * t); else { float al = atan(t); s += c * (.7853982 - al * .5 - sin(2. * al) * .25); } }
  return plat ? 1.06 * s / 8. : .25 * s;
}
vec3 eclaire(vec3 a, vec3 p, vec3 n, float feuille) {
  a = pow(a, vec3(2.2)); float nl = dot(n, Ls), s = nl <= 0. ? 0. : nl * ombre(p + n * (biais.x + biais.x * 2.4 * (1. - nl))), k = feuille > .97 ? .36 + .40 * n.z : mix(ciel(p, n), .36 + .40 * n.z, feuille);
  vec3 e = lum.x * s * teinteS + lum.y * k * teinteC + lum.z * (.5 - .5 * n.z) + lum.w, r = a * e;
  if (voile > 0.) r = mix(r, papier, voile * smoothstep(foyer.z, foyer.w, length(p.xy - foyer.xy)));
  r *= expo; r = mix(r, .82 + (1. - exp(-(r - .82) * 3.)) / 5.5, step(.82, r)); return pow(clamp(r, 0., 1.), vec3(1. / 2.2));
}`;
  const V_FACE = COMMUN + PLACE + `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 cp; layout(location=3) in vec4 cv; layout(location=4) in vec3 b; layout(location=5) in float g;
uniform mat4 M; uniform vec2 coupe; out vec3 vp, vn, vcv; out float vl; flat out vec3 vcp; flat out vec3 vk;
void main() { float l, r; vp = place(p, b, g, l, r); vn = n; vcp = cp.rgb; vcv = cv.rgb; vl = l; vk = vec3(r, b.z < 0. ? 1. : 0., g > 3.5 && g < 11.5 ? 1. : 0.); gl_Position = M * vec4(vp, 1.); if (cv.a < .3) gl_Position = vec4(2., 2., 2., 1.); }`;
  const F_FACE = COMMUN + LUMIERE + `
in vec3 vp, vn, vcv; in float vl; flat in vec3 vcp; flat in vec3 vk; uniform vec2 coupe; out vec4 f;
void main() {
  if (vk.z > .5 && vp.z > coupe.x) discard;
  vec3 n = normalize(vn), a = vcv; float l = smoothstep(.0, .55, vl);
  if (vk.x > 0.) { vec3 r = n.z > .5 ? (fract((vp.x + vp.y) * .7071 / trame) < .34 ? raye : vec3(.886, .537, .482)) : vec3(.945, .812, .776); a = mix(a, r, vk.x); }
  vec3 c = l > 0. ? eclaire(a, vp, n, vk.y) : vec3(0.); f = vec4(mix(vcp, c, l), 1.);
}`;
  const F_VIDE = `#version 300 es
precision highp float; in vec3 vp; flat in vec3 vk; uniform vec2 coupe; void main() { if (vk.z > .5 && vp.z > coupe.x) discard; }`;
  const F_HAUT = `#version 300 es
precision highp float; in vec3 vp; flat in vec3 vk; uniform vec2 coupe; out vec4 f; void main() { if (vp.z < 0. || (vk.z > .5 && vp.z > coupe.x + .5) || (vk.y > .1 && vk.y < .97)) discard; f = vec4(vp.z, 0., 0., 1.); }`;
  // sol et zones : cp.a et cv.a sont les opacités sur la carte et en volume
  const V_PLAT = COMMUN + `
layout(location=0) in vec3 p; layout(location=2) in vec4 cp; layout(location=3) in vec4 cv; layout(location=5) in float g; uniform mat4 M; uniform float z; out vec2 vp; flat out vec4 vcp, vcv; flat out vec2 vg;
void main() { vp = p.xy; vcp = cp; vcv = cv; vg = G[int(g + .5)]; gl_Position = M * vec4(p.xy, z, 1.); }`;
  const F_PLAT = COMMUN + LUMIERE + `
in vec2 vp; flat in vec4 vcp, vcv; flat in vec2 vg; uniform float nu; out vec4 f;
void main() {
  float l = leveSol(vp), a = mix(vcp.a, vcv.a, l) * vg.x; if (a < .004) discard; if (nu > .5) { f = vec4(vcp.rgb * a, a); return; }
  float k = vcp.a <= 0. ? 1. : vcv.a <= 0. ? 0. : l; vec3 c = k > 0. ? eclaire(vcv.rgb, vec3(vp, 0.), vec3(0., 0., 1.), 0.) : vec3(0.); f = vec4(mix(vcp.rgb, c, k) * a, a);
}`;
  const V_SOL = COMMUN + `
layout(location=0) in vec4 ab; layout(location=1) in vec4 q; layout(location=2) in vec4 c; layout(location=3) in vec3 r; uniform mat4 M; uniform float z, mpx, ptpx, marge; out vec2 vq, vp; flat out vec4 vc; flat out vec4 vw; flat out vec3 vg;
void main() { vec2 d = ab.zw - ab.xy; float L = length(d); d /= L; vec2 n = vec2(-d.y, d.x); float w = max(q.x * ptpx * mix(1., r.z, leveSol(ab.xy)), q.y), e = max(w, 1.) * mpx * .5, m = e + marge * mpx; int k = gl_VertexID;
  vq = vec2((k & 1) == 0 ? -m : L + m, k < 2 ? -m : m); vp = ab.xy + d * vq.x + n * vq.y; vw = vec4(L, e, min(w, 1.), q.z > 0. ? w * mpx : 0.); vc = c; vg = vec3(G[int(q.w + .5)].x, r.xy); gl_Position = M * vec4(vp, z, 1.); }`;
  const F_SOL = COMMUN + `
in vec2 vq, vp; flat in vec4 vc, vw; flat in vec3 vg; uniform vec2 site; uniform float rayon, bord, portee, part; out vec4 f;
void main() {
  float x = clamp(vq.x, 0., vw.x), d = length(vq - vec2(x, 0.)); if (vw.w > 0.) { float u = vw.w, t = mod(vg.z + vq.x, 7. * u) - 2. * u; t = max(abs(t > 3.5 * u ? t - 7. * u : t) - 2. * u, 0.); d = length(vec2(t, vq.y)); }
  float g = max(length(vec2(dFdx(d), dFdy(d))), 1e-5), a = clamp((vw.y - d) / g + .5, 0., 1.) * vw.z * mix(vc.a, vg.y, leveSol(vp)) * vg.x * part;
  if (bord > 0.) a *= clamp((rayon - length(vp - site)) / bord, 0., 1.) * (1. - smoothstep(0., 150., dot(vp, onde.xy) - onde.z - onde.w * .4 - portee)); if (a < .004) discard; f = vec4(vc.rgb * a, a);
}`;
  const V_ARETE = COMMUN + PLACE + `
layout(location=0) in vec3 a; layout(location=1) in vec3 c; layout(location=2) in vec4 b; layout(location=3) in vec4 cp; layout(location=4) in vec4 cv; layout(location=5) in vec3 w;
uniform mat4 M; uniform vec2 T; uniform float ptpx, u, prof; out vec4 vc; out float vz; flat out float vg;
void main() { float l, r; vec3 A3 = place(a, b.xyz, b.w, l, r), B3 = place(c, b.xyz, b.w, l, r); vec4 A = M * vec4(A3, 1.), B = M * vec4(B3, 1.); vec2 d = (B.xy - A.xy) * T; float L = length(d); d = L > 0. ? d / L : vec2(1., 0.); vec2 n = vec2(-d.y, d.x);
  float e = mix(max(w.x * ptpx, .35), max(w.y * u, .2), l), o = max(e, 1.) * .5; int k = gl_VertexID; bool fin = (k & 1) == 1; vec4 P = fin ? B : A; P.xy += (n * (k < 2 ? -1. : 1.) + d * (fin ? .6 : -.6)) * o / T * 2.; P.z -= w.z * prof;
  vc = mix(cp, cv, l); if (r > 0.) vc = mix(vc, vec4(.69, .29, .235, .85), r); vc.a *= min(e, 1.); vz = fin ? B3.z : A3.z; vg = b.w; gl_Position = vc.a < .01 ? vec4(2., 2., 2., 1.) : P; }`;
  const F_ARETE = `#version 300 es
precision highp float; in vec4 vc; in float vz; flat in float vg; uniform vec2 coupe; out vec4 f; void main() { if (vg > 3.5 && vg < 11.5 && vz > coupe.x) discard; f = vec4(vc.rgb * vc.a, vc.a); }`;
  // cubes : a départ et heure du départ, b arrivée et hauteur du vol, d angles au départ et à l'arrivée. Ils suivent la ville quand elle redevient une carte
  const V_CUBE = COMMUN + `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 a; layout(location=3) in vec4 b; layout(location=4) in vec3 c; layout(location=5) in vec2 d;
uniform mat4 M; uniform float tri; uniform vec2 coupe; out vec3 vp, vn, vcv; out float vl; flat out vec3 vcp; flat out vec3 vk;
void main() { float t = clamp((tri - a.w) / ${VOL}, 0., 1.), e = t * t * t * (t * (t * 6. - 15.) + 10.), s = smoothstep(0., 1.2, a.z + 3. - coupe.x) * step(.0001, tri), q = mix(d.x, d.y, e), k = 3. * s * mix(1., .93, e);
  vec3 m = mix(a.xyz, b.xyz, e); m.z = mix(a.z, b.z, smoothstep(.35, 1., t)) + b.w * sin(3.14159 * t); mat2 R = mat2(cos(q), sin(q), -sin(q), cos(q)); vl = leveSol(m.xy); vp = vec3(m.xy + R * (p.xy * k), m.z + p.z * k); vp.z -= (vp.z + 1.) * (1. - vl);
  vn = vec3(R * n.xy, n.z); vcv = c; vcp = c; vk = vec3(0., .95 * smoothstep(0., .12, t) * smoothstep(1., .9, t), 0.); gl_Position = M * vec4(vp, 1.); if (s <= 0. || vl <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`;
  const V_PLEIN = `#version 300 es
out vec2 uv; void main() { vec2 p = vec2(gl_VertexID % 2 * 4 - 1, gl_VertexID / 2 * 4 - 1); uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const F_COPIE = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D t; uniform float k; out vec4 f; void main() { f = vec4(texture(t, uv).rgb * k, 1.); }`;

  // ---------- caméra ----------
  // x, y : point du sol au centre du cadre. az : droite de l'écran depuis l'est. el : 90 vue de dessus. W : mètres sur la largeur du cadre
  function camera(c, rapport) {
    const a = c.az * RAD, e = c.el * RAD, u = [Math.cos(a), Math.sin(a), 0], w = [-Math.sin(a), Math.cos(a)], s = Math.sin(e), k = Math.cos(e), v = [w[0] * s, w[1] * s, k], d = [w[0] * k, w[1] * k, -s], W = c.W, H = c.W / rapport, Z = 1500, o = [c.x, c.y, 0];
    return { u, v, d, w, W, H, Z, s, M: new Float32Array([2 * u[0] / W, 2 * v[0] / H, d[0] / Z, 0, 2 * u[1] / W, 2 * v[1] / H, d[1] / Z, 0, 0, 2 * v[2] / H, d[2] / Z, 0, -2 * scal(u, o) / W, -2 * scal(v, o) / H, -scal(d, o) / Z, 1]),
      proj: (x, y, z = 0) => [scal(u, [x - c.x, y - c.y, z]) / W + 0.5, 0.5 - scal(v, [x - c.x, y - c.y, z]) / H] };
  }
  const AO = [1.2, 1.7, 2.4, 0.2];   // ciel : première distance (m), force, pas, taille lue
  const az0 = 35, U0 = [Math.cos(az0 * RAD), Math.sin(az0 * RAD)], W0 = [-U0[1], U0[0]];   // soleil : celui de la vue finale d'Axonométries, fixe dans le quartier
  const SOLEIL = unite([S.L[0] * U0[0] + S.L[1] * W0[0], S.L[0] * U0[1] + S.L[1] * W0[1], S.L[2]]);
  const repere = L => { const r = unite(vect([0, 0, 1], L)); return [r, vect(L, r)]; };
  function lumiere(L, R, c, D) { const [r, u] = repere(L); return new Float32Array([r[0] / R, u[0] / R, -L[0] / D, 0, r[1] / R, u[1] / R, -L[1] / D, 0, r[2] / R, u[2] / R, -L[2] / D, 0, -scal(r, c) / R, -scal(u, c) / R, scal(L, c) / D, 1]); }
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

  // ---------- moteur ----------
  function creer(toile, o = {}) {
    const g = toile.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.garder, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !o.force });
    if (!g) return null;
    const info = g.getExtension('WEBGL_debug_renderer_info'), carte = info ? String(g.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''; if (!o.force && /swiftshader|llvmpipe|software|basic render/i.test(carte)) return null;
    const reels = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float');
    const programme = (vs, fs) => { const p = g.createProgram(), u = {}; for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x); }
      g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p)); for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); } return { p, u }; };
    const P = { face: programme(V_FACE, F_FACE), vide: programme(V_FACE, F_VIDE), haut: programme(V_FACE, F_HAUT), plat: programme(V_PLAT, F_PLAT), sol: programme(V_SOL, F_SOL), arete: programme(V_ARETE, F_ARETE), cube: programme(V_CUBE, F_FACE), cubeVide: programme(V_CUBE, F_VIDE), cubeHaut: programme(V_CUBE, F_HAUT), copie: programme(V_PLEIN, F_COPIE) };
    const D = geometrie(), F = g.FLOAT, B = g.UNSIGNED_BYTE;
    const tampon = (d, cible = g.ARRAY_BUFFER) => { const b = g.createBuffer(); g.bindBuffer(cible, b); g.bufferData(cible, d, g.STATIC_DRAW); return b; };
    const maille = T => { const va = g.createVertexArray(); g.bindVertexArray(va); tampon(new Uint8Array(T.v, 0, T.n * 40)); const c = [[0, 3, F, false, 0], [1, 3, g.BYTE, true, 12], [2, 4, B, true, 16], [3, 4, B, true, 20], [4, 3, F, false, 24], [5, 1, F, false, 36]]; for (const [i, n, t, m, d] of c) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, m, 40, d); } tampon(T.I.subarray(0, T.m), g.ELEMENT_ARRAY_BUFFER); g.bindVertexArray(null); return { va, n: T.m }; };
    const instances = (d, pas, champs) => { const va = g.createVertexArray(); g.bindVertexArray(va); tampon(d); champs.forEach(([n, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, F, false, pas * 4, o * 4); g.vertexAttribDivisor(i, 1); }); g.bindVertexArray(null); return { va, n: d.length / pas, pas }; };
    const L = { bati: maille(D.bati), hauts: maille(D.hauts), fond: maille(D.fond), zones: maille(D.zones) }, CS = [[4, 0], [4, 4], [4, 8], [3, 12]], CA = [[3, 0], [3, 3], [4, 6], [4, 10], [4, 14], [3, 18]];
    L.sol = instances(D.sol, 15, CS); L.aretes = instances(D.ar, 21, CA); const vide = g.createVertexArray();
    const triangles = (D.bati.m + D.fond.m) / 3;
    const texture = (w, h, i, f, t, filtre, comparer) => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, i, w, h, 0, f, t, null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, filtre); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filtre === g.LINEAR_MIPMAP_LINEAR ? g.LINEAR : filtre); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); if (comparer) g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); return x; };
    const cible = (c, p) => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); if (c) g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, c, 0); else { g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); } if (p) g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, p, 0); return f; };
    // qualité : taille des cartes d'ombre et de hauteurs
    let q = null; const RH = 420;
    function qualite(n) { if (q && q.n === n) return; if (q) { [q.to, q.th, q.tp].forEach(t => t && g.deleteTexture(t)); [q.fo, q.fh].forEach(f => f && g.deleteFramebuffer(f)); }
      const to = [1024, 2048, 4096][n], nh = [0, 1024, 2048][n]; q = { n, to: null, TO: Math.min(to, g.getParameter(g.MAX_TEXTURE_SIZE)), NH: reels ? nh : 0, cle: '' }; q.to = texture(q.TO, q.TO, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, g.LINEAR, true); q.fo = cible(null, q.to);
      if (q.NH) { q.th = texture(q.NH, q.NH, g.R16F, g.RED, g.HALF_FLOAT, g.LINEAR_MIPMAP_LINEAR); q.tp = texture(q.NH, q.NH, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, g.NEAREST); q.fh = cible(q.th, q.tp); } }
    qualite(o.qualite ?? 2);
    let accu = null;
    function preparerAccu(w, h) { if (accu && accu.w === w && accu.h === h) return; if (accu) { [accu.c, accu.p, accu.a].forEach(t => g.deleteTexture(t)); [accu.fc, accu.fa].forEach(f => g.deleteFramebuffer(f)); } const c = texture(w, h, g.RGBA8, g.RGBA, B, g.NEAREST), p = texture(w, h, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, g.NEAREST), a = texture(w, h, g.RGBA16F, g.RGBA, g.HALF_FLOAT, g.NEAREST); accu = { w, h, c, p, a, fc: cible(c, p), fa: cible(a), n: 0, poids: 0 }; }
    const tableG = new Float32Array(GROUPES.N * 2);
    { const f = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], T = []; for (const n of f) { const a = n[2] ? [1, 0, 0] : [-n[1], n[0], 0], b = vect(n, a), c = (x, y) => [0, 1, 2].map(i => (n[i] + a[i] * x + b[i] * y) * 0.5 + (i === 2 ? 0.5 : 0)); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) T.push(...c(x, y), ...n); }
      const va = g.createVertexArray(), l = cubes(); g.bindVertexArray(va); tampon(new Float32Array(T)); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, F, false, 24, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, F, false, 24, 12); tampon(l); [[2, 4, 0], [3, 4, 4], [5, 2, 8], [4, 3, 10]].forEach(([i, n, d]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, F, false, 52, d * 4); g.vertexAttribDivisor(i, 1); }); g.bindVertexArray(null); L.cubes = { va, n: l.length / 13 }; }

    const lier = (p, e) => { g.useProgram(p.p); g.uniform4fv(p.u.onde, e.onde); g.uniform2fv(p.u.G, tableG); if (p.u.coupe) g.uniform2f(p.u.coupe, coupe(e.tri || 0), 0); if (p.u.tri) g.uniform1f(p.u.tri, e.tri || 0); };
    const lots = (e, hauteurs) => { if (hauteurs) { g.bindVertexArray(L.hauts.va); g.drawElements(g.TRIANGLES, L.hauts.n, g.UNSIGNED_INT, 0); } g.bindVertexArray(L.bati.va); g.drawElements(g.TRIANGLES, L.bati.n, g.UNSIGNED_INT, 0); };
    const dessinCubes = (p, e, M) => { if (!(e.tri > 0)) return; lier(p, e); g.uniformMatrix4fv(p.u.M, false, M); g.bindVertexArray(L.cubes.va); g.drawArraysInstanced(g.TRIANGLES, 0, 36, L.cubes.n); };
    function cartes(e, cam, L0, cle) {   // ombre du soleil et hauteurs : refaites seulement si la géométrie, le cadre ou le soleil bouge
      const R = [170, 300, 520, 900].find(r => r >= Math.hypot(cam.W, cam.H / Math.max(cam.s, 0.3)) / 2 + 25) || 900, [rx, ry] = repere(L0), pas = 2 * R / q.TO, c0 = [e.cam.x, e.cam.y, 0], a = Math.round(scal(rx, c0) / pas) * pas, b = Math.round(scal(ry, c0) / pas) * pas, c = [0, 1, 2].map(i => rx[i] * a + ry[i] * b), Dp = R + 260; q.Ms = lumiere(L0, R, c, Dp); q.pas = pas; q.Dp = Dp; q.R = R;
      const k = cle + '|' + R + '|' + a.toFixed(2) + '|' + b.toFixed(2); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.BLEND);
      if (k !== q.cle) { q.cle = k; g.bindFramebuffer(g.FRAMEBUFFER, q.fo); g.viewport(0, 0, q.TO, q.TO); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2); lier(P.vide, e); g.uniformMatrix4fv(P.vide.u.M, false, q.Ms); lots(e); dessinCubes(P.cubeVide, e, q.Ms); g.disable(g.POLYGON_OFFSET_FILL); }
      if (q.NH && cle.split('#')[0] !== q.cleH) { q.cleH = cle.split('#')[0]; const Mh = new Float32Array([1 / RH, 0, 0, 0, 0, 1 / RH, 0, 0, 0, 0, -1 / 200, 0, 0, 0, 0, 1]); g.bindFramebuffer(g.FRAMEBUFFER, q.fh); g.viewport(0, 0, q.NH, q.NH); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); lier(P.haut, e); g.uniformMatrix4fv(P.haut.u.M, false, Mh); g.bindVertexArray(L.hauts.va); g.drawElements(g.TRIANGLES, L.hauts.n, g.UNSIGNED_INT, 0); g.bindVertexArray(L.bati.va); g.drawElements(g.TRIANGLES, D.nQuartier, g.UNSIGNED_INT, 0); dessinCubes(P.cubeHaut, e, Mh); g.bindTexture(g.TEXTURE_2D, q.th); g.generateMipmap(g.TEXTURE_2D); }
    }
    function eclairage(p, e, L0, graine, repos) { const u = p.u; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, q.to); g.uniform1i(u.o, 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, q.th || null); g.uniform1i(u.H, 1);
      g.uniformMatrix4fv(u.Ms, false, q.Ms); g.uniform3fv(u.Ls, L0); g.uniform3f(u.zoneH, 0, 0, RH); g.uniform2f(u.biais, q.pas * 0.75 + 0.008, (q.pas * 0.6 + 0.02) / (2 * q.Dp)); g.uniform1f(u.graine, graine); g.uniform1f(u.flou, repos ? 0 : 0.42 / (2 * q.R)); g.uniform1f(u.avecCiel, q.NH ? 1 : 0); g.uniform1f(u.lod0, q.NH ? Math.log2((e.ao || AO)[3] * q.NH / (2 * RH)) : 0);
      g.uniform4fv(u.ao, e.ao || AO); g.uniform1i(u.pasCiel, q.n > 1 ? 6 : 4); g.uniform1f(u.trame, 2); g.uniform1f(u.expo, S.expo); g.uniform1f(u.voile, e.voile ?? 0); g.uniform4fv(u.lum, [S.soleil, S.ciel, S.rebond, S.plat]); g.uniform4fv(u.foyer, Q.projet.foyer); g.uniform3fv(u.teinteS, S.teinteS); g.uniform3fv(u.teinteC, S.teinteC); g.uniform3fv(u.papier, lin(S.fond)); g.uniform3fv(u.raye, S.raye); }
    function passe(e, cam, w, h, L0, graine, repos, jx, jy) {
      const M = cam.M.slice(); M[12] += jx * 2 / w; M[13] += jy * 2 / h; const mpx = cam.W / w, u = w / 2560;
      g.enable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      // sol : ordre du peintre, à la cote 0
      g.depthFunc(g.ALWAYS); g.depthMask(true); lier(P.plat, e); eclairage(P.plat, e, L0, graine, repos); g.uniformMatrix4fv(P.plat.u.M, false, M); g.uniform1f(P.plat.u.z, 0); g.uniform1f(P.plat.u.nu, 0); g.bindVertexArray(L.fond.va); g.drawElements(g.TRIANGLES, L.fond.n, g.UNSIGNED_INT, 0);
      const lignes = z => { lier(P.sol, e); const s = P.sol.u; g.uniformMatrix4fv(s.M, false, M); g.uniform1f(s.z, z); g.uniform1f(s.mpx, mpx); g.uniform1f(s.ptpx, e.ptpx); g.uniform1f(s.marge, 1.5 / Math.max(cam.s, 0.4)); g.uniform2f(s.site, 0, 0); g.uniform1f(s.part, 1); };
      const dessus = ([, i, j]) => { g.bindVertexArray(L.dessus.va); g.bindBuffer(g.ARRAY_BUFFER, L.dessus.b); CS.forEach(([n, o], k) => g.vertexAttribPointer(k, n, F, false, 60, (i * 15 + o) * 4)); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, j - i); };
      lignes(0); g.uniform1f(P.sol.u.bord, 0); g.uniform1f(P.sol.u.rayon, 0); g.bindVertexArray(L.sol.va); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, L.sol.n);
      // volumes
      g.depthFunc(g.LEQUAL); g.disable(g.BLEND); lier(P.face, e); eclairage(P.face, e, L0, graine, repos); g.uniformMatrix4fv(P.face.u.M, false, M); lots(e);
      if (e.tri > 0) { lier(P.cube, e); eclairage(P.cube, e, L0, graine, repos); g.uniformMatrix4fv(P.cube.u.M, false, M); g.bindVertexArray(L.cubes.va); g.drawArraysInstanced(g.TRIANGLES, 0, 36, L.cubes.n); }
      g.enable(g.BLEND); g.depthMask(false); lier(P.arete, e); const a = P.arete.u; g.uniformMatrix4fv(a.M, false, M); g.uniform2f(a.T, w, h); g.uniform1f(a.ptpx, e.ptpx); g.uniform1f(a.u, Math.max(u, 0.4) * 1.0); g.uniform1f(a.prof, 1 / cam.Z); g.bindVertexArray(L.aretes.va); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, L.aretes.n);
      // éléments de la carte, juste au-dessus des toits à plat et derrière les volumes
      for (const s of D.suites) { const [sorte, i, j, toujours] = s; if (sorte === 'z') { lier(P.plat, e); g.uniformMatrix4fv(P.plat.u.M, false, M); g.uniform1f(P.plat.u.z, 1); g.uniform1f(P.plat.u.nu, 1); g.bindVertexArray(L.zones.va); g.drawElements(g.TRIANGLES, j - i, g.UNSIGNED_INT, i * 4); }
        else { lignes(1); g.uniform1f(P.sol.u.bord, toujours ? 0 : 14); g.uniform1f(P.sol.u.rayon, e.rayon ?? 5000); g.uniform1f(P.sol.u.portee, e.portee || 0); dessus(s); } }
      // périmètre du site derrière les volumes : en trait atténué, le temps de reconnaître le terrain
      if (e.trace > 0.004) { g.depthFunc(g.GREATER); lignes(1); g.uniform1f(P.sol.u.bord, 0); g.uniform1f(P.sol.u.part, 0.5 * e.trace); dessus(D.suites[D.suites.length - 1]); g.depthFunc(g.LEQUAL); }
      g.depthMask(true); g.disable(g.BLEND); g.bindVertexArray(null);
    }
    // tampon des lignes du dessus : gardé pour en dessiner des parties
    { const va = g.createVertexArray(); g.bindVertexArray(va); const b = tampon(D.dessus); CS.forEach(([n, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, F, false, 60, o * 4); g.vertexAttribDivisor(i, 1); }); g.bindVertexArray(null); L.dessus = { va, b, n: D.dessus.length / 15 }; }

    // e : { cam, cadre: [x, y, l, h] en pixels de la toile, onde: [ax, ay, position, largeur], groupes: {nom: [présence, rouge]}, ptpx, rayon, voile, tri }
    const cleGeo = e => [e.onde.map(v => v.toFixed(2)), Array.from(tableG.subarray(0, 30), v => v.toFixed(3)), (e.tri || 0).toFixed(4)].join();
    function table(e) { tableG.fill(0); for (const [k, i] of Object.entries(GROUPES)) if (k !== 'N' && k !== 'volume') { const v = e.groupes[k]; tableG[i * 2] = v === undefined ? 1 : Array.isArray(v) ? v[0] : v; tableG[i * 2 + 1] = Array.isArray(v) ? v[1] : 0; } (e.groupes.volumes || []).forEach((v, i) => { tableG[(GROUPES.volume + i) * 2] = v; }); }
    const place = (e, H) => [Math.round(e.cadre[0]), H - Math.round(e.cadre[1] + e.cadre[3]), Math.round(e.cadre[2]), Math.round(e.cadre[3])];
    function dessine(e) {   // une image en mouvement, directement à l'écran
      const W = toile.width, H = toile.height, [x, y, w, h] = place(e, H), cam = camera(e.cam, w / h); table(e); cartes(e, cam, SOLEIL, cleGeo(e)); if (accu) accu.n = 0;
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.viewport(0, 0, W, H); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.viewport(x, y, w, h); g.enable(g.SCISSOR_TEST); g.scissor(x, y, w, h); passe(e, cam, w, h, SOLEIL, 0.5, false, 0, 0); g.disable(g.SCISSOR_TEST); return cam;
    }
    function affine(e, N) {   // une passe de plus au repos : lissage, ombres douces. Rend vrai quand l'image est finie
      if (!reels) return true; const W = toile.width, H = toile.height, [x, y, w, h] = place(e, H); preparerAccu(w, h); table(e); const etat = cleGeo(e) + JSON.stringify([e.cam, e.ptpx, e.rayon, e.portee, e.trace, e.voile, x, y, Array.from(tableG.subarray(30), v => +v.toFixed(3))]); if (accu.etat !== etat) { accu.etat = etat; accu.n = 0; } if (accu.n >= N) return true; const cam = camera(e.cam, w / h), i = accu.n;
      const a1 = unite(vect(SOLEIL, [0, 0, 1])), a2 = vect(SOLEIL, a1), r = S.douceur * Math.sqrt(halton(i + 1, 5)), an = halton(i + 1, 7) * 6.2832, L0 = i ? unite(SOLEIL.map((v, k) => v + a1[k] * r * Math.cos(an) + a2[k] * r * Math.sin(an))) : SOLEIL;
      cartes(e, cam, L0, cleGeo(e) + '#' + i); g.bindFramebuffer(g.FRAMEBUFFER, accu.fc); g.viewport(0, 0, w, h); g.clear(g.DEPTH_BUFFER_BIT); passe(e, cam, w, h, L0, i ? halton(i, 2) : 0.5, i > 0, i ? halton(i + 1, 2) - 0.5 : 0, i ? halton(i + 1, 3) - 0.5 : 0);
      const poids = i ? 1 : 2, copier = k => { g.useProgram(P.copie.p); g.uniform1i(P.copie.u.t, 0); g.uniform1f(P.copie.u.k, k); g.bindVertexArray(vide); g.drawArrays(g.TRIANGLES, 0, 3); };
      g.disable(g.DEPTH_TEST); g.bindFramebuffer(g.FRAMEBUFFER, accu.fa); g.viewport(0, 0, w, h); if (!i) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); accu.poids = 0; } g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, accu.c); copier(poids); accu.poids += poids; g.disable(g.BLEND); accu.n++;
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.disable(g.SCISSOR_TEST); g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.viewport(x, y, w, h); g.bindTexture(g.TEXTURE_2D, accu.a); copier(1 / accu.poids); g.enable(g.DEPTH_TEST); return accu.n >= N;
    }
    return { gl: g, carte, triangles, dessine, affine, qualite, camera, D };
  }
  return { creer, camera, GROUPES, auTerrain, T };
})();
