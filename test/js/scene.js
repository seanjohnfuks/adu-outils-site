// ---------------------------------------------------------------------
// SCÈNE DU PORTAIL : un vrai quartier (Croix de Chavaux, Montreuil) et le projet fictif « Les Ateliers Kléber », exemple commun des outils.
// La même géométrie est à la fois la carte (tout à plat, couleurs du fond de Cartes) et l'axonométrie (volumes, lumière d'Axonométries).
// Une image ne dépend que de l'état reçu : toute transition peut s'interrompre, repartir ou revenir sans saut.
// Rien ne se redessine quand rien ne bouge. À l'arrivée, la souris ne fait que mêler des images préparées une fois (la pile) : ni son mouvement ni son arrêt ne redessinent la ville.
// WebGL 2, sans bibliothèque. Repère : mètres, x vers l'est, y vers le nord, z vers le haut.
// ---------------------------------------------------------------------
const SCENE = (() => {
  const Q = QUARTIER, AMB = AMBIANCE, S0 = Q.projet.style, S = { ...S0, ...AMB.style }, RAD = Math.PI / 180;
  const oct = h => { const t = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(t.slice(i, i + 2), 16)); };
  const TEINTES0 = P => new Float32Array(['sol', 'bati', 'equip', 'trait', 'veg', 'eau', 'route'].flatMap(k => oct(P[k]).map(v => v / 255)));
  const oct1 = c => c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)), lin = h => oct(h).map(v => (v / 255) ** 2.2), un = h => oct(h).map(v => v / 255);
  const unite = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], scal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // Fond de carte : les couleurs du nouveau dessin de Cartes (PLAN_ADU.proche)
  const PLAN0 = { sol: '#F8F6F3', bati: '#DAD5CD', equip: '#D3CDC4', trait: '#B8B0A6', veg: '#ECEBE2', eau: '#DDE3E6', route: '#FFFFFF' }, PLAN = { ...PLAN0, ...AMB.plan };   // PLAN0 : couleurs exactes de Cartes, reprises dans la diapositive finie. PLAN : celles de la scène
  const TEINTES = [TEINTES0(PLAN), TEINTES0(PLAN0)];
  const PALE = un(AMB.maquette.papier), PAPIER = lin(S.fond), MAQUETTE = AMB.maquette.lumiere, RELIEF = AMB.maquette.aplati, PAPIER_TRAIT = AMB.maquette.traits;   // le quartier autour des maquettes : papier, hauteur retirée, traits effacés
  const GROUPES = { quartier: 0, demoli1: 1, demoli2: 2, commerces: 3, volume: 4, arbres1: 12, arbres2: 13, arbres3: 14, sol1: 15, sol2: 16, sol3: 17, fond: 18, voies: 19, bande: 20, qpv: 21, bus1: 22, bus2: 23, bus3: 24, metro: 25, site: 26, siteplein: 27, parcelles: 28, terrain: 29, N: 30 };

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

  const STYLE3D = { ...VOLUMES.styleA('detail', 3), ...AMB.style };
  const SOLS = {}; for (const k of ['ilot', 'pelouse', 'eau', 'chemin', 'site']) if (S0[k]) SOLS[S0[k].replace('#', '').toLowerCase()] = S[k] || S0[k];   // sols du projet : la couleur du même sol dans l'ambiance
  function geometrie() {
    const G = GROUPES, bati = new Tas(240000), hauts = new Tas(4000), fond = new Tas(20000), zones = new Tas(4000), ar = new Aretes(), sol = new Sol();
    const cPlan = { mp: oct(PLAN.trait), tp: oct(PLAN.bati), mv: oct(S.ctx), tv: oct(S.ctxT) }, tP = oct(PLAN.trait), tV = oct('#aaa198');
    for (const [L, coins] of [[batiments(Q.bat.pres, 0.1), true], [batiments(Q.bat.loin, 0.25), false]]) for (const b of L) { const c = centre(b.A[0]), h = b.h || 0.5; bati.prisme(b.A, h, { ...cPlan, centre: c }, G.quartier); ar.contour(b.A, h, [...c, h], G.quartier, tP, tV, coins); }
    const clair = (h, t) => oct(h).map(v => Math.round(v + (255 - v) * t));
    for (const b of Q.existants) { const c = centre(b.l[0]), h = b.h || 0.5, g = b.c ? G.commerces : b.ph === 1 ? G.demoli1 : G.demoli2; bati.prisme(b.l, h, b.c ? { ...cPlan, mv: clair(b.c, 0.78), tv: clair(b.c, 0.25), centre: c } : { ...cPlan, centre: c }, g); ar.contour(b.l, h, [...c, h], g, tP, b.c ? oct('#a86a10') : tV, true); }
    const nul = [0, 0, 0], nQuartier = bati.m;   // volumes simples du quartier : seuls lus par la carte des hauteurs
    // projet : façades dessinées par Axonométries
    Q.projet.volumes.forEach((v, i) => { const m = new VOLUMES.MailleBatiment(), St = STYLE3D, c = centre(v.B.l), h = v.h + 0.6, g = G.volume + i; for (let k = 0; k < v.B.ys.length - 1; k++) m.batiment(v.B, VOLUMES.matieresBatiment(St, v.c, {}), 0, [k, k + 1]); bati.maille(m, null, ...c, h, g);
      for (const [a, b, z, d, e, f, s] of m.traits) ar.trait([a, b, z], [d, e, f], [...c, h], g, oct1(s.c), 0, oct1(s.c), s.a ?? 1, s.w, s.w, s.b ?? 0.14);
      hauts.prisme([v.B.l, ...v.B.t], v.B.ys[v.B.ys.length - 1], { ...cPlan, centre: c }, g); });
    Q.projet.arbres.forEach(([x, y, s, ph], i) => { const m = new VOLUMES.MailleBatiment(), St = STYLE3D; m.arbre(x, y, 0.2, s, St, i + 1); bati.maille(m, null, x, y, -1, G.arbres1 + ph - 1);
      const R = Array.from({ length: 8 }, (_, k) => [x + Math.cos(k * 0.7854) * 1.9 * s, y + Math.sin(k * 0.7854) * 1.9 * s]); hauts.plat([R], 4.6 * s, nul, nul, x, y, -1, G.arbres1 + ph - 1); });
    // sol, dans l'ordre du peintre
    const f = (R, cp, ap, cv, av, g) => { const d = fond.n; fond.plat(R, 0, cp, cv, 0, 0, 0, g, ap, av); return d; };
    const grand = 4000; f([[[-grand, -grand], [grand, -grand], [grand, grand], [-grand, grand]]], oct(PLAN.sol), 255, oct(S.rue), 255, G.fond);
    for (const [k, c] of [['veg', PLAN.veg], ['eau', PLAN.eau], ['equip', PLAN.equip]]) for (const R of surfaces(Q.plan[k], 0.25)) f(R, oct(c), 255, oct(k === 'eau' ? S.eau : S.rue), 0, G.fond);
    for (const R of surfaces(Q.ilots, 0.1)) { f(R, oct(PLAN.sol), 0, oct(S.parcelle), 255, G.fond); for (const r of R) sol.ligne(r, true, 0, 0.8, 0, G.parcelles, S.bordP, 0, 0.9); }
    for (const l of lecteur(Q.parcelles).lignes(0.1)) sol.ligne(l, false, 0, 0.8, 0, G.parcelles, S.bordP, 0, 0.55);
    const sousPhoto = fond.m; f([Q.projet.site], oct(PLAN.sol), 0, oct(S.site), 255, G.terrain);
    for (const [ph, , c, ...t] of Q.projet.sol) f([[[t[0], t[1]], [t[2], t[3]], [t[4], t[5]]]], nul, 0, oct(SOLS[c.toLowerCase()] || c), 255, G.sol1 + ph - 1);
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
    const suite = (sorte, f, toujours = false, reseau = false) => { const a = sorte === 'z' ? zones.m : dessus.t.length / 15; f(); const b = sorte === 'z' ? zones.m : dessus.t.length / 15; suites.push([sorte, a, b, toujours, reseau]); };
    const plein = (it, g, av = 0) => suite('z', () => zones.plat(it.a.map(paires), 0, oct(it.f[0]), oct(it.f[0]), 0, 0, 0, g, Math.round((it.f[1] ?? 1) * 255), Math.round(av * 255)));
    const trace = (it, t, g, av = 0, A = it.a) => suite('l', () => { for (const a of A) dessus.ligne(paires(it.z ? a : sorti(a)), !!it.z, t[1], 0, t[3] ? 1 : 0, g, t[0], t[2], av); }, false, av > 0 && t === it.l);
    for (const it of dans('Bande de 300 m autour des QPV')) { if (it.f) plein(it, G.bande); if (it.l) trace(it, it.l, G.bande); }
    for (const it of dans('QPV')) { if (it.f) plein(it, G.qpv); if (it.l) trace(it, it.l, G.qpv); }
    dans('Bus – tracés').forEach((it, i) => { trace(it, it.b, G.bus1 + i, 1, it.ba || it.a); trace(it, it.l, G.bus1 + i, 1); });
    for (const it of dans('Métro – tracés')) { trace(it, it.b, G.metro, 1, it.ba || it.a); trace(it, it.l, G.metro, 1); }
    const [filet, plan] = dans('Périmètre du site'), P = Q.projet.site; suite('l', () => dessus.ligne(P, true, filet.l[1], 0, 0, G.siteplein, 'FFFFFF', 1, 0), true); suite('z', () => zones.plat([P], 0, oct(plan.f[0]), oct(plan.f[0]), 0, 0, 0, G.siteplein, Math.round(plan.f[1] * 255), 0)); suite('l', () => dessus.ligne(P, true, plan.l[1], 0, 0, G.site, plan.l[0], 1, 1, 0.42), true);
    return { nQuartier, sousPhoto, bati, hauts, fond, zones, ar: new Float32Array(ar.t), sol: new Float32Array(sol.t), dessus: new Float32Array(dessus.t), suites };
  }

  // ---------- nuanceurs ----------
  const COMMUN = `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler2DArray;
uniform highp sampler2D champ; uniform vec3 zoneC; uniform float monde, crue; uniform vec2 G[${GROUPES.N}]; uniform float efface; uniform vec3 pale;   // efface : part de la ville devenue maquette de papier
float alea(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float doux(float t) { t = clamp(t, 0., 1.); return t * t * (3. - 2. * t); }
float part(vec2 p) { return crue >= 0. ? crue : textureLod(champ, (p - zoneC.xy) * zoneC.z, 0.).r; }   // part de ville à cet endroit (js/champ.js). crue : la même partout, pour les images préparées d'avance
float pousse(vec2 p) { return smoothstep(.06, .66, part(p)); }   // hauteur des immeubles
float enPapier(vec2 p) { return efface * smoothstep(.3, .85, part(p)); }   // le papier cède la place aux couleurs de la carte dès que la ville s'abaisse : jamais une image vide entre les deux
float leveSol(vec2 p) { return monde >= 0. ? monde : part(p); }   // ce qui se dessine. 0 : la carte, 1 : la ville`;
  const PLACE = `
vec3 place(vec3 p, vec3 b, float g, out float r) {   // r : part « à démolir »
  vec2 a = G[int(g + .5)]; float h = g > 3.5 && g < 11.5 ? fract(g * .618) : alea(b.xy), l = monde > .5 ? pousse(b.xy) : monde; r = a.y;
  if (b.z < 0.) { float s = doux(a.x * 1.7 - h * .7) * l; return vec3(b.xy + (p.xy - b.xy) * s, p.z * s); }
  if (g < .5) p.z -= b.z * mix(.985, ${RELIEF.toFixed(2)}, smoothstep(90., 190., abs(dot(b.xy - vec2(${EQUATION.AXE[0].toFixed(3)}, ${EQUATION.AXE[1].toFixed(3)}), vec2(${EQUATION.AXE[2].toFixed(5)}, ${EQUATION.AXE[3].toFixed(5)}))))) * efface; float e = doux(a.x * 1.4 - h * .4); p.z -= (b.z - .5) * (1. - l) + (b.z + 2.) * (1. - e); return p;
}`;
  const LUMIERE = `
uniform mat4 Ms; uniform vec3 Ls; uniform sampler2DShadow o; uniform sampler2D H; uniform vec3 zoneH; uniform vec2 biais; uniform vec4 ao; uniform ivec2 pasCiel; uniform float graine, flou, avecCiel, lod0, trame, expo, voile; uniform vec4 lum, foyer; uniform vec3 teinteS, teinteC, papier, raye; uniform float econome; uniform vec2 vise; float allume = 0.;   // econome : sous cette part de ville, l'endroit ne se voit pas, sa lumière n'est pas calculée
float ombre(vec3 p) { vec3 u = (Ms * vec4(p, 1.)).xyz * .5 + .5; if (any(lessThan(u.xy, vec2(0.))) || any(greaterThan(u.xy, vec2(1.)))) return 1.; u.z -= biais.y;
  if (flou <= 0.) return texture(o, u); float s = 0.; for (int i = 0; i < 6; i++) { float a = float(i) * 2.399963 + .7, d = flou * sqrt((float(i) + .5) / 6.); s += texture(o, vec3(u.xy + vec2(cos(a), sin(a)) * d, u.z)); } return s / 6.; }
float haut(vec2 q, float l) { return textureLod(H, (q - zoneH.xy) / (2. * zoneH.z) + .5, l).r; }
// Part du ciel visible, lue dans la carte des hauteurs : pasCiel.x directions, pasCiel.y distances. Même calcul en mouvement et au repos.
float ciel(vec3 p, vec3 n) {
  if (avecCiel < .5) return .42 + .42 * n.z;
  bool plat = n.z > .5; float s = 0., nd = float(pasCiel.x); vec2 q0 = p.xy + n.xy * .4;
  for (int i = 0; i < 8; i++) { if (i >= pasCiel.x) break; float a = (float(i) + graine) * 6.2831853 / nd; vec2 d = vec2(cos(a), sin(a)); float c = dot(d, n.xy); if (!plat && c <= .04) continue; float t = 0., r = ao.x * (.8 + .4 * fract(graine * 7.3));
    for (int j = 0; j < 6; j++) { if (j >= pasCiel.y) break; t = max(t, (haut(q0 + d * r, max(0., log2(r) + lod0)) - p.z) / r); r *= ao.z; } t *= ao.y;
    if (plat) s += 1. / (1. + t * t); else { float al = atan(t); s += c * (.7853982 - al * .5 - sin(2. * al) * .25); } }
  return plat ? 1.06 * s / nd : 2. * s / nd;
}
vec3 eclaire(vec3 a, vec3 p, vec3 n, float feuille) {
  if (econome > 0. && textureLod(champ, (p.xy + vise * p.z - zoneC.xy) * zoneC.z, 0.).r < econome) return a;
  a = pow(a, vec3(2.2)); float nl = dot(n, Ls), s = nl <= 0. ? 0. : nl * ombre(p + n * (biais.x + biais.x * 2.4 * (1. - nl))), k = feuille > .97 ? .36 + .40 * n.z : mix(ciel(p, n), .36 + .40 * n.z, max(feuille, smoothstep(zoneH.z * .78, zoneH.z * .96, max(abs(p.x - zoneH.x), abs(p.y - zoneH.y)))));   // au bord de la carte des hauteurs, ciel moyen
  vec3 e = lum.x * s * teinteS + lum.y * k * teinteC + lum.z * (.5 - .5 * n.z) + lum.w; e = mix(e, e * .25 + vec3(1.), min(1., allume)); vec3 r = a * e;
  if (voile > 0.) r = mix(r, papier, voile * smoothstep(foyer.z, foyer.w, length(p.xy - foyer.xy)));
  r *= expo; r = mix(r, .82 + (1. - exp(-(r - .82) * 3.)) / 5.5, step(.82, r)); return pow(clamp(r, 0., 1.), vec3(1. / 2.2));
}`;
  // dans la diapositive finie, la carte reprend les couleurs exactes de Cartes (kPlan)
  const EXACT = `
uniform vec3 planA[7], plan0[7]; uniform float kPlan; vec3 exact(vec3 c) { if (kPlan > 0.) for (int i = 0; i < 7; i++) if (all(lessThan(abs(c - planA[i]), vec3(.003)))) return mix(c, plan0[i], kPlan); return c; }`;
  const V_FACE = COMMUN + PLACE + EXACT + `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 cp; layout(location=3) in vec4 cv; layout(location=4) in vec3 b; layout(location=5) in float g;
uniform mat4 M; invariant gl_Position; out vec3 vp, vn, vcv; flat out vec3 vcp; flat out vec4 vk;   // vk : à démolir, feuillage, lumière propre, ville
void main() { float r; vp = place(p, b, g, r); vn = n; vcp = exact(cp.rgb); vcv = cv.rgb; vk = vec4(r, b.z < 0. ? 1. : 0., 0., 1.); gl_Position = cv.a < .3 ? vec4(2., 2., 2., 1.) : M * vec4(vp, 1.); }`;
  const F_FACE = COMMUN + LUMIERE + `
in vec3 vp, vn, vcv; flat in vec3 vcp; flat in vec4 vk; out vec4 f;
void main() {
  if (monde < .5) { f = vec4(vcp, 1.); return; }
  vec3 n = normalize(vn), a = vcv; if (vk.x > 0.) { vec3 r = n.z > .5 ? (fract((vp.x + vp.y) * .7071 / trame) < .34 ? raye : vec3(.886, .537, .482)) : vec3(.945, .812, .776); a = mix(a, r, vk.x); }
  allume = vk.z * (n.z > .5 ? .62 : 1.); float ef = enPapier(vp.xy) * vk.w; vec3 c = eclaire(mix(a, pale, ef), vp, n, vk.y); f = vec4(mix(c, pale, .62 * ef), 1.);
}`;
  const F_VIDE = `#version 300 es
precision highp float; void main() { }`;
  const F_HAUT = `#version 300 es
precision highp float; in vec3 vp; flat in vec4 vk; out vec4 f; void main() { if (vp.z < 0. || (vk.y > .1 && vk.y < .97)) discard; f = vec4(vp.z, 0., 0., 1.); }`;
  // sol et zones : cp.a et cv.a sont les opacités sur la carte et en volume
  const V_PLAT = COMMUN + EXACT + `
layout(location=0) in vec3 p; layout(location=2) in vec4 cp; layout(location=3) in vec4 cv; layout(location=5) in float g; uniform mat4 M; uniform float z; out vec2 vp; flat out vec4 vcp, vcv; flat out vec2 vg;
void main() { vp = p.xy; vcp = vec4(exact(cp.rgb), cp.a); vcv = cv; vg = vec2(G[int(g + .5)].x, abs(g - ${GROUPES.fond}.) < .5 ? 1. : 0.); gl_Position = M * vec4(p.xy, z, 1.); }`;
  const F_PLAT = COMMUN + LUMIERE + `
in vec2 vp; flat in vec4 vcp, vcv; flat in vec2 vg; uniform float nu; uniform sampler2D photo, photo2; uniform vec4 zoneP, zoneP2; uniform vec3 reglP; out vec4 f;   // reglP : présence de la photo, saturation, part de blanc
void main() {
  float l = leveSol(vp), a = mix(vcp.a, vcv.a, l) * vg.x; if (a < .004) discard; if (nu > .5 || l < .5) { f = vec4(vcp.rgb * a, a); return; }
  vec3 b = vcv.rgb; bool ville = vg.y > .5;
  if (reglP.x > 0. && ville) {
    vec2 uv = (vp - zoneP.xy) * zoneP.zw, v2 = (vp - zoneP2.xy) * zoneP2.zw; float d = smoothstep(0., .06, min(min(uv.x, uv.y), min(1. - uv.x, 1. - uv.y))), d2 = smoothstep(0., .08, min(min(v2.x, v2.y), min(1. - v2.x, 1. - v2.y)));
    vec3 h = texture(photo, vec2(uv.x, 1. - uv.y)).rgb; if (d2 > 0.) h = mix(h, texture(photo2, vec2(v2.x, 1. - v2.y)).rgb, d2); h = mix(mix(vec3(dot(h, vec3(.299, .587, .114))), h, reglP.y), vec3(1.), reglP.z); b = mix(b, h, d * reglP.x);
  }
  float ef = enPapier(vp); vec3 c = mix(eclaire(mix(b, pale, ef), vec3(vp, 0.), vec3(0., 0., 1.), 0.), pale, .15 * ef); bool plan = vcp.r + vcp.g + vcp.b > .1;
  if (plan) { float w = smoothstep(.16, .56, part(vp)); if (w < 1.) c = mix(vcp.rgb * mix(vec3(.84, .82, .86), vec3(1.), ombre(vec3(vp, .05))), c, w); }   // là où la ville se lève à peine, le sol est encore celui de la carte
  f = vec4(c * a, a);
}`;
  const V_SOL = COMMUN + EXACT + `
layout(location=0) in vec4 ab; layout(location=1) in vec4 q; layout(location=2) in vec4 c; layout(location=3) in vec3 r; uniform mat4 M; uniform float z, mpx, ptpx, marge; out vec2 vq, vp; flat out vec4 vc; flat out vec4 vw; flat out vec3 vg;
void main() { vec2 d = ab.zw - ab.xy; float L = length(d); d /= L; vec2 n = vec2(-d.y, d.x); float w = max(q.x * ptpx * mix(1., r.z, leveSol(ab.xy)), q.y), e = max(w, 1.) * mpx * .5, m = e + marge * mpx; int k = gl_VertexID;
  vq = vec2((k & 1) == 0 ? -m : L + m, k < 2 ? -m : m); vp = ab.xy + d * vq.x + n * vq.y; vw = vec4(L, e, min(w, 1.), q.z > 0. ? w * mpx : 0.); vc = vec4(exact(c.rgb), c.a); vg = vec3(G[int(q.w + .5)].x, r.xy); gl_Position = M * vec4(vp, z, 1.); }`;
  const F_SOL = COMMUN + `
in vec2 vq, vp; flat in vec4 vc, vw; flat in vec3 vg; uniform vec2 site; uniform float rayon, bord, reseau, force; out vec4 f;
void main() {
  float x = clamp(vq.x, 0., vw.x), d = length(vq - vec2(x, 0.)); if (vw.w > 0.) { float u = vw.w, t = mod(vg.z + vq.x, 7. * u) - 2. * u; t = max(abs(t > 3.5 * u ? t - 7. * u : t) - 2. * u, 0.); d = length(vec2(t, vq.y)); }
  float g = max(length(vec2(dFdx(d), dFdy(d))), 1e-5), l = leveSol(vp), a = clamp((vw.y - d) / g + .5, 0., 1.) * vw.z * mix(vc.a, vg.y, l) * vg.x * force * (1. - enPapier(vp) * l);
  if (bord > 0.) a *= clamp((rayon - length(vp - site)) / bord, 0., 1.) * mix(1. - smoothstep(.2, .95, l), 1., reseau); if (a < .004) discard; f = vec4(vc.rgb * a, a);
}`;
  const V_ARETE = COMMUN + PLACE + EXACT + `
layout(location=0) in vec3 a; layout(location=1) in vec3 c; layout(location=2) in vec4 b; layout(location=3) in vec4 cp; layout(location=4) in vec4 cv; layout(location=5) in vec3 w;
uniform mat4 M; uniform vec2 T; uniform float ptpx, u, prof; out vec4 vc;
void main() { float r, l = step(.5, monde); vec3 A3 = place(a, b.xyz, b.w, r), B3 = place(c, b.xyz, b.w, r); vec4 A = M * vec4(A3, 1.), B = M * vec4(B3, 1.); vec2 d = (B.xy - A.xy) * T; float L = length(d); d = L > 0. ? d / L : vec2(1., 0.); vec2 n = vec2(-d.y, d.x);
  float e = mix(max(w.x * ptpx, .35), max(w.y * u, .2), l), o = max(e, 1.) * .5; int k = gl_VertexID; bool fin = (k & 1) == 1; vec4 P = fin ? B : A; P.xy += (n * (k < 2 ? -1. : 1.) + d * (fin ? .6 : -.6)) * o / T * 2.; P.z -= w.z * prof;
  vc = mix(vec4(exact(cp.rgb), cp.a), cv, l); if (r > 0.) vc = mix(vc, vec4(.69, .29, .235, .85), r); vc.a *= min(e, 1.) * (1. - ${PAPIER_TRAIT.toFixed(2)} * enPapier(b.xy) * l); gl_Position = vc.a < .01 ? vec4(2., 2., 2., 1.) : P; }`;
  const F_ARETE = `#version 300 es
precision highp float; in vec4 vc; out vec4 f; void main() { f = vec4(vc.rgb * vc.a, vc.a); }`;
  const V_ARBRE = COMMUN + `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float t; layout(location=3) in vec4 a; layout(location=4) in vec3 c; uniform mat4 M; uniform float boise; invariant gl_Position; out vec3 vp, vn, vcv; flat out vec3 vcp; flat out vec4 vk;
void main() { float h = alea(a.xy), s = doux(pousse(a.xy) * 1.35 - h * .35) * boise, w = h * 6.2832; mat2 R = mat2(cos(w), sin(w), -sin(w), cos(w)); vec3 q = vec3(R * p.xy * a.w, t > .5 ? p.z * a.z * .32 : a.z - a.w * 1.7 + p.z * a.w * .92); if (t < .5) q.z = max(q.z, a.z * .16);
  vp = vec3(a.xy + q.xy * s, q.z * s); vn = vec3(R * n.xy, n.z); vcv = t > .5 ? vec3(.50, .42, .36) : c * (.9 + .2 * alea(a.yx)) * (.86 + .16 * p.z); vcp = vcv; vk = vec4(0., 1., 0., 1.); gl_Position = s < .02 ? vec4(2., 2., 2., 1.) : M * vec4(vp, 1.); }`;
  // pièces des maquettes : chacune porte son numéro, sa place est lue dans une petite table (js/equation.js)
  const PIECE = `
uniform sampler2D pieces; uniform int decal;
vec3 bouge(vec3 p, int i, inout vec3 n) { vec4 a = texelFetch(pieces, ivec2(0, i), 0), b = texelFetch(pieces, ivec2(1, i), 0), c = texelFetch(pieces, ivec2(2, i), 0); float s = sin(c.w), k = cos(c.w); vec3 q = p - c.xyz; q = vec3(q.x * k + q.y * s, q.y * k - q.x * s, q.z) * b.xyz; vec3 m = vec3(n.x * k + n.y * s, n.y * k - n.x * s, n.z) / max(b.xyz, vec3(1e-4)); float w = c.w + a.w; s = sin(w); k = cos(w); n = normalize(vec3(m.x * k - m.y * s, m.x * s + m.y * k, m.z)); return vec3(q.x * k - q.y * s, q.x * s + q.y * k, q.z) + c.xyz + a.xyz; }`;
  const V_PIECE = COMMUN + PIECE + `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float q; uniform mat4 M; uniform float hauteur; invariant gl_Position; out vec3 vp, vn, vcv; flat out vec3 vcp; flat out vec4 vk;
void main() { int i = int(q + .5) + decal; if (texelFetch(pieces, ivec2(1, i), 0).w < .5) { gl_Position = vec4(2., 2., 2., 1.); vp = vn = vcv = vcp = vec3(0.); vk = vec4(0.); return; }
  vec3 m = n; vp = bouge(p, i, m); vn = m; vec4 d = texelFetch(pieces, ivec2(3, i), 0), e = texelFetch(pieces, ivec2(4, i), 0); float x = max(c.r, max(c.g, c.b)), y = min(c.r, min(c.g, c.b)), g = mix(dot(c, vec3(.3, .59, .11)), x, smoothstep(.12, .3, x - y));
  vcv = mix(c, min(vec3(1.), mix(d.rgb * (.30 + .80 * g), d.rgb * 1.06, step(.93, g))), d.a * smoothstep(.40, .62, g)); bool vitre = e.y > 0. && g < .5 && abs(n.z) < .5; if (vitre) vcv = mix(vcv, vec3(1., .86, .58), e.y);
  vcp = vcv; vk = vec4(0., e.w, vitre ? max(e.x, e.y * .95) : e.x, 0.); if (hauteur > .5) vp.z = max(0., vp.z - e.z) * (1. - smoothstep(0., 2.5, e.z)); gl_Position = M * vec4(vp, 1.); }`;
  const V_PTRAIT = COMMUN + PIECE + `
layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in float id; layout(location=3) in vec4 c; layout(location=4) in vec2 w; uniform mat4 M; uniform vec2 T; uniform float u, prof; out vec4 vc;
void main() { vec3 n = vec3(0., 0., 1.), A3 = a, B3 = b; vec4 d = vec4(0.); float ech = 1.; if (id > -.5) { int i = int(id + .5) + decal; vec4 b0 = texelFetch(pieces, ivec2(1, i), 0); if (b0.z < .06 || b0.w < .5) { gl_Position = vec4(2., 2., 2., 1.); vc = vec4(0.); return; } A3 = bouge(a, i, n); n = vec3(0., 0., 1.); B3 = bouge(b, i, n); d = texelFetch(pieces, ivec2(3, i), 0); ech = clamp(max(b0.x, b0.y) * 1.15, .3, 1.); }
  vec4 A = M * vec4(A3, 1.), B = M * vec4(B3, 1.); vec2 e = (B.xy - A.xy) * T; float L = length(e); e = L > 0. ? e / L : vec2(1., 0.); vec2 o = vec2(-e.y, e.x); float g = max(w.x * u * ech, .2), h = max(g, 1.) * .5; int k = gl_VertexID; bool fin = (k & 1) == 1; vec4 P = fin ? B : A; P.xy += (o * (k < 2 ? -1. : 1.) + e * (fin ? .6 : -.6)) * h / T * 2.; P.z -= w.y * prof;
  vc = vec4(mix(c.rgb, d.rgb * .45, d.a), c.a * min(g, 1.)); gl_Position = P; }`;
  const V_VERRE = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec4 c; uniform mat4 M; out vec4 vc; void main() { vc = c; gl_Position = M * vec4(p, 1.); }`;
  const V_PLEIN = `#version 300 es
out vec2 uv; void main() { vec2 p = vec2(gl_VertexID % 2 * 4 - 1, gl_VertexID / 2 * 4 - 1); uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const F_COPIE = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D t; uniform float k; out vec4 f; void main() { f = texture(t, uv) * k; }`;
  // Composition : la carte et la ville, dessinées du même point de vue, se superposent au pixel près. Le champ dit la part de chacune.
  // À l'arrivée, la ville est déjà dessinée à plusieurs hauteurs (pile) : quand la souris bouge, on ne fait que choisir et mêler ces images
  const F_COMPOSE = COMMUN + `
in vec2 uv; uniform sampler2D a0, a1, b0, b1; uniform sampler2DArray pile, pile2; uniform vec4 ka, kb; uniform vec2 so, sx, sy; uniform int nb; uniform vec4 kp; out vec4 f;   // ka, kb : part affinée, son poids. kp : part de la pile, étages, part et étages de la suivante
vec3 vue(sampler2D vif, sampler2D fin, vec4 k) { return k.x <= 0. ? texture(vif, uv).rgb : k.x >= 1. ? texture(fin, uv).rgb * k.y : mix(texture(vif, uv).rgb, texture(fin, uv).rgb * k.y, k.x); }
vec3 etages(sampler2DArray t, float n, float v, float me) { vec3 c = texture(t, vec3(uv, 0.)).rgb; if (me <= 0.) return c; float h = smoothstep(.06, .66, v) * n, i = min(floor(h), n - 1.); return mix(c, mix(texture(t, vec3(uv, i)).rgb, texture(t, vec3(uv, i + 1.)).rgb, h - i), me); }
void main() {
  vec2 p = so + sx * uv.x + sy * uv.y; float v = part(p), me = smoothstep(.03, .30, v); vec3 c = vec3(0.);
  if (kp.x < 1.) c = nb == 1 ? vue(a0, a1, ka) : me <= 0. ? vue(a0, a1, ka) : me >= 1. ? vue(b0, b1, kb) : mix(vue(a0, a1, ka), vue(b0, b1, kb), me);
  if (kp.x > 0.) { vec3 q = kp.z < 1. ? etages(pile, kp.y, v, me) : vec3(0.); if (kp.z > 0.) q = mix(q, etages(pile2, kp.w, v, me), kp.z); c = mix(c, q, kp.x); }
  f = vec4(c, 1.);
}`;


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
  const RH = 420;   // demi-côté de la carte des hauteurs, en mètres
  const QUALITES = [{ ombres: 1024, hauteurs: 512, ciel: [5, 3] }, { ombres: 2048, hauteurs: 1024, ciel: [8, 4] }, { ombres: 4096, hauteurs: 2048, ciel: [8, 6] }];
  function creer(toile, o = {}) {
    const g = toile.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: !!o.garder, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !o.force });
    if (!g) return null;
    const info = g.getExtension('WEBGL_debug_renderer_info'), carte = info ? String(g.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''; if (!o.force && /swiftshader|llvmpipe|software|basic render/i.test(carte)) return null;
    const reels = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float');
    const programme = (vs, fs) => { const p = g.createProgram(), u = {}; for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x); }
      g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p)); for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); } return { p, u }; };
    const P = { face: programme(V_FACE, F_FACE), vide: programme(V_FACE, F_VIDE), haut: programme(V_FACE, F_HAUT), plat: programme(V_PLAT, F_PLAT), platVide: programme(V_PLAT, F_VIDE), sol: programme(V_SOL, F_SOL), arete: programme(V_ARETE, F_ARETE), arbre: programme(V_ARBRE, F_FACE), arbreVide: programme(V_ARBRE, F_VIDE), piece: programme(V_PIECE, F_FACE), pieceVide: programme(V_PIECE, F_VIDE), pieceHaut: programme(V_PIECE, F_HAUT), pieceTrait: programme(V_PTRAIT, F_ARETE), verre: programme(V_VERRE, F_ARETE), copie: programme(V_PLEIN, F_COPIE), compose: programme(V_PLEIN, F_COMPOSE) };
    const D = geometrie(), F = g.FLOAT, B = g.UNSIGNED_BYTE;
    const tampon = (d, cible = g.ARRAY_BUFFER) => { const b = g.createBuffer(); g.bindBuffer(cible, b); g.bufferData(cible, d, g.STATIC_DRAW); return b; };
    const maille = T => { const va = g.createVertexArray(); g.bindVertexArray(va); tampon(new Uint8Array(T.v, 0, T.n * 40)); const c = [[0, 3, F, false, 0], [1, 3, g.BYTE, true, 12], [2, 4, B, true, 16], [3, 4, B, true, 20], [4, 3, F, false, 24], [5, 1, F, false, 36]]; for (const [i, n, t, m, d] of c) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, m, 40, d); } tampon(T.I.subarray(0, T.m), g.ELEMENT_ARRAY_BUFFER); g.bindVertexArray(null); return { va, n: T.m }; };
    const champs = (L, pas, div) => L.forEach(([i, n, d]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, F, false, pas * 4, d * 4); g.vertexAttribDivisor(i, div); });
    const instances = (d, pas, C, garder) => { const va = g.createVertexArray(); g.bindVertexArray(va); const b = tampon(d); champs(C.map(([n, o], i) => [i, n, o]), pas, 1); g.bindVertexArray(null); return { va, b, n: d.length / pas }; };
    const CS = [[4, 0], [4, 4], [4, 8], [3, 12]], CA = [[3, 0], [3, 3], [4, 6], [4, 10], [4, 14], [3, 18]], CT = [[3, 0], [3, 3], [1, 6], [4, 7], [2, 11]];
    const L = { bati: maille(D.bati), hauts: maille(D.hauts), fond: maille(D.fond), zones: maille(D.zones), sol: instances(D.sol, 15, CS), dessus: instances(D.dessus, 15, CS), aretes: instances(D.ar, 21, CA), traits: instances(new Float32Array(13), 13, CT) }, vide = g.createVertexArray();
    { const va = g.createVertexArray(); g.bindVertexArray(va); const b = tampon(new Float32Array(7)); champs([[0, 3, 0], [1, 4, 3]], 7, 0); g.bindVertexArray(null); L.verre = { va, b }; }
    const triangles = (D.bati.m + D.fond.m) / 3;
    const texture = (w, h, i, f, t, filtre, comparer) => { const x = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, i, w, h, 0, f, t, null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, filtre); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filtre === g.LINEAR_MIPMAP_LINEAR ? g.LINEAR : filtre); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); if (comparer) g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); return x; };
    const cible = (c, p) => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); if (c) g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, c, 0); else { g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); } if (p) g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, p, 0); return f; };
    const lire = (u, n, t, genre = g.TEXTURE_2D) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(genre, t); if (u !== undefined) g.uniform1i(u, n); };
    // qualité : finesse des ombres, de la carte des hauteurs et du calcul du ciel. Même dessin, moins de calcul
    let q = null;
    function qualite(n) { if (q && q.n === n) return; if (q) { [q.to, q.th, q.tp].forEach(t => t && g.deleteTexture(t)); [q.fo, q.fh].forEach(f => f && g.deleteFramebuffer(f)); }
      const Q0 = QUALITES[n]; q = { n, to: null, TO: Math.min(Q0.ombres, g.getParameter(g.MAX_TEXTURE_SIZE)), NH: reels ? Q0.hauteurs : 0, ciel: Q0.ciel, cle: '', Ms: new Float32Array(16), pas: 1, Dp: 1, R: 1 }; q.to = texture(q.TO, q.TO, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, g.LINEAR, true); q.fo = cible(null, q.to);
      if (q.NH) { q.th = texture(q.NH, q.NH, g.R16F, g.RED, g.HALF_FLOAT, g.LINEAR_MIPMAP_LINEAR); q.tp = texture(q.NH, q.NH, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, g.NEAREST); q.fh = cible(q.th, q.tp); } }
    qualite(o.qualite ?? 1);
    const tableG = new Float32Array(GROUPES.N * 2);

    // ---------- sol et arbres de la ville (js/sol.js), reçus après la première image ----------
    let sol = null;   // { photo, photo2, version }
    function recevoirSol(S, images) {
      const tex = i => { const t = g.createTexture(), ani = g.getExtension('EXT_texture_filter_anisotropic'); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGB8, g.RGB, B, i); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); if (ani) g.texParameterf(g.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; };
      const n = S.n, b = Uint8Array.from(atob(S.arbres), c => c.charCodeAt(0)), a = new Uint16Array(b.buffer, 0, n * 4), T = [], R = [], dedans = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; }, [V, part] = AMB.feuillage;
      for (let i = 0; i < n; i++) { const x = (a[i * 4] - 2000) / 2, y = (a[i * 4 + 1] - 2000) / 2; if (dedans(Q.projet.site, x, y)) continue; const c = [0, 1, 2].map(k => b[n * 8 + i * 3 + k]), l = (c[0] * .3 + c[1] * .59 + c[2] * .11) / 100, m = V.map((v, k) => v * (1 - part) + part * v * Math.min(1.35, Math.max(.7, l)) * (1 + (c[k] / (l * 100 || 1) - 1) * .35)); T.push(x, y, a[i * 4 + 2] / 4, a[i * 4 + 3] / 10 * 1.06, ...m); R.push(Math.hypot(x, y)); }
      // deux dessins du même arbre : fin de près, simple de loin
      const arbre = (I, J, boules, faces) => { const S1 = []; for (const [cx, cy, cz, k] of boules) for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const P = (u, v) => { const a = u / I * 6.2832, f = (v / J - .5) * Math.PI; return [Math.cos(f) * Math.cos(a), Math.cos(f) * Math.sin(a), Math.sin(f)]; }, Z = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; for (const e of j === 0 ? [0, 2, 3] : j === J - 1 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { const v = Z[e]; S1.push(cx + v[0] * k, cy + v[1] * k, cz + v[2] * k, ...v, 0); } }
        for (let i = 0; i < faces; i++) { const a = i / faces * 6.2832, b = (i + 1) / faces * 6.2832, k = .1, Z = [[Math.cos(a) * k, Math.sin(a) * k, 0], [Math.cos(b) * k, Math.sin(b) * k, 0], [Math.cos(b) * k, Math.sin(b) * k, 1], [Math.cos(a) * k, Math.sin(a) * k, 1]]; for (const e of [0, 1, 2, 0, 2, 3]) S1.push(...Z[e], Math.cos(a), Math.sin(a), 0, 1); } return new Float32Array(S1); };
      const bT = tampon(new Float32Array(T)), poser = m => { const va = g.createVertexArray(); g.bindVertexArray(va); tampon(m); champs([[0, 3, 0], [1, 3, 3], [2, 1, 6]], 7, 0); g.bindBuffer(g.ARRAY_BUFFER, bT); champs([[3, 4, 0], [4, 3, 4]], 7, 1); g.bindVertexArray(null); return { va, m: m.length / 7 }; };
      L.arbres = { R, pres: poser(arbre(8, 5, [[0, 0, .1, .78], [.42, .12, -.18, .55], [-.34, .32, -.22, .54], [-.08, -.46, -.12, .54], [.1, .16, .42, .5]], 5)), loin: poser(arbre(6, 4, [[.04, 0, .16, .80], [.30, .26, -.20, .58], [-.22, -.32, -.18, .60]], 3)) };
      sol = { photo: tex(images[0]), photo2: tex(images[1]), zones: S.zones, version: 1 };
    }
    // les arbres sont rangés du plus proche au plus loin du terrain : seul le début sert quand la vue est serrée
    const dessinArbres = (p, e, M, vue) => { const A = L.arbres, s = (e.sol ?? 1) * (1 - (e.outil || 0)) * (1 - (e.efface || 0)); if (!A || monde < .5 || s < .02) return; let n = A.R.findIndex(r => r > vue.portee); if (n < 0) n = A.R.length; if (!n) return; const m = vue.W < 420 ? A.pres : A.loin; g.uniform1f(p.u.boise, s); g.uniformMatrix4fv(p.u.M, false, M); g.bindVertexArray(m.va); g.drawArraysInstanced(g.TRIANGLES, 0, m.m, n); };

    // ---------- maquettes (js/equation.js), préparées à la première demande ----------
    let texPieces = null, nPieces = 0;
    function preparerPieces() { const E = EQUATION.pieces(), poser = d => { const va = g.createVertexArray(); g.bindVertexArray(va); tampon(d); champs([[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 1, 9]], 10, 0); g.bindVertexArray(null); return { va, n: d.length / 10 }; }; nPieces = E.n; L.pieces = poser(E.sommets); L.piecesH = poser(E.hauts); L.piecesT = instances(E.traits, 13, CT);
      texPieces = g.createTexture(); g.activeTexture(g.TEXTURE10); g.bindTexture(g.TEXTURE_2D, texPieces); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); }
    const dessinPieces = (p, e, M, l = L.pieces) => { if (!e.pieces || monde < .5) return; lire(p.u.pieces, 10, texPieces); g.uniformMatrix4fv(p.u.M, false, M); g.bindVertexArray(l.va); for (const c of e.copies) { g.uniform1i(p.u.decal, c * nPieces); g.drawArrays(g.TRIANGLES, 0, l.n); } };

    const texChamp = texture(CHAMP.N, CHAMP.N, g.R16F, g.RED, F, g.LINEAR); let versionChamp = -1;
    let econome = 0, crueFixe = -1, visee = [0, 0]; const SEUIL = 0.03;   // la part de ville où la composition commence à la montrer
    let monde = 1, crue = -1;   // monde : 0 la carte, 1 la ville, -1 la composition. crue : part de ville imposée partout, -1 : lue dans le champ
    const lier = (p, e) => { const u = p.u; g.useProgram(p.p); g.uniform1f(u.monde, monde); if (u.crue) g.uniform1f(u.crue, crue); if (u.champ) { g.uniform1i(u.champ, 2); g.uniform3fv(u.zoneC, CHAMP.zone); } if (u.G) g.uniform2fv(u.G, tableG); if (u.kPlan) { g.uniform1f(u.kPlan, e.outil || 0); g.uniform3fv(u.planA, TEINTES[0]); g.uniform3fv(u.plan0, TEINTES[1]); } if (u.efface) g.uniform1f(u.efface, e.efface || 0); if (u.pale) g.uniform3fv(u.pale, PALE); if (u.hauteur) g.uniform1f(u.hauteur, p === P.pieceHaut ? 1 : 0); };
    const batis = () => { g.bindVertexArray(L.bati.va); g.drawElements(g.TRIANGLES, L.bati.n, g.UNSIGNED_INT, 0); };
    // tout ce qui a du volume, sans couleur : ombres et profondeur
    function silhouettes(e, M, vue) { lier(P.vide, e); g.uniformMatrix4fv(P.vide.u.M, false, M); batis(); if (L.arbres && monde > .5) { lier(P.arbreVide, e); dessinArbres(P.arbreVide, e, M, vue); } if (e.pieces && monde > .5) { lier(P.pieceVide, e); dessinPieces(P.pieceVide, e, M); } }
    function cartes(e, cam, L0, cle) {   // ombre du soleil et hauteurs : refaites seulement si la géométrie, le cadre ou le soleil bouge
      const R = [170, 300, 520, 900].find(r => r >= Math.hypot(cam.W, cam.H / Math.max(cam.s, 0.3)) / 2 + 25) || 900, [rx, ry] = repere(L0), pas = 2 * R / q.TO, c0 = [e.cam.x, e.cam.y, 0], a = Math.round(scal(rx, c0) / pas) * pas, b = Math.round(scal(ry, c0) / pas) * pas, c = [0, 1, 2].map(i => rx[i] * a + ry[i] * b), Dp = R + 260; q.Ms = lumiere(L0, R, c, Dp); q.pas = pas; q.Dp = Dp; q.R = R;
      const k = cle + '|' + R + '|' + a.toFixed(2) + '|' + b.toFixed(2), vue = { W: 1e4, portee: Math.hypot(...c0) + R * 1.42 }; g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.BLEND);
      if (k !== q.cle) { q.cle = k; g.bindFramebuffer(g.FRAMEBUFFER, q.fo); g.viewport(0, 0, q.TO, q.TO); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2); silhouettes(e, q.Ms, vue); g.disable(g.POLYGON_OFFSET_FILL); }
      if (q.NH && cle.split('#')[0] !== q.cleH) { q.cleH = cle.split('#')[0]; const Mh = new Float32Array([1 / RH, 0, 0, 0, 0, 1 / RH, 0, 0, 0, 0, -1 / 200, 0, 0, 0, 0, 1]); g.bindFramebuffer(g.FRAMEBUFFER, q.fh); g.viewport(0, 0, q.NH, q.NH); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); lier(P.haut, e); g.uniformMatrix4fv(P.haut.u.M, false, Mh); g.bindVertexArray(L.hauts.va); g.drawElements(g.TRIANGLES, L.hauts.n, g.UNSIGNED_INT, 0); g.bindVertexArray(L.bati.va); g.drawElements(g.TRIANGLES, D.nQuartier, g.UNSIGNED_INT, 0); if (e.pieces) { lier(P.pieceHaut, e); dessinPieces(P.pieceHaut, e, Mh, L.piecesH); } lire(undefined, 1, q.th); g.generateMipmap(g.TEXTURE_2D); }
    }
    const EC = ['expo', 'soleil', 'ciel', 'rebond', 'plat', 'teinteS', 'teinteC'];
    function eclairage(p, e, L0, graine, repos) {
      const u = p.u, kO = e.outil || 0, kB = e.efface || 0, v = {}; for (const n of EC) { const m = (a, b, k) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * k) : a + (b - a) * k; v[n] = m(m(S[n], S0[n], kO), MAQUETTE[n] ?? S[n], kB); }   // dans la diapositive finie : la lumière exacte d'Axonométries. Sur les maquettes : un ciel plus doux
      lire(u.o, 0, q.to); lire(u.H, 1, q.th || null); g.uniform1f(u.econome, econome); g.uniform2fv(u.vise, visee); g.uniformMatrix4fv(u.Ms, false, q.Ms); g.uniform3fv(u.Ls, L0); g.uniform3f(u.zoneH, 0, 0, RH); g.uniform2f(u.biais, q.pas * 0.75 + 0.008, (q.pas * 0.6 + 0.02) / (2 * q.Dp)); g.uniform1f(u.graine, graine); g.uniform1f(u.flou, repos ? 0 : 0.42 / (2 * q.R)); g.uniform1f(u.avecCiel, q.NH ? 1 : 0); g.uniform1f(u.lod0, q.NH ? Math.log2(AO[3] * q.NH / (2 * RH)) : 0);
      g.uniform4fv(u.ao, AO); g.uniform2iv(u.pasCiel, q.ciel); g.uniform1f(u.trame, 2); g.uniform1f(u.expo, v.expo); g.uniform1f(u.voile, e.voile ?? 0); g.uniform4f(u.lum, v.soleil, v.ciel, v.rebond, v.plat); g.uniform4fv(u.foyer, Q.projet.foyer); g.uniform3fv(u.teinteS, v.teinteS); g.uniform3fv(u.teinteC, v.teinteC); g.uniform3fv(u.papier, PAPIER); g.uniform3fv(u.raye, S.raye);
    }
    // Une image d'un monde dans une cible de l x h pixels. La carte y occupe e.cadre (parts de la toile) : même cadrage à toutes les densités
    function passe(e, cam, l, h, L0, graine, repos, jx, jy) {
      const [cx, cy, cw, ch] = e.cadre, M = cam.M.slice(), tx = 2 * cx + cw - 1 + jx * 2 / l, ty = 1 - 2 * cy - ch + jy * 2 / h, w = cw * l; for (let i = 0; i < 16; i += 4) { M[i] *= cw; M[i + 1] *= ch; } M[12] += tx; M[13] += ty; const mpx = cam.W / w, u = w / 2560, ptpx = e.ptpx * l, vue = { W: cam.W, portee: Math.hypot(e.cam.x, e.cam.y) + Math.hypot(cam.W / cw, cam.H / ch / cam.s) / 2 + 40 }, ville = monde > .5;
      // d'abord la profondeur seule : ensuite, chaque pixel n'est éclairé qu'une fois
      g.enable(g.DEPTH_TEST); g.depthMask(true); g.depthFunc(g.LEQUAL); g.disable(g.BLEND); g.colorMask(false, false, false, false);
      g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1, 4); lier(P.platVide, e); g.uniformMatrix4fv(P.platVide.u.M, false, M); g.uniform1f(P.platVide.u.z, 0); g.bindVertexArray(L.fond.va); g.drawElements(g.TRIANGLES, 6, g.UNSIGNED_INT, 0); g.disable(g.POLYGON_OFFSET_FILL); silhouettes(e, M, vue);
      // sol : ordre du peintre, à la cote 0
      g.colorMask(true, true, true, true); g.depthMask(false); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      { const p = P.plat, s = p.u, kO = e.outil || 0, ph = ville && sol ? (e.sol ?? 1) * (1 - (e.efface || 0)) : 0; lier(p, e); eclairage(p, e, L0, graine, repos); lire(s.photo, 7, sol && sol.photo); lire(s.photo2, 11, sol && sol.photo2); if (sol) [['zoneP', 0], ['zoneP2', 1]].forEach(([n, i]) => { const z = sol.zones[i]; g.uniform4f(s[n], z[0], z[1], 1 / z[2], 1 / z[3]); }); g.uniform3f(s.reglP, ph, AMB.photo.saturation * (1 - kO) + .3 * kO, AMB.photo.blanc * (1 - kO) + .34 * kO);
        g.uniformMatrix4fv(s.M, false, M); g.uniform1f(s.z, 0); g.uniform1f(s.nu, 0); g.bindVertexArray(L.fond.va); const cache = ville && ph >= 1 ? D.sousPhoto : null; if (cache) { g.drawElements(g.TRIANGLES, 6, g.UNSIGNED_INT, 0); g.drawElements(g.TRIANGLES, L.fond.n - cache, g.UNSIGNED_INT, cache * 4); } else g.drawElements(g.TRIANGLES, L.fond.n, g.UNSIGNED_INT, 0); }
      const lignes = z => { lier(P.sol, e); const s = P.sol.u; g.uniformMatrix4fv(s.M, false, M); g.uniform1f(s.z, z); g.uniform1f(s.mpx, mpx); g.uniform1f(s.ptpx, ptpx); g.uniform1f(s.marge, 1.5 / Math.max(cam.s, 0.4)); g.uniform2f(s.site, 0, 0); g.uniform1f(s.force, 1); g.uniform1f(s.reseau, e.reseau || 0); g.uniform1f(s.bord, 0); g.uniform1f(s.rayon, e.rayon ?? 5000); return s; };
      const dessus = ([, i, j]) => { g.bindVertexArray(L.dessus.va); g.bindBuffer(g.ARRAY_BUFFER, L.dessus.b); CS.forEach(([n, o], k) => g.vertexAttribPointer(k, n, F, false, 60, (i * 15 + o) * 4)); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, j - i); };
      lignes(0); g.bindVertexArray(L.sol.va); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, L.sol.n);
      // volumes
      g.disable(g.BLEND); const face = p => { lier(p, e); if (p.u.o) eclairage(p, e, L0, graine, repos); }; face(P.face); g.uniformMatrix4fv(P.face.u.M, false, M); batis();
      if (ville && L.arbres) { face(P.arbre); dessinArbres(P.arbre, e, M, vue); } if (ville && e.pieces) { face(P.piece); dessinPieces(P.piece, e, M); }
      g.enable(g.BLEND); lier(P.arete, e); const a = P.arete.u; g.uniformMatrix4fv(a.M, false, M); g.uniform2f(a.T, l, h); g.uniform1f(a.ptpx, ptpx); g.uniform1f(a.u, Math.max(u, 0.4)); g.uniform1f(a.prof, 1 / cam.Z); g.bindVertexArray(L.aretes.va); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, L.aretes.n);
      if (ville && e.pieces) {
        const tr = (t, n, d) => { const s = P.pieceTrait.u; lier(P.pieceTrait, e); lire(s.pieces, 10, texPieces); g.uniform1i(s.decal, d); g.uniformMatrix4fv(s.M, false, M); g.uniform2f(s.T, l, h); g.uniform1f(s.u, Math.max(u, .4)); g.uniform1f(s.prof, 1 / cam.Z); g.bindVertexArray(t.va); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n); }, verser = (b, d) => { g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.DYNAMIC_DRAW); };
        for (const c of e.copies) tr(L.piecesT, L.piecesT.n, c * nPieces);
        if (e.verre.length) { g.useProgram(P.verre.p); g.uniformMatrix4fv(P.verre.u.M, false, M); verser(L.verre.b, e.verre); g.bindVertexArray(L.verre.va); g.drawArrays(g.TRIANGLES, 0, e.verre.length / 7); }
        if (e.traits.length) { verser(L.traits.b, e.traits); tr(L.traits, e.traits.length / 13, 0); }
      }
      // éléments de la carte, juste au-dessus des toits à plat et derrière les volumes
      for (const s of D.suites) { const [sorte, i, j, toujours] = s; if (sorte === 'z') { lier(P.plat, e); g.uniformMatrix4fv(P.plat.u.M, false, M); g.uniform1f(P.plat.u.z, 1); g.uniform1f(P.plat.u.nu, 1); g.bindVertexArray(L.zones.va); g.drawElements(g.TRIANGLES, j - i, g.UNSIGNED_INT, i * 4); } else { const v = lignes(1); g.uniform1f(v.bord, toujours ? 0 : 14); dessus(s); } }
      // à l'arrivée, les lignes de transport se devinent aussi derrière les immeubles
      if (e.reseau > 0.004 && ville) { g.depthFunc(g.GREATER); for (const s of D.suites) if (s[4]) { const v = lignes(1); g.uniform1f(v.bord, 14); g.uniform1f(v.force, e.reseau); dessus(s); } g.depthFunc(g.LEQUAL); }
      // périmètre du site derrière les volumes : en trait atténué, le temps de reconnaître le terrain
      if (e.trace > 0.004 && ville) { g.depthFunc(g.GREATER); const v = lignes(1); g.uniform1f(v.force, 0.5 * e.trace); dessus(D.suites[D.suites.length - 1]); g.depthFunc(g.LEQUAL); }
      g.depthMask(true); g.disable(g.BLEND); g.bindVertexArray(null);
    }

    // e : { cam, cadre: [x, y, l, h] en parts de la toile, groupes: {nom: [présence, rouge]}, ptpx (points de la diapositive, en part de la largeur), rayon, reseau, voile, trace, sol, efface, pieces }
    function table(e) { const G = monde > .5 && e.masque ? { ...e.groupes, ...e.masque } : e.groupes; tableG.fill(0); for (const [k, i] of Object.entries(GROUPES)) if (k !== 'N' && k !== 'volume') { const v = G[k]; tableG[i * 2] = v === undefined ? 1 : Array.isArray(v) ? v[0] : v; tableG[i * 2 + 1] = Array.isArray(v) ? v[1] : 0; } G.volumes.forEach((v, i) => { tableG[(GROUPES.volume + i) * 2] = v; }); }
    const etat = e => JSON.stringify([e.groupes, e.masque, e.bil, e.efface, e.sol, sol ? sol.version : 0, e.outil], (k, v) => typeof v === 'number' ? +v.toFixed(4) : v);
    const effacer = c => { if (!c) return; if (c.t) g.deleteTexture(c.t); [c.f, c.fm, ...(c.F || [])].forEach(x => x && g.deleteFramebuffer(x)); if (c.p) g.deleteTexture(c.p); [c.rc, c.rp].forEach(x => x && g.deleteRenderbuffer(x)); };
    // Une image vive est lissée par la carte graphique (4 points par pixel), une image au repos par ses passages
    let vive = null, brute = null; const ECH = Math.min(4, g.getParameter(g.MAX_SAMPLES)), mondes = {};
    const surface = (f, w, h) => { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, ECH, f, w, h); return r; };
    function preparerVive(w, h) { if (vive && vive.w === w && vive.h === h) return; effacer(vive); const rc = surface(g.RGBA8, w, h), rp = surface(g.DEPTH_COMPONENT24, w, h), fm = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fm); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, rc); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rp); vive = { w, h, rc, rp, fm }; }
    function preparerBrute(w, h) { if (brute && brute.w === w && brute.h === h) return; effacer(brute); const t = texture(w, h, g.RGBA8, g.RGBA, B, g.NEAREST), p = texture(w, h, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, g.NEAREST); brute = { w, h, t, p, f: cible(t, p) }; }
    function toileDe(m, sorte, w, h) { const c = m[sorte]; if (c && c.w === w && c.h === h) return c; effacer(c); const t = sorte === 'fin' ? texture(w, h, g.RGBA16F, g.RGBA, g.HALF_FLOAT, g.LINEAR) : texture(w, h, g.RGBA8, g.RGBA, B, g.LINEAR); return m[sorte] = { w, h, t, f: cible(t) }; }
    const cadrer = (e, l, h) => { const [x, y, w, k] = e.cadre, a = Math.max(0, Math.floor(x * l)), b = Math.max(0, Math.floor((1 - y - k) * h)), c = Math.min(l, Math.ceil((x + w) * l)), d = Math.min(h, Math.ceil((1 - y) * h)); g.enable(g.SCISSOR_TEST); g.scissor(a, b, Math.max(0, c - a), Math.max(0, d - b)); };
    const vers = (f, w, h) => { g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(0, 0, w, h); g.disable(g.SCISSOR_TEST); g.depthMask(true); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); };
    let dessins = 0;   // images de la ville ou de la carte dessinées depuis le début, pour la mesure et les tests
    function dessiner(e, cam, nom, w, h, f) {   // une image vive d'un monde, copiée dans f
      monde = nom === 'plan' ? 0 : 1; dessins++; table(e); preparerVive(w, h); if (monde) cartes(e, cam, SOLEIL, [crue, crue < 0 ? CHAMP.version : 0, etat(e)].join());
      vers(vive.fm, w, h); cadrer(e, w, h); passe(e, cam, w, h, SOLEIL, 0.5, false, 0, 0); g.disable(g.SCISSOR_TEST);
      g.bindFramebuffer(g.READ_FRAMEBUFFER, vive.fm); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, f); for (let i = 0; i < 2; i++) g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST);   // deux fois : juste après le calcul des ombres, ANGLE perd la première copie et l'image reste vide
    }
    function affiner(e, cam, m, nom, w, h) {   // une passe de plus au repos : lissage, ombres douces
      monde = nom === 'plan' ? 0 : 1; econome = 0; crue = crueFixe; dessins++; table(e); preparerBrute(w, h); const c = toileDe(m, 'fin', w, h), i = m.n; let L0 = SOLEIL;
      if (monde) { if (i) { const a1 = unite(vect(SOLEIL, [0, 0, 1])), a2 = vect(SOLEIL, a1), r = S.douceur * Math.sqrt(halton(i + 1, 5)), an = halton(i + 1, 7) * 6.2832; L0 = unite(SOLEIL.map((v, k) => v + a1[k] * r * Math.cos(an) + a2[k] * r * Math.sin(an))); } cartes(e, cam, L0, [crue, CHAMP.version, etat(e)].join() + '#' + i); }
      vers(brute.f, w, h); cadrer(e, w, h); passe(e, cam, w, h, L0, i ? halton(i, 2) : 0.5, i > 0, i ? halton(i + 1, 2) - 0.5 : 0, i ? halton(i + 1, 3) - 0.5 : 0); g.disable(g.SCISSOR_TEST);
      g.disable(g.DEPTH_TEST); g.bindFramebuffer(g.FRAMEBUFFER, c.f); if (!i) { g.clear(g.COLOR_BUFFER_BIT); m.poids = 0; } const p = i ? 1 : 2; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.useProgram(P.copie.p); lire(P.copie.u.t, 0, brute.t); g.uniform1f(P.copie.u.k, p); g.bindVertexArray(vide); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); m.poids += p; m.n++;
    }

    // ---------- pile : la vue d'arrivée dessinée une fois pour toutes, à plusieurs hauteurs de ville ----------
    // Étage 0 : la carte. Étages 1 à n : la ville, de plus en plus haute. Un étage par image, puis plus rien à dessiner quand la souris bouge
    let pile = null, suivante = null, kn = 0, ke = 1;   // suivante : la même avec la photo du sol, elle remplace la première en fondu
    const invSmooth = v => 0.5 - Math.sin(Math.asin(1 - 2 * v) / 3), etageA = v => 0.06 + 0.60 * invSmooth(v);
    const cleVue = e => JSON.stringify([e.cadre, e.cam, e.ptpx], (k, v) => typeof v === 'number' ? +v.toFixed(5) : v);
    const jeter = p => effacer(p);
    function empiler(e, cam, W, H, n) {   // rend vrai quand la pile est prête
      const r = Math.min(1, Math.sqrt(3.2e6 / (W * H))), w = Math.round(W * r), h = Math.round(H * r), cle = [W, H, cleVue(e), etat(e), e.reseau, e.rayon].join('|'); if (pile && pile.cle === cle && pile.fait > pile.n) return true;
      let p = suivante && suivante.cle === cle ? suivante : pile && pile.cle === cle ? pile : null;
      if (!p) { const t = g.createTexture(); g.activeTexture(g.TEXTURE12); g.bindTexture(g.TEXTURE_2D_ARRAY, t); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA8, w, h, n + 1); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, g.CLAMP_TO_EDGE);
        p = { cle, vue: [W, H, cleVue(e)].join('|'), t, w, h, n, fait: 0, F: Array.from({ length: n + 1 }, (_, i) => { const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, t, 0, i); return f; }) };
        if (pile && pile.vue === p.vue && pile.fait > pile.n) { jeter(suivante); suivante = p; kn = 0; } else { jeter(pile); jeter(suivante); suivante = null; kn = 0; pile = p; } }
      const i = p.fait; if (i <= p.n) { econome = 0; crue = i ? etageA(i / p.n) : 0; dessiner(e, cam, i ? 'ville' : 'plan', p.w, p.h, p.F[i]); crue = -1; p.fait++; }
      return p === pile && p.fait > p.n;
    }
    // Au premier repos, chaque étage est affiné une fois pour toutes (lissage, ombres douces) et remplacé en fondu. Ensuite, ni la souris ni le repos ne redessinent rien
    const fine = { n: 0, poids: 1 }; let etage = -1;
    function affinerPile(e, cam, N) {
      const p = pile, i = p.affines || 0; if (i > p.n) return true; if (etage !== p.t || fine.i !== i) { etage = p.t; fine.i = i; fine.n = 0; fine.k = 0; }
      if (fine.n < N) { crueFixe = i ? etageA(i / p.n) : 0; affiner(e, cam, fine, i ? 'ville' : 'plan', p.w, p.h); crueFixe = -1; return false; }
      const k = 1 / (8 - fine.k); g.bindFramebuffer(g.FRAMEBUFFER, p.F[i]); g.viewport(0, 0, p.w, p.h); g.disable(g.SCISSOR_TEST); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendColor(0, 0, 0, k); g.blendFunc(g.CONSTANT_ALPHA, g.ONE_MINUS_CONSTANT_ALPHA); g.useProgram(P.copie.p); lire(P.copie.u.t, 0, fine.fin.t); g.uniform1f(P.copie.u.k, 1 / fine.poids); g.bindVertexArray(vide); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND);
      if (++fine.k >= 8) p.affines = i + 1; return p.affines > p.n;
    }
    const pileVaut = (e, W, H) => !!pile && pile.fait > pile.n && pile.vue === [W, H, cleVue(e)].join('|');

    // Une image. N : passages d'affinage voulus (0 : quelque chose bouge). r : densité en mouvement. Rend « fini » quand il n'y a plus rien à affiner.
    // e.fixe : la vue d'arrivée. Quand sa pile est prête, la souris ne fait que mêler ses images. Au premier repos, ces images s'affinent, une fois
    function image(e, N, r = 1, o = {}) {
      const W = toile.width, H = toile.height, cam = camera(e.cam, e.cadre[2] * W / (e.cadre[3] * H)), wv = Math.max(1, Math.round(W * r)), hv = Math.max(1, Math.round(H * r)), pente = 1 / Math.tan(e.cam.el * RAD); visee = [cam.w[0] * pente, cam.w[1] * pente];   // du point vu au sol caché derrière lui
      lire(undefined, 2, texChamp); if (versionChamp !== CHAMP.version) { versionChamp = CHAMP.version; g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, CHAMP.N, CHAMP.N, g.RED, F, CHAMP.valeurs); }
      if (e.pieces) { if (!texPieces) preparerPieces(); lire(undefined, 10, texPieces); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, 5, e.pieces.length / 20, 0, g.RGBA, F, e.pieces); }
      if (e.fixe && o.etages) empiler(e, cam, W, H, o.etages);
      const enPile = e.fixe && pileVaut(e, W, H), noms = CHAMP.max < 0.004 ? ['plan'] : CHAMP.min > 0.996 ? ['ville'] : ['plan', 'ville'], vue = JSON.stringify([W, H, e.cadre, e.cam, e.ptpx]), cle = vue + JSON.stringify([q.n, etat(e), e.rayon, e.reseau, e.trace, e.voile]), cleN = n => cle + (n === 'plan' ? '' : CHAMP.version);
      let fait = false, fini = true; const monter = m => { const x = m.n >= N ? 1 : Math.max(0, Math.min(1, (m.n - 3) / Math.max(1, N - 4))); return x * x * (3 - 2 * x); };
      if (!enPile) ke = 0; else if (ke < 1) { ke = Math.min(1, ke + 0.1); fini = false; }   // la vue vient de se poser : la pile remplace l'image vive en fondu
      if (suivante && enPile && suivante.fait > suivante.n) { kn = Math.min(1, kn + 0.05); fini = false; if (kn >= 1) { jeter(pile); pile = suivante; suivante = null; kn = 0; } } else if (suivante) fini = false;
      for (const n of noms) { const m = mondes[n] || (mondes[n] = { cle: '', vue: '', n: 0, k: 0, poids: 1 }), c = cleN(n);
        if (enPile) { if (!m.vif && !m.fin) ke = 1; continue; }
        const troue = noms.length > 1 && m.vue !== vue;   // en plein mouvement, seul ce qui se voit est éclairé. Dès que la caméra s'arrête, l'image entière est refaite, une fois
        if (m.cle !== c || !m.vif || m.troue && !troue && m.k < 1 && m.version !== CHAMP.version) { m.troue = troue; m.version = CHAMP.version; m.k = m.vue === vue && m.cle ? Math.max(0, m.k - 0.12) : 0; econome = troue && n !== 'plan' ? SEUIL : 0; crue = -1; dessiner(e, cam, n, wv, hv, toileDe(m, 'vif', wv, hv).f); m.cle = c; m.vue = vue; m.n = 0; fini = false; }
        else if (N && reels && m.n < N) { if (!fait) { fait = true; if (!m.n && m.k > 0) m.k = 0; affiner(e, cam, m, n, W, H); m.k = monter(m); } if (m.n < N) fini = false; } }
      if (enPile && N && reels && !suivante && ke >= 1 && !affinerPile(e, cam, N)) fini = false;
      if (!N) fini = false; else if (!reels) fini = enPile ? ke >= 1 && !suivante : noms.every(n => mondes[n].cle === cleN(n));
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); g.disable(g.SCISSOR_TEST); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); cadrer(e, W, H);
      const p = P.compose, u = p.u, [cx, cy, cw, ch] = e.cadre, ax = cam.W / cw, ay = cam.H / cam.s / ch, a0 = -(cx / cw + 0.5) * cam.W, b0 = (0.5 - (1 - cy) / ch) * cam.H / cam.s; monde = -1; crue = -1; lier(p, e);   // du pixel au sol
      g.uniform2f(u.so, e.cam.x + cam.u[0] * a0 + cam.w[0] * b0, e.cam.y + cam.u[1] * a0 + cam.w[1] * b0); g.uniform2f(u.sx, cam.u[0] * ax, cam.u[1] * ax); g.uniform2f(u.sy, cam.w[0] * ay, cam.w[1] * ay); g.uniform1i(u.nb, noms.length);
      ['a', 'b'].forEach((l, i) => { const m = mondes[noms[i]] || mondes[noms[0]], un = 3 + i * 2, k = m.k; [m.vif || m.fin || VIDE, m.fin || m.vif || VIDE].forEach((c, j) => lire(u[l + j], un + j, c.t)); g.uniform4f(u['k' + l], k, 1 / m.poids, 0, 0); });
      lire(u.pile, 12, pile ? pile.t : VIDE.t3, g.TEXTURE_2D_ARRAY); lire(u.pile2, 13, suivante ? suivante.t : pile ? pile.t : VIDE.t3, g.TEXTURE_2D_ARRAY); g.uniform4f(u.kp, enPile ? ke : 0, pile ? pile.n : 1, kn, suivante ? suivante.n : 1);
      g.bindVertexArray(vide); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.SCISSOR_TEST); g.enable(g.DEPTH_TEST); return { fini, enPile, cam };
    }
    const VIDE = { t: texture(1, 1, g.RGBA8, g.RGBA, B, g.NEAREST) }; { VIDE.t3 = g.createTexture(); g.activeTexture(g.TEXTURE12); g.bindTexture(g.TEXTURE_2D_ARRAY, VIDE.t3); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA8, 1, 1, 1); }
    return { gl: g, carte, triangles, image, qualite, recevoirSol, camera, D, get sol() { return !!sol; }, get pret() { return !!pile && pile.fait > pile.n; }, get dessins() { return dessins; } };
  }
  return { creer, camera, GROUPES, auTerrain, T };
})();
