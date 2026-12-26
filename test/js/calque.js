// ---------------------------------------------------------------------
// CALQUE : ce qui se lit sur la scène (stations, arrêts, équipements, noms) et la diapositive (titre, légende, sources).
// Les éléments viennent d'une vraie carte de Cartes et d'une vraie diapositive d'Axonométries. Unité : 1/20 de point de la diapositive.
// ---------------------------------------------------------------------
const CALQUE = (() => {
  const C = QUARTIER.carte, D = QUARTIER.diapo, coul = (c, a = 1) => { const n = parseInt(c, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const doux = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, borne = t => Math.max(0, Math.min(1, t));
  // Peintre : le même dessin que l'aperçu de Cartes (dessinerElements), en unités de la diapositive
  function peindre(x, L) {
    for (const i of L) {
      if (i.t === 'g') { peindre(x, i.i); continue; }
      x.save(); const plein = () => { if (i.f) { x.fillStyle = coul(i.f[0], i.f[1] ?? 1); x.fill('evenodd'); } if (i.l) { x.strokeStyle = coul(i.l[0], i.l[2] ?? 1); x.lineWidth = i.l[1] * 20; x.lineJoin = x.lineCap = 'round'; const u = i.l[1] * 20; x.setLineDash(i.l[3] ? [4 * u, 3 * u] : []); x.stroke(); } };
      if (i.p) { const A = C.pictos[i.p], d = i.d0; x.beginPath(); for (const a of A) { for (let k = 0; k < a.length; k += 2) { const X = d.cx + a[k] * d.d, Y = d.cy + a[k + 1] * d.d; k ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.closePath(); } plein(); }
      else if (i.t === 'c') { x.beginPath(); for (const a of i.a) { for (let k = 0; k < a.length; k += 2) k ? x.lineTo(a[k], a[k + 1]) : x.moveTo(a[k], a[k + 1]); if (i.z) x.closePath(); } plein(); }
      else if (i.t === 'd') { x.beginPath(); x.arc(i.cx, i.cy, i.d / 2, 0, 6.2832); plein(); if (i.x_) centre(x, i.x_, i.cx, i.cy); }
      else if (i.t === 'r') { x.beginPath(); x.roundRect(i.x, i.y, i.w, i.h, (i.r || 0) * Math.min(i.w, i.h)); plein(); if (i.x_) centre(x, i.x_, i.x + i.w / 2, i.y + i.h / 2); }
      else if (i.t === 't') texte(x, i);
      x.restore();
    }
  }
  function centre(x, [s, pt, c, g], X, Y) { x.font = `${g ? 'bold ' : ''}${pt * 20}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = coul(c); x.fillText(s, X, Y + pt * 20 * 0.05); }
  function texte(x, i) {
    const T = i.pt * 20; if (i.o) { const X = i.x + i.w / 2, Y = i.y + i.h / 2; x.translate(X, Y); x.rotate(i.o * Math.PI / 180); x.translate(-X, -Y); }
    x.font = `${i.e ? 'italic ' : ''}${i.g ? 'bold ' : ''}${T}px Arial`; const al = i.al || 'l', X = al === 'c' ? i.x + i.w / 2 : al === 'r' ? i.x + i.w : i.x; x.textAlign = { l: 'left', c: 'center', r: 'right' }[al];
    if (i.retour) { x.textBaseline = 'top'; x.fillStyle = coul(i.c); let l = '', y = i.y; for (const m of i.s.split(' ')) { const t = l ? l + ' ' + m : m; if (l && x.measureText(t).width > i.w) { x.fillText(l, X, y); y += T * 1.2; l = m; } else l = t; } x.fillText(l, X, y); return; }
    x.textBaseline = 'middle'; const L = i.s.split('\n'), y0 = i.y + i.h / 2;
    L.forEach((s, k) => { const y = y0 + (k - (L.length - 1) / 2) * T * 1.2; if (i.gl) x.font = `${i.gl[k] ? 'bold ' : ''}${T}px Arial`; if (i.halo) { x.lineWidth = 2 * i.halo * 20; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineJoin = 'round'; x.strokeText(s, X, y); } x.fillStyle = coul(i.c); x.fillText(s, X, y); });
  }
  // ---------- pièces posées sur le terrain ----------
  const PIECES = [], disque = i => i.t === 'd' ? i : i.t === 'g' ? i.i.map(disque).find(Boolean) : null, marquer = (L, d) => L.forEach(i => { if (i.t === 'g') marquer(i.i, i.i.find(q => q.t === 'd') || d); else if (i.p) i.d0 = d; });
  const etendue = (L, b = [1e9, 1e9, -1e9, -1e9]) => { const v = (x0, y0, x1, y1) => { b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1); }; for (const i of L) { if (i.i) etendue(i.i, b); else if (i.t === 'd') v(i.cx - i.d / 2, i.cy - i.d / 2, i.cx + i.d / 2, i.cy + i.d / 2); else if (i.w) v(i.x, i.y, i.x + i.w, i.y + i.h); } return b; };
  const poser = (sorte, items, ax, ay) => { const g = SCENE.auTerrain(ax, ay), b = etendue(items); PIECES.push({ sorte, items, ax, ay, g, r: Math.hypot(...g), b: b[0] > b[2] ? [0, 0, 0, 0] : [b[0] - ax, b[1] - ay, b[2] - ax, b[3] - ay] }); };
  for (const e of C.elements) {
    marquer(e.i, null); const n = e.n;
    if (n === 'Noms des rues – noms') e.i.forEach(i => poser('rue', [i], i.x + i.w / 2, i.y + i.h / 2));
    else if (/ – nom$/.test(n)) e.i.forEach(i => poser('zone', [i], i.x + i.w / 2, i.y + i.h / 2));
    else if (n === 'Bus – arrêts et noms' || n === 'Métro – arrêts et noms') for (const l of e.i) for (const i of l.i) { const d = disque(i); d ? poser(i.t === 'g' ? 'station' : i.x_ ? 'pastille' : 'arret', [i], d.cx, d.cy) : poser('pastille', [i], i.x + i.w / 2, i.y + i.h / 2); }
    else if (n === 'Le site') { const p = e.i[0].a[0], y = Math.min(p[1], p[3], p[5]); poser('site', e.i, (p[0] + p[2] + p[4]) / 3, y); }
    else if (['Écoles, collèges, lycées', 'Gymnases', 'Parcs', 'Commerces'].includes(n)) e.i.forEach(i => { const d = disque(i); poser('equip', [i], d.cx, d.cy); });
  }
  for (const k of ['cartes', 'axonometries']) marquer(D[k].legende, null);
  // Quand la carte couvre toute la scène, le numéro de la ligne 122 tombe hors du cadre : il est répété sur son tracé, plus près du site
  { const p = PIECES.find(p => p.sorte === 'pastille' && p.items[0].x_ && p.items[0].x_[0] === '122'); if (p) { const X = C.zone[0] + 0.551 * C.zone[2], Y = C.zone[1] + 0.268 * C.zone[3], i = p.items[0]; poser('double', [{ ...i, x: i.x + X - p.ax, y: i.y + Y - p.ay }], X, Y); } }
  // Noms de rues de la vue d'arrivée : vrais noms et vraies places (BD TOPO), dans le style des noms de Cartes
  { const T = C.T, m = PIECES.find(p => p.sorte === 'rue'), mes = document.createElement('canvas').getContext('2d'), largeur = (s, i) => { mes.font = `${i.g ? 'bold ' : ''}${i.e ? 'italic ' : ''}${i.pt * 20}px Arial`; return mes.measureText(s).width * 1.04; }; for (const [s, x, y, a] of AMBIANCE.rues) { const X = T[0] * x + T[1] * y + T[4], Y = T[2] * x + T[3] * y + T[5], i = m.items[0], w = largeur(s, i); poser('rue', [{ ...i, s, x: X - w / 2, y: Y - 110, w, h: 220, o: -a, al: 'c' }], X, Y); PIECES[PIECES.length - 1].arr = true; } }
  const rang = PIECES.filter(p => p.sorte === 'equip').sort((a, b) => a.r - b.r); rang.forEach((p, i) => p.q = i / rang.length);

  // e : état de la scène (voir mise.js). cam : caméra. R : cadre de la carte à l'écran, en pixels. leve(x, y) : part en volume à cet endroit
  // Sur la carte, un nom est là en entier. Là où la ville se lève, il s'en va. Entre les deux il bascule en un court fondu, jamais à demi effacé
  const SEUIL = 0.07;   // part de ville où un nom de la carte s'en va
  function posee(p, l, net) { p.la = net || p.la === undefined ? l < SEUIL : p.la ? l < SEUIL * 1.15 : l < SEUIL * 0.85; if (net || p.vu === undefined) p.vu = +p.la; return doux(p.vu); }
  // La plus grande part de ville sous un nom : au milieu et aux deux bouts
  function sous(p, leve) { if (p.sorte !== 'rue' && p.sorte !== 'zone') return leve(...p.g); if (!p.bouts) { const i = p.items[0], o = (i.o || 0) * Math.PI / 180, c = Math.cos(o) * i.w / 2, s = Math.sin(o) * i.w / 2; p.bouts = [[p.ax - c, p.ay - s], [p.ax + c, p.ay + s]].map(q => SCENE.auTerrain(...q)); } return Math.max(leve(...p.g), ...p.bouts.map(q => leve(...q))); }
  function horloge(dt) { let reste = false; for (const p of PIECES) { if (p.la === undefined) continue; const d = +p.la - p.vu; if (d) { p.vu = Math.abs(d) <= dt / 0.24 ? +p.la : p.vu + Math.sign(d) * dt / 0.24; reste = true; } } return reste; }
  const oublier = () => PIECES.forEach(p => { p.la = p.vu = undefined; });   // un instant figé : pas de fondu
  function pieces(x, e, cam, R, leve, vue) {
    const k = R[2] / C.zone[2], [X0, Y0, X1, Y1] = [Math.max(0, R[0]), Math.max(0, R[1]), Math.min(vue[0], R[0] + R[2]), Math.min(vue[1], R[1] + R[3])], ecart = 2 + k * 160 * (1 - e.k); x.save(); x.beginPath(); x.rect(...R); x.clip();
    for (const p of PIECES) {
      let a = 0; const s = p.sorte;
      if (s === 'arret' || s === 'pastille' || s === 'station') a = (e.lignes - p.r - (s === 'pastille' ? 40 : 0)) / 60; else if (s === 'double') a = Math.min((e.lignes - p.r - 40) / 60, 1 - 3 * e.k); else if (s === 'equip') a = e.equip * 1.5 - p.q * 0.5; else if (s === 'zone') a = e.zones * 2 - 1; else if (s === 'rue') a = p.arr ? e.rues * e.pano : e.rues; else if (s === 'site') a = e.repere;
      a = borne(a) * (1 - doux(borne((e.bil - 0.04) / 0.16))); if (s !== 'site' && !(s === 'station' && e.pano)) a *= Math.max(s === 'arret' || s === 'pastille' || s === 'double' ? e.reseau : 0, posee(p, sous(p, leve), !e.vif)); else if (s === 'station') a *= Math.max(e.pano, posee(p, leve(...p.g), !e.vif)); if (a <= 0.005) continue;
      const q = cam.proj(...p.g), X = R[0] + q[0] * R[2], Y = R[1] + q[1] * R[3]; if (e.k < 0.9 && s !== 'rue' && s !== 'zone' && s !== 'site') { const m = Math.min(X + p.b[0] * k - X0, X1 - X - p.b[2] * k, Y + p.b[1] * k - Y0, Y1 - Y - p.b[3] * k), v = borne(m / ecart); a *= e.net ? (v > 0.5 ? 1 : 0) : v; if (a <= 0.005) continue; }   // au bord de la scène, une pastille et son nom tiennent en entier ou ne sont pas là. À l'arrêt, jamais à moitié effacés
      if (s === 'site' && e.k < 0.9) { const m = Math.min(X + p.b[0] * k - X0, X1 - X - p.b[2] * k, Y + p.b[1] * k - Y0, Y1 - Y - p.b[3] * k), v = borne(1 + m / 14); a *= e.net ? (v > 0.5 ? 1 : 0) : v; if (a <= 0.005) continue; }   // « LE SITE » : jamais un morceau au bord
      if (s === 'rue' || s === 'zone') { const u = 1000, a1 = cam.proj(...SCENE.auTerrain(p.ax + u, p.ay)), a2 = cam.proj(...SCENE.auTerrain(p.ax, p.ay + u)), z = Math.min(1, cam.W / 1386.5 * (p.arr ? 1.12 : 1)) / u, m = [(a1[0] - q[0]) * R[2] * z, (a1[1] - q[1]) * R[3] * z, (a2[0] - q[0]) * R[2] * z, (a2[1] - q[1]) * R[3] * z];
        if (e.k < 0.9) { const i = p.items[0], o = (i.o || 0) * Math.PI / 180, c = Math.cos(o), t = Math.sin(o), dx = Math.abs(m[0] * c + m[2] * t) * i.w / 2 + Math.abs(m[2] * c - m[0] * t) * i.h / 2, dy = Math.abs(m[1] * c + m[3] * t) * i.w / 2 + Math.abs(m[3] * c - m[1] * t) * i.h / 2, v = borne(Math.min(X - dx - X0, X1 - X - dx, Y - dy - Y0, Y1 - Y - dy) / ecart); a *= e.net ? (v > 0.5 ? 1 : 0) : v; if (a <= 0.005) continue; }   // coupé par le bord de la scène : pas écrit
        x.setTransform(...m, X - p.ax * m[0] - p.ay * m[2], Y - p.ax * m[1] - p.ay * m[3]); }   // nom couché sur le plan, à sa taille
      else { const f = a < 1 ? 0.55 + 0.45 * retour(a) : 1; x.setTransform(k * f, 0, 0, k * f, X - p.ax * k * f, Y - p.ay * k * f); }
       x.globalAlpha = Math.min(1, a * 1.6); peindre(x, p.items);
    }
    x.restore();
  }
  const retour = t => { const c = 1.70158, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };   // léger dépassement à l'apparition

  // ---------- diapositive ----------
  let logo = null; const chargerLogo = () => new Promise(f => { logo = new Image(); logo.onload = logo.onerror = f; logo.src = D.modele.image; });
  // S : cadre de la diapositive à l'écran [x, y, largeur]. quoi : 'cartes' ou 'axonometries'. v : avancement de la légende (0 à 1), a : opacité du contenu
  function diapo(x, S, quoi, v, a, ombre = 1) {
    const k = S[2] / C.diapo[0], h = C.diapo[1] * k; x.save(); x.shadowColor = `rgba(40,16,54,${0.22 * ombre})`; x.shadowBlur = 34; x.shadowOffsetY = 10; x.fillStyle = '#fff'; x.fillRect(S[0], S[1], S[2], h); x.shadowColor = 'transparent';
    x.translate(S[0], S[1]); x.scale(k, k); x.fillStyle = '#' + D.modele.violet; for (const p of D.modele.a) { x.beginPath(); for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1]); x.fill(); } if (logo && logo.naturalWidth) x.drawImage(logo, ...D.modele.logo);
    const o = D[quoi]; if (o && a > 0) { x.globalAlpha = a; x.fillStyle = '#4B0B61'; x.font = `bold ${o.pt * 20}px Arial`; x.textBaseline = 'bottom'; x.fillText(o.titre, C.zone[0], D.titreY); const n = o.legende.length; o.legende.forEach((i, j) => { const q = j ? doux(v * (1 + n * 0.12) - (j - 1) * 0.12) : doux(v * 3); if (q > 0) { x.globalAlpha = a * q; peindre(x, [i]); } }); x.globalAlpha = a * doux(v * 2 - 1); peindre(x, [o.source]); }
    x.restore();
  }
  // Les diapositives voisines : elles sortent de derrière la diapositive finie et se rangent de chaque côté, en retrait
  const VOISINES = {}; const chargerVoisines = (quoi, L, pret) => VOISINES[quoi] || (VOISINES[quoi] = L.map(src => { const i = new Image(); i.onload = pret || null; i.src = src; return i; }));
  function voisines(x, S, L, ech, quoi, v) {
    const V = VOISINES[quoi]; if (!V) return; const libre = (L - S[2]) / 2, w = Math.min(S[2] * 0.66, libre - 48), h = w * 0.75; if (w < 150) return; const p = doux(v);
    V.forEach((i, n) => { if (!i.complete || !i.naturalWidth) return; const X = (n ? L - libre / 2 : libre / 2) - w / 2, X0 = S[0] + (S[2] - w) / 2, Y = S[1] + (S[3] - h) / 2; x.save(); x.globalAlpha = Math.min(1, p * 1.6); x.shadowColor = 'rgba(40,16,54,.16)'; x.shadowBlur = 22 * ech; x.shadowOffsetY = 6 * ech; x.fillStyle = '#fff'; const r = [(X0 + (X - X0) * p) * ech, Y * ech, w * ech, h * ech]; x.fillRect(...r); x.shadowColor = 'transparent'; x.imageSmoothingQuality = 'high'; x.drawImage(i, ...r); x.restore(); });
  }
  return { pieces, horloge, oublier, diapo, voisines, chargerVoisines, peindre, chargerLogo, PIECES, zone: C.zone.map((v, i) => v / C.diapo[i % 2]), rapport: C.zone[2] / C.zone[3], format: C.diapo[0] / C.diapo[1] };
})();
