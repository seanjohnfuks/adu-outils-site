/* Maquette du portail Outils ADU, inchangée depuis B3.
   Un quartier imaginaire, une seule géométrie, trois points de vue : plan, volume, programme.
   WebGL 2 sans bibliothèque. Aucune dépendance, aucune requête.

   Sections : 1 réglages, 2 géométrie, 3 sols peints, 4 point de vue, 5 rendu. */

/* 1. RÉGLAGES : chaque triplet vaut pour [Cartes, Axonométries, vue réservée] */
const borne = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lisse = (a, b, x) => {
  const t = borne((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mel = (a, b, t) => a + (b - a) * t;
const PROG = []; // libellés de la 3e vue, non publiés
const MAQUETTE = {
  graine: 29, // même graine, même ville
  lacet: [0, 0.62, 0.8], // rotation, en radians
  inclinaison: [Math.PI / 2, 0.64, 0.5],
  zoom: [1.46, 1.78, 2.3], // px par mètre à 1440 × 852
  centreX: 0.69, // position du terrain, en fraction de la fenêtre
  centreY: [0.515, 0.555, 0.7],
  parallaxe: 0.13, // rotation maximale sous la souris
  reference: [1440, 852],
  ombres: [3072, 2048], // qualité pleine, qualité réduite
  densiteMax: 2,
};
const YAW = MAQUETTE.lacet,
  PITCH = MAQUETTE.inclinaison,
  ZOOM = MAQUETTE.zoom,
  COTE = 1040;

/* 2. GÉOMÉTRIE */

function batirVille() {
  let gr = MAQUETTE.graine;
  const rnd = () => (gr = (gr * 16807) % 2147483647) / 2147483647;
  const V = [],
    A = [],
    bil = (q, u, v) => [0, 1].map((k) => (1 - v) * ((1 - u) * q[0][k] + u * q[1][k]) + v * ((1 - u) * q[3][k] + u * q[2][k]));
  const sub = (q, a, b, c, d) => [bil(q, a, b), bil(q, c, b), bil(q, c, d), bil(q, a, d)];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const cen = (q) => [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
  /* trame */
  const brut = (i, j) => [
    (i - 1) * 99 + (j - 1) * 13 + Math.sin(j * 1.7 + i * 0.6) * 9 + (i > 2 ? 16 : 0),
    (j - 1) * 88 - (i - 1) * 9 + Math.sin(i * 1.3 + j * 0.5) * 8,
  ];
  const lv = (i) => (i === 2 ? 16 : i === -2 ? 9 : 6.2),
    lh = (j) => (j === 2 ? 9.5 : j === -3 ? 9 : 5.8);
  const inter = (p, d, q, e) => {
    const k = d[0] * e[1] - d[1] * e[0] || 1e-6,
      t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / k;
    return [p[0] + d[0] * t, p[1] + d[1] * t];
  };
  const retrait = (q, d) => {
    const L = q.map((p, i) => {
      const n = q[(i + 1) % 4],
        dx = n[0] - p[0],
        dy = n[1] - p[1],
        l = Math.hypot(dx, dy);
      return { p: [p[0] - (dy / l) * d[i], p[1] + (dx / l) * d[i]], d: [dx, dy] };
    });
    return q.map((_, i) => {
      const a = L[(i + 3) % 4],
        b = L[i];
      return inter(a.p, a.d, b.p, b.d);
    });
  };
  const cat = (P, n = 14) => {
    const o = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)],
        b = P[i],
        c = P[i + 1],
        d = P[Math.min(P.length - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n,
          t2 = t * t,
          t3 = t2 * t;
        o.push(
          [0, 1].map(
            (m) =>
              0.5 *
              (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3),
          ),
        );
      }
    }
    o.push(P[P.length - 1]);
    return o;
  };
  const fleuve = cat([
    [-190, -640],
    [-60, -470],
    [52, -345],
    [150, -262],
    [236, -190],
    [302, -96],
    [338, 30],
    [392, 180],
    [500, 340],
    [660, 470],
  ]);
  const dF = (p) => {
    let m = 1e9;
    for (const f of fleuve) {
      const d = dist(p, f);
      if (d < m) m = d;
    }
    return m;
  };
  /* sommets statiques : pos3 nrm3 uv2 dim2 ton type groupe */
  const tri = (p, n, uv, d, m) => V.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], d[0], d[1], m[0], m[1], m[2]);
  const quad = (P, n, d, m) => {
    const U = [
      [0, 0],
      [d[0], 0],
      [d[0], d[1]],
      [0, d[1]],
    ];
    for (const i of [0, 1, 2, 0, 2, 3]) tri(P[i], n, U[i], d, m);
  };
  const nrm = (a, b, c) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    n = n.map((x) => x / l);
    return n[2] < 0 ? n.map((x) => -x) : n;
  };
  const emprises = [],
    lignes = [];
  const bati = (q, h, toit, ton, g = 0) => {
    const c = cen(q),
      P = (p, z) => [p[0], p[1], z];
    for (let i = 0; i < 4; i++) {
      const a = q[i],
        b = q[(i + 1) % 4],
        l = dist(a, b);
      let nx = (b[1] - a[1]) / l,
        ny = -(b[0] - a[0]) / l;
      if (nx * ((a[0] + b[0]) / 2 - c[0]) + ny * ((a[1] + b[1]) / 2 - c[1]) < 0) {
        nx = -nx;
        ny = -ny;
      }
      quad([P(a, 0), P(b, 0), P(b, h), P(a, h)], [nx, ny, 0], [l, h], [ton, 0, g]);
      if (toit && i % 2 === 1) {
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        for (const [p, uv] of [
          [P(a, h), [0, 0]],
          [P(b, h), [l, 0]],
          [P(m, h + toit), [l / 2, toit]],
        ])
          tri(p, [nx, ny, 0], uv, [l, 99], [ton, 3, g]);
      }
    }
    const l = dist(q[0], q[1]),
      w = dist(q[1], q[2]);
    if (toit) {
      const m0 = [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2],
        m1 = [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2];
      const s1 = [P(q[0], h), P(q[1], h), P(m1, h + toit), P(m0, h + toit)],
        s2 = [P(q[3], h), P(q[2], h), P(m1, h + toit), P(m0, h + toit)];
      quad(s1, nrm(s1[0], s1[1], s1[2]), [l, w / 2], [ton, 2, g]);
      quad(s2, nrm(s2[0], s2[1], s2[2]), [l, w / 2], [ton, 2, g]);
    } else {
      quad(
        q.map((p) => P(p, h)),
        [0, 0, 1],
        [l, w],
        [ton, 1, g],
      );
      if (g === 0 && l > 9 && l < 34 && w > 8 && rnd() < 0.55) {
        const u = 0.25 + rnd() * 0.3,
          e = sub(q, u, 0.35, u + Math.min(0.3, 4 / l), 0.62);
        bati2(e, h, h + 2.4, ton, g);
      }
    }
    emprises.push({ q, g });
  };
  const bati2 = (q, z0, z1, ton, g) => {
    const c = cen(q);
    for (let i = 0; i < 4; i++) {
      const a = q[i],
        b = q[(i + 1) % 4],
        l = dist(a, b) || 1;
      let nx = (b[1] - a[1]) / l,
        ny = -(b[0] - a[0]) / l;
      if (nx * ((a[0] + b[0]) / 2 - c[0]) + ny * ((a[1] + b[1]) / 2 - c[1]) < 0) {
        nx = -nx;
        ny = -ny;
      }
      quad(
        [
          [...a, z0],
          [...b, z0],
          [...b, z1],
          [...a, z1],
        ],
        [nx, ny, 0],
        [l, 1],
        [ton, 3, g],
      );
    }
    quad(
      q.map((p) => [...p, z1]),
      [0, 0, 1],
      [9, 9],
      [ton, 3, g],
    );
  };
  const arbre = (p, r, g = 0) => {
    if (g || dF(p) > 31) A.push(p[0], p[1], r, rnd(), g);
  };
  const ilots = [],
    allees = [];
  const N = 6;
  for (let i = -N; i <= N; i++)
    for (let j = -N; j <= N; j++) {
      if ((i === 0 || i === 1) && (j === 0 || j === 1)) continue;
      const g = [brut(i, j), brut(i + 1, j), brut(i + 1, j + 1), brut(i, j + 1)],
        q = retrait(g, [lh(j), lv(i + 1), lh(j + 1), lv(i)]),
        c = cen(q);
      if (Math.hypot(c[0], c[1]) > 590) continue;
      const df = dF(c),
        eau = Math.min(...q.map(dF), df);
      if (df < 46) {
        ilots.push({ q, type: 'quai', c });
        for (let k = 0; k < 46; k++) {
          const p = bil(q, rnd(), rnd());
          if (dF(p) > 44) arbre(p, 2 + rnd() * 2.2);
        }
        continue;
      }
      let t = rnd();
      const type =
        (i === -1 && j === 0) || (i === 2 && j === 2) || (i === -3 && j === -2) || (i === 0 && j === 4) || (i === -2 && j === 3) || df < 74
          ? 'parc'
          : i === 2 && j === 0
            ? 'place'
            : t < 0.17
              ? 'barres'
              : t < 0.42 && (((i * 3 + j * 2) % 7) + 7) % 7 === 3
                ? 'equip'
                : 'ilot';
      ilots.push({ q, type, c });
      const bat = retrait(q, [2.6, 2.6, 2.6, 2.6]);
      if (type === 'ilot') {
        const d = 12 + rnd() * 2,
          inn = retrait(bat, [d, d, d, d]),
          cour = retrait(inn, [1, 1, 1, 1]);
        let ton = 0.35 + rnd() * 0.3;
        const hb = 14 + rnd() * 7,
          pente = rnd() < 0.5;
        for (let s = 0; s < 4; s++) {
          const a = bat[s],
            b = bat[(s + 1) % 4],
            ia = inn[s],
            ib = inn[(s + 1) % 4],
            L = dist(a, b);
          let x = 0;
          while (x < 0.995) {
            let w = (9 + rnd() * 11) / L;
            if (1 - x - w < 7 / L) w = 1 - x;
            const y = x + w,
              l = [
                [mel(a[0], b[0], x), mel(a[1], b[1], x)],
                [mel(a[0], b[0], y), mel(a[1], b[1], y)],
                [mel(ia[0], ib[0], y), mel(ia[1], ib[1], y)],
                [mel(ia[0], ib[0], x), mel(ia[1], ib[1], x)],
              ];
            const m = cen(cour),
              fond = [
                [mel(l[2][0], m[0], 0.36), mel(l[2][1], m[1], 0.36)],
                [mel(l[3][0], m[0], 0.36), mel(l[3][1], m[1], 0.36)],
              ];
            if (Math.hypot(l[0][0], l[0][1]) < 440) {
              lignes.push([l[1], fond[0]], [fond[1], fond[0]]);
            }
            const creux = rnd() < 0.07;
            if (!creux && Math.min(...l.map(dF)) > 40) {
              const coin = x < 0.01 || y > 0.99,
                h = Math.max(6, hb + (rnd() - 0.5) * 5);
              bati(l, h, !coin && (rnd() < 0.18 ? !pente : pente) ? 2.8 + rnd() * 0.9 : 0, borne(ton + (rnd() - 0.5) * 0.34));
              if (rnd() < 0.22) {
                const e = [
                  l[3],
                  l[2],
                  [mel(l[2][0], m[0], 0.34), mel(l[2][1], m[1], 0.34)],
                  [mel(l[3][0], m[0], 0.34), mel(l[3][1], m[1], 0.34)],
                ];
                bati(retrait(e, [0, 0.6, 0, 0.6]), 4 + rnd() * 4, 0, ton * 0.8);
              }
            } else if (creux) arbre(cen(l), 2.6);
            x = y;
          }
        }
        for (let k = 0; k < 9; k++) {
          const p = bil(cour, 0.28 + rnd() * 0.44, 0.28 + rnd() * 0.44);
          arbre(p, 1.9 + rnd() * 1.9);
        }
        lignes.push(...q.map((p, k) => [p, q[(k + 1) % 4]]));
      } else if (type === 'barres') {
        const n = 2 + (rnd() < 0.5 ? 1 : 0),
          h = 20 + rnd() * 16;
        for (let k = 0; k < n; k++) {
          const y = (k + 0.18) / n,
            b = rnd() < 0.5 ? [0.06, 0.8] : [0.2, 0.94];
          bati(sub(q, b[0], y, b[1], y + 0.155 + 0.05 / n), h + (rnd() - 0.5) * 8, 0, 0.62 + rnd() * 0.25);
          allees.push([bil(q, 0, y + 0.3 / n + 0.1), bil(q, 1, y + 0.3 / n + 0.1)]);
        }
        if (rnd() < 0.6) bati(sub(q, 0.78, 0.42, 0.96, 0.6), 42 + rnd() * 12, 0, 0.8);
        for (let k = 0; k < 22; k++) {
          const u = 0.04 + rnd() * 0.92,
            v = (Math.floor(rnd() * n) + 0.62 + rnd() * 0.3) / n;
          arbre(bil(q, u, Math.min(0.97, v)), 2 + rnd() * 2);
        }
        lignes.push(...q.map((p, k) => [p, q[(k + 1) % 4]]));
      } else if (type === 'equip') {
        bati(sub(bat, 0.08, 0.12, 0.62, 0.66), 11, 0, 0.85);
        bati(sub(bat, 0.66, 0.12, 0.9, 0.88), 8, 0, 0.7);
        bati(sub(bat, 0.08, 0.74, 0.5, 0.9), 6, 0, 0.7);
        for (let k = 0; k < 10; k++) arbre(bil(q, 0.53 + (k % 2) * 0.06, 0.7 + k * 0.028), 2.2);
        lignes.push(...q.map((p, k) => [p, q[(k + 1) % 4]]));
      } else {
        const serre = type === 'place';
        if (serre) {
          bati(sub(q, 0.62, 0.1, 0.9, 0.4), 9, 0, 0.9);
          for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) arbre(bil(q, 0.1 + a * 0.08, 0.56 + b * 0.11), 2.1);
        } else {
          const e = [bil(q, 0.08, 0.1), bil(q, 0.4, 0.42), bil(q, 0.58, 0.5), bil(q, 0.92, 0.9)],
            f = [bil(q, 0.08, 0.92), bil(q, 0.42, 0.6), bil(q, 0.6, 0.45), bil(q, 0.93, 0.08)];
          allees.push(cat(e, 8), cat(f, 8));
          for (let k = 0; k < 56; k++) {
            const p = bil(q, 0.05 + rnd() * 0.9, 0.05 + rnd() * 0.9);
            if (Math.min(...cat(e, 8).map((x) => dist(x, p)), ...cat(f, 8).map((x) => dist(x, p))) > 5) arbre(p, 2 + rnd() * 2.5);
          }
        }
      }
      if (type !== 'place')
        for (let s = 0; s < 4; s++) {
          const large = (s === 1 && i === 1) || (s === 3 && i === 2) || (s === 0 && j === 2) || (s === 2 && j === 1) || rnd() < 0.24;
          if (!large) continue;
          const a = q[s],
            b = q[(s + 1) % 4],
            L = dist(a, b);
          for (let x = 7; x < L - 5; x += 9)
            arbre(
              [mel(a[0], b[0], x / L) + ((b[1] - a[1]) / L) * -(-1.2), mel(a[1], b[1], x / L) - ((b[0] - a[0]) / L) * 1.2],
              2.1 + rnd() * 0.5,
            );
        }
    }
  for (let k = 3; k < fleuve.length - 1; k++) {
    const a = fleuve[k],
      b = fleuve[k + 1],
      l = dist(a, b),
      n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    for (const s of [-1, 1])
      for (let x = 0; x < l; x += 10) arbre([mel(a[0], b[0], x / l) + n[0] * s * 38, mel(a[1], b[1], x / l) + n[1] * s * 38], 2.2 + rnd());
  }
  /* terrain du projet */
  const site = retrait([brut(0, 0), brut(2, 0), brut(2, 2), brut(0, 2)], [lh(0), lv(2), lh(2), lv(0)]);
  for (const s of [1, 2, 3]) {
    const a = site[s],
      b = site[(s + 1) % 4],
      L = dist(a, b);
    for (let x = 8; x < L - 6; x += 9.5)
      arbre([mel(a[0], b[0], x / L) + ((b[1] - a[1]) / L) * 2.4, mel(a[1], b[1], x / L) - ((b[0] - a[0]) / L) * 2.4], 2.3);
  }
  const halles = [
    [0.07, 0.09, 0.46, 0.33, 8, 4],
    [0.53, 0.1, 0.93, 0.4, 9, 5],
    [0.08, 0.45, 0.34, 0.92, 7, 3],
    [0.46, 0.56, 0.9, 0.9, 8, 5],
  ];
  halles.forEach((h) => {
    const s = sub(site, h[0], h[1], h[2], h[3]);
    for (let k = 0; k < h[5]; k++) bati(sub(s, 0, k / h[5], 1, (k + 1) / h[5]), h[4], 2.6, 0.5, 1);
  });
  /* programme : u0 v0 u1 v1 niveaux phase rdc étages attique */
  const P = [
    [0.045, 0.045, 0.325, 0.15, 6, 0, 2, 0, 1],
    [0.045, 0.2, 0.135, 0.5, 5, 0, 0, 0, 0],
    [0.22, 0.225, 0.325, 0.335, 11, 0, 2, 0, 1],
    [0.4, 0.045, 0.72, 0.15, 6, 1, 2, 1, 0],
    [0.8, 0.045, 0.955, 0.2, 8, 1, 2, 1, 1],
    [0.865, 0.265, 0.955, 0.575, 5, 1, 1, 1, 0],
    [0.56, 0.3, 0.74, 0.44, 2, 1, 3, 3, 0],
    [0.045, 0.585, 0.135, 0.955, 7, 2, 2, 0, 1],
    [0.2, 0.85, 0.52, 0.955, 5, 2, 0, 0, 0],
    [0.585, 0.8, 0.755, 0.955, 6, 2, 2, 0, 1],
    [0.83, 0.66, 0.955, 0.955, 9, 2, 2, 0, 1],
  ];
  const D = [],
    piles = [0, 0, 0, 0],
    yaw = YAW[2],
    dir = [Math.cos(yaw), -Math.sin(yaw)],
    bats = [];
  P.forEach((p, b) => {
    const q = sub(site, p[0], p[1], p[2], p[3]),
      c = cen(q),
      ax = [q[1][0] - q[0][0] + q[2][0] - q[3][0], q[1][1] - q[0][1] + q[2][1] - q[3][1]],
      l = Math.hypot(...ax),
      u = [ax[0] / l, ax[1] / l],
      hu = l / 4,
      hv = (dist(q[1], q[2]) + dist(q[0], q[3])) / 4;
    bats.push({ c, h: p[4] * 3.3 + 1, ph: p[5], q });
    for (let n = 0; n < p[4]; n++) {
      const g = n === 0 ? p[6] : p[7],
        a = p[8] && n === p[4] - 1 ? 1 : 0;
      D.push({ c, u, hu: hu - a * 2.4, hv: hv - a * 2.4, n, ph: p[5], g, top: n === p[4] - 1 ? 1 : 0, N: p[4] });
    }
  });
  D.sort((a, b) => a.n - b.n);
  const inst = [];
  const DEC = [0, -4, 33, 70];
  D.forEach((d) => {
    let o = DEC[d.g];
    const r = piles[d.g]++;
    d.k = r;
    if (d.g === 0) {
      o = r % 2 ? -42 : -67;
      d.k = r >> 1;
    }
    inst.push(d.c[0], d.c[1], d.u[0], d.u[1], d.hu, d.hv, d.n, d.ph, d.g, d.top, dir[0] * o, dir[1] * o, d.k, d.N);
  });
  for (let k = 0; k < 90; k++) {
    const p = [0.17 + rnd() * 0.66, 0.2 + rnd() * 0.62],
      q = bil(site, ...p);
    if (P.some((b) => p[0] > b[0] - 0.03 && p[0] < b[2] + 0.03 && p[1] > b[1] - 0.035 && p[1] < b[3] + 0.035)) continue;
    const s = Math.abs(p[1] - (0.2 + 0.62 * p[0] + 0.06 * Math.sin(p[0] * 9)));
    if (s < 0.035 || Math.hypot((p[0] - 0.42) / 1.1, p[1] - 0.56) < 0.085) continue;
    arbre(q, 1.8 + rnd() * 2.3, 1);
  }
  /* transports et accès */
  const m1 = cat([
    [-560, 250],
    [-380, 214],
    [-210, 168],
    [-60, 128],
    [118, 106],
    [200, 30],
    [262, -70],
    [300, -200],
    [380, -330],
    [470, -420],
  ]);
  const bd = (j) => {
      const p = brut(2, j);
      return [p[0], p[1]];
    },
    m2 = cat([-6, -4, -2, 0, 1, 2, 4, 6, 8].map(bd));
  const pied = (a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => [mel(a[0], b[0], i / n), mel(a[1], b[1], i / n)]);
  const acces = [
    cat([[118, 106], [108, 98], bil(site, 0.985, 0.9), bil(site, 0.9, 0.62)], 8),
    cat([brut(2, 0), bil(site, 1, 0.04), bil(site, 0.77, 0.22)], 10),
    cat([brut(0, 1).map((x, i) => x + (i ? 0 : -60)), bil(site, 0, 0.54), bil(site, 0.16, 0.54)], 10),
  ];
  return {
    V: new Float32Array(V),
    A: new Float32Array(A),
    I: new Float32Array(inst),
    ilots,
    allees,
    fleuve,
    emprises,
    site,
    sub,
    bil,
    lignes,
    bats,
    piles,
    dir,
    cat,
    brut,
    lv,
    lh,
    m1,
    m2,
    arrets1: [
      [-210, 168],
      [118, 106],
      [300, -200],
    ],
    arrets2: [bd(-2), bd(0), bd(2), bd(4)],
    acces,
    P,
    N,
  };
}

/* 3. SOLS PEINTS
   Sol dessiné une fois : voiries, trottoirs, jardins, eau, marquages, ombres de contact */
function peindreSol(v, T) {
  const c = document.createElement('canvas');
  c.width = c.height = T;
  const g = c.getContext('2d'),
    k = T / COTE;
  g.setTransform(k, 0, 0, k, T / 2, T / 2);
  g.lineJoin = g.lineCap = 'round';
  const ch = (P, f) => {
    g.beginPath();
    P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    if (f) g.closePath();
  };
  const B = 620;
  g.fillStyle = '#3F0F52';
  g.fillRect(-B, -B, 2 * B, 2 * B);
  v.ilots.forEach((b) => {
    g.fillStyle = '#5E2D74';
    ch(b.q, 1);
    g.fill();
    g.strokeStyle = '#7A4A90';
    g.lineWidth = 0.45;
    g.stroke();
  });
  v.ilots.forEach((b) => {
    const s = b.type === 'parc' ? 0.035 : 0.05;
    g.fillStyle =
      b.type === 'parc' || b.type === 'quai' ? '#4B1961' : b.type === 'barres' ? '#4E1C64' : b.type === 'place' ? '#6B3A81' : '#491660';
    ch(v.sub(b.q, s, s, 1 - s, 1 - s), 1);
    g.fill();
    if (b.type === 'place') {
      g.save();
      ch(b.q, 1);
      g.clip();
      g.strokeStyle = '#7D4E93';
      g.lineWidth = 0.3;
      for (let t = 0; t <= 1; t += 0.07) {
        ch([v.bil(b.q, t, 0), v.bil(b.q, t, 1)]);
        g.stroke();
        ch([v.bil(b.q, 0, t), v.bil(b.q, 1, t)]);
        g.stroke();
      }
      g.restore();
    }
  });
  g.strokeStyle = '#7E5094';
  g.lineWidth = 3;
  v.allees.forEach((a) => {
    ch(a);
    g.stroke();
  });
  /* marquages */
  g.strokeStyle = '#7B4C90';
  g.lineWidth = 0.42;
  for (let i = -v.N; i <= v.N + 1; i++) {
    if (i === 2) continue;
    g.setLineDash([3, 4]);
    ch(Array.from({ length: 14 }, (_, j) => v.brut(i, j - 6)));
    g.stroke();
  }
  for (let j = -v.N; j <= v.N + 1; j++) {
    g.setLineDash([3, 4]);
    ch(Array.from({ length: 14 }, (_, i) => v.brut(i - 6, j)));
    g.stroke();
  }
  g.setLineDash([]);
  g.strokeStyle = '#5A2A70';
  g.lineWidth = 72;
  ch(v.fleuve);
  g.stroke();
  g.strokeStyle = '#6E3D84';
  g.lineWidth = 66;
  g.stroke();
  g.strokeStyle = '#4B1760';
  g.lineWidth = 64.5;
  g.stroke();
  g.strokeStyle = '#2B0539';
  g.lineWidth = 52;
  g.stroke();
  g.strokeStyle = '#3B0D4B';
  g.lineWidth = 0.5;
  for (const o of [-17, -8, 3, 13]) {
    g.setLineDash([14 + (o % 5), 22, 5, 30]);
    g.beginPath();
    v.fleuve.forEach((p, i) => {
      const n = v.fleuve[Math.min(i + 1, v.fleuve.length - 1)],
        m = v.fleuve[Math.max(0, i - 1)],
        l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1,
        x = p[0] + ((n[1] - m[1]) / l) * o,
        y = p[1] - ((n[0] - m[0]) / l) * o;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    });
    g.stroke();
  }
  g.setLineDash([]);
  const rue = (P, l) => {
    g.strokeStyle = '#4A1960';
    g.lineWidth = l;
    ch(P);
    g.stroke();
    g.strokeStyle = '#734288';
    g.lineWidth = 0.5;
    for (const s of [-1, 1]) {
      g.beginPath();
      P.forEach((p, i) => {
        const a = P[0],
          b = P[P.length - 1],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          x = p[0] + (((b[1] - a[1]) / L) * s * l) / 2,
          y = p[1] - (((b[0] - a[0]) / L) * s * l) / 2;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.stroke();
    }
  };
  for (const j of [-3, 0, 2]) rue([v.brut(2, j), v.brut(7, j)], v.lh(j) * 2 - 2);
  const ax = Array.from({ length: 14 }, (_, j) => v.brut(2, j - 6));
  g.strokeStyle = '#58276E';
  g.lineWidth = 10;
  ch(ax);
  g.stroke();
  g.strokeStyle = '#9468A8';
  g.lineWidth = 0.42;
  for (const o of [-3.4, -1.9, 1.9, 3.4]) {
    g.beginPath();
    ax.forEach((p, i) => (i ? g.lineTo(p[0] + o, p[1]) : g.moveTo(p[0] + o, p[1])));
    g.stroke();
  }
  g.fillStyle = '#8D60A2';
  for (let i = -2; i <= 4; i++)
    for (let j = -2; j <= 4; j++) {
      if (i === 1 && j === 1) continue;
      const p = v.brut(i, j),
        a = v.brut(i, j + 1),
        l = Math.hypot(a[0] - p[0], a[1] - p[1]),
        w = v.lv(i) - 1.6;
      for (const s of [-1, 1]) {
        g.save();
        g.translate(p[0] + ((a[0] - p[0]) / l) * s * (v.lh(j) + 3), p[1] + ((a[1] - p[1]) / l) * s * (v.lh(j) + 3));
        g.rotate(Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.PI / 2);
        for (let x = -w; x < w; x += 1.5) g.fillRect(x, -1.5, 0.75, 3);
        g.restore();
      }
      const b = v.brut(i + 1, j),
        m = Math.hypot(b[0] - p[0], b[1] - p[1]),
        z = v.lh(j) - 1.4;
      for (const s of [-1, 1]) {
        g.save();
        g.translate(p[0] + ((b[0] - p[0]) / m) * s * (v.lv(i) + 3), p[1] + ((b[1] - p[1]) / m) * s * (v.lv(i) + 3));
        g.rotate(Math.atan2(b[1] - p[1], b[0] - p[0]));
        for (let x = -z; x < z; x += 1.5) g.fillRect(-1.5, x, 3, 0.75);
        g.restore();
      }
    }
  g.fillStyle = '#4A1860';
  ch(v.site, 1);
  g.fill();
  g.strokeStyle = '#7A4A90';
  g.lineWidth = 0.5;
  g.stroke();
  /* ombre de contact */
  g.shadowColor = 'rgba(22,0,32,.75)';
  g.shadowBlur = 3.4 * k;
  g.fillStyle = '#3A0D4B';
  v.emprises.forEach((e) => {
    if (!e.g) {
      ch(e.q, 1);
      g.fill();
    }
  });
  return c;
}
function peindreSite(v, T) {
  const c = document.createElement('canvas');
  c.width = c.height = T;
  const g = c.getContext('2d'),
    k = T / 240;
  g.setTransform(k, 0, 0, k, T / 2, T / 2);
  g.lineJoin = g.lineCap = 'round';
  const b = (u, w) => v.bil(v.site, u, w),
    ch = (P, f) => {
      g.beginPath();
      P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      if (f) g.closePath();
    };
  ch(v.site, 1);
  g.save();
  g.clip();
  g.fillStyle = '#A27DB4';
  g.fillRect(-120, -120, 240, 240);
  g.strokeStyle = '#B592C5';
  g.lineWidth = 0.28;
  for (let t = 0; t <= 1; t += 0.022) {
    ch([b(t, 0), b(t, 1)]);
    g.stroke();
    ch([b(0, t), b(1, t)]);
    g.stroke();
  }
  g.fillStyle = '#7B4F90';
  for (const L of [
    [
      [0.17, 0.4],
      [0.4, 0.2],
      [0.54, 0.22],
      [0.52, 0.46],
      [0.36, 0.6],
      [0.18, 0.56],
    ],
    [
      [0.18, 0.62],
      [0.36, 0.66],
      [0.54, 0.56],
      [0.8, 0.5],
      [0.8, 0.62],
      [0.56, 0.78],
      [0.2, 0.8],
    ],
    [
      [0.78, 0.24],
      [0.84, 0.24],
      [0.84, 0.58],
      [0.78, 0.46],
    ],
  ]) {
    g.beginPath();
    const Q = v.cat(
      [...L, L[0]].map((p) => b(...p)),
      10,
    );
    Q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
    g.fill();
    g.strokeStyle = '#C4A6D2';
    g.lineWidth = 0.5;
    g.stroke();
  }
  g.strokeStyle = '#E2D2EA';
  g.lineWidth = 4.2;
  const al = [];
  for (let t = 0.0; t <= 1.001; t += 0.04) al.push(b(t, 0.2 + 0.62 * t + 0.06 * Math.sin(t * 9)));
  ch(al);
  g.stroke();
  g.lineWidth = 2.6;
  ch(v.cat([b(0.36, 0), b(0.37, 0.22), b(0.4, 0.46), b(0.55, 0.66), b(0.555, 1)], 10));
  g.stroke();
  ch(v.cat([b(0, 0.54), b(0.2, 0.56), b(0.4, 0.53), b(0.75, 0.52), b(1, 0.62)], 10));
  g.stroke();
  const p = b(0.42, 0.56);
  g.fillStyle = '#E2D2EA';
  g.beginPath();
  g.ellipse(p[0], p[1], 14, 11.5, -0.3, 0, 7);
  g.fill();
  g.fillStyle = '#3F1152';
  g.beginPath();
  g.ellipse(p[0], p[1], 9.5, 7.6, -0.3, 0, 7);
  g.fill();
  g.strokeStyle = '#8D62A1';
  g.lineWidth = 0.4;
  g.beginPath();
  g.ellipse(p[0], p[1], 6, 4.6, -0.3, 0, 7);
  g.stroke();
  g.shadowColor = 'rgba(40,5,55,.6)';
  g.shadowBlur = 3 * k;
  g.fillStyle = '#8A5F9D';
  v.bats.forEach((x) => {
    ch(x.q, 1);
    g.fill();
  });
  g.restore();
  return c;
}

/* 4. POINT DE VUE
   e : { a, b, t, px }, avancement du volume, du bilan et des tracés (0 à 1), puis parallaxe (-0,5 à 0,5).
   Utilisé par le rendu, par les repères HTML et par les images de repli : les trois restent superposables. */
function pointDeVue(e, w, h) {
  const a = lisse(0, 1, e.a),
    b = lisse(0, 1, e.b),
    m = (T) => mel(mel(T[0], T[1], a), T[2], b);
  const yb = m(YAW),
    yaw = yb + e.px * MAQUETTE.parallaxe * (0.25 + 0.75 * a),
    pitch = m(PITCH),
    Z = m(ZOOM) * Math.max(w / MAQUETTE.reference[0], h / MAQUETTE.reference[1]);
  return {
    yb,
    yaw,
    pitch,
    Z,
    ox: w * (MAQUETTE.centreX + decalageX(w)),
    oy: h * m(MAQUETTE.centreY),
    c: Math.cos(yaw),
    s: Math.sin(yaw),
    sp: Math.sin(pitch),
    cp: Math.cos(pitch),
    a,
    b,
  };
}
/* Fenêtre étroite (1366 px à 125 ou 150 %) : la maquette se décale vers la droite pour laisser la place au texte. */
function decalageX(w) {
  return Math.max(0, (1100 - w) / 1100) * 0.42;
}
function projeter(p, e, w, h) {
  const q = pointDeVue(e, w, h),
    x = p[0] * q.c - p[1] * q.s,
    y = p[0] * q.s + p[1] * q.c;
  return [q.ox + x * q.Z, q.oy + (y * q.sp - (p[2] || 0) * q.cp) * q.Z];
}
const phasesProjet = (a) => [lisse(0.26, 0.62, a), lisse(0.44, 0.8, a), lisse(0.62, 0.985, a)];
const sommetsPiles = (v) =>
  v.piles.map((n, g) => {
    const o = [-54.5, -4, 33, 70][g];
    return [v.dir[0] * o, v.dir[1] * o, (g ? n : n / 2) * 3.15];
  });

/* 5. RENDU
   Renvoie null si la machine n'a pas d'accélération graphique : le portail affiche alors les images de repli. */
async function creerMaquette(toile, v, force) {
  const souffle = () => new Promise((r) => setTimeout(r));
  const gl = toile.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: !force,
  });
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info'),
    carte = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  if (!force && /swiftshader|llvmpipe|basic render|software/i.test(carte)) return null;
  const COMMUN = `#version 300 es
precision highp float; precision highp sampler2DShadow;
uniform vec2 uRes,uO; uniform float uDx; uniform float uZ,uA,uB,uT,uM; uniform vec4 uCam; uniform vec3 uL,uG; uniform mat3 uLM; uniform float uPasse;
vec4 proj(vec3 p){ if(uPasse>.5){ vec3 q=uLM*p; return vec4(q.xy/490.,-q.z/900.,1.);} vec2 r=vec2(p.x*uCam.x-p.y*uCam.y,p.x*uCam.y+p.y*uCam.x);
 vec2 s=vec2(uO.x+r.x*uZ,uO.y+(r.y*uCam.z-p.z*uCam.w)*uZ); return vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,-(r.y*uCam.w+p.z*uCam.z)/1600.,1.); }
`;
  const FRAG =
    COMMUN +
    `uniform sampler2DShadow uOmbre; out vec4 o; const vec3 FOND=vec3(.2275,.0392,.2941);
float ombre(vec3 p,vec3 n){ vec3 q=uLM*(p+n*.75); vec3 s=vec3(q.xy/490.,-q.z/900.)*.5+.5; if(any(lessThan(s.xy,vec2(.003)))||any(greaterThan(s.xy,vec2(.997)))) return 1.; float e=1./float(textureSize(uOmbre,0).x),t=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) t+=texture(uOmbre,vec3(s.xy+vec2(i,j)*e*1.25,s.z-.0007)); return t/9.; }
vec4 fin(vec3 c,vec3 w,float contexte){ c=mix(c,mix(FOND,c,.42),contexte*uB); float d=length(w.xy); c=mix(c,FOND,smoothstep(330.,495.,d)); vec2 p=gl_FragCoord.xy/uRes; c=mix(FOND,c,smoothstep(.385,.60,p.x-uDx)); c=mix(c,FOND,smoothstep(.80,.93,p.y)*.93);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; return vec4(c,1.); }
`;
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    p.u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i).name;
      p.u[a] = gl.getUniformLocation(p, a);
    }
    return p;
  };
  const pSol = prog(
    COMMUN + `layout(location=0) in vec2 a; out vec3 w; void main(){ w=vec3(a*520.,0.); gl_Position=proj(w); }`,
    FRAG +
      `in vec3 w; uniform sampler2D uSol,uSite; uniform float uS;
void main(){ vec3 c=texture(uSol,w.xy/1040.+.5).rgb; vec2 q=w.xy/240.+.5; float pr=0.; if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){ vec4 t=texture(uSite,q); pr=t.a*uS; c=mix(c,t.rgb/max(t.a,.01),pr);} float s=ombre(w,vec3(0.,0.,1.)); o=fin(c*mix(vec3(.50,.36,.56),vec3(1.06),s),w,1.-pr*.75); }`,
  );
  const pBat = prog(
    COMMUN +
      `layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec4 uv; layout(location=3) in vec3 m; uniform float uD; out vec3 w,N; out vec4 U; flat out vec3 M;
void main(){ w=a; if(m.z>.5) w.z=a.z*uD-(1.-uD)*.6; N=n; U=uv; M=m; gl_Position=proj(w); }`,
    FRAG +
      `in vec3 w,N; in vec4 U; flat in vec3 M;
void main(){ vec3 n=normalize(N); float l=max(dot(n,uL),0.),s=l>0.02?ombre(w,n):0.; bool mur=M.y<.5; vec3 cl=mix(vec3(.455,.275,.535),vec3(.565,.385,.64),M.x),om=mix(vec3(.255,.085,.325),vec3(.33,.145,.405),M.x); if(M.y>1.5&&M.y<2.5){cl*=.96;} if(mur){cl*=.90;}
 float t=s*(M.y>.5&&M.y<1.5?1.:smoothstep(0.,.75,l)); vec3 c=mix(om,cl,t); vec2 f=fwidth(U.xy);
 if(mur){ vec2 g=vec2(U.x/3.1,U.y/3.2); vec2 d=abs(fract(g)-.5); vec2 e=f/vec2(3.1,3.2); float fe=(1.-smoothstep(.21-e.x,.21+e.x,d.x))*(1.-smoothstep(.27-e.y,.27+e.y,d.y))*step(1.2,U.y)*step(U.y,U.w-.8); c=mix(c,c*.70,fe*(1.-smoothstep(.35,.8,max(e.x,e.y)))*.9); c*=mix(.74,1.,smoothstep(0.,7.,w.z)); }
 else if(M.y>.5&&M.y<2.5){ vec2 b=min(U.xy,U.zw-U.xy); float a=1.-smoothstep(.28,.28+1.2*max(f.x,f.y),min(b.x,b.y)); c=mix(c,c*1.22+.03,a*.62); if(M.y>1.5){ float r=abs(fract(U.y/.9)-.5); c*=1.-.07*(1.-smoothstep(.05,.2,r))*(1.-smoothstep(.3,.8,f.y/.9)); } }
 o=fin(c,w,1.); }`,
  );
  const pDal = prog(
    COMMUN +
      `layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=4) in vec4 i0; layout(location=5) in vec4 i1; layout(location=6) in vec4 i2; layout(location=7) in vec2 i3; out vec3 w,N; out vec4 U; flat out vec3 M; flat out float K; uniform vec2 uDir;
void main(){ float ph=i1.w,g=uG[int(ph+.5)],lev=i1.z,H=3.3; float loc=clamp(g*1.25-.25*lev/max(i3.y,1.),0.,1.); float ec=smoothstep(0.,.42,uB),ti=smoothstep(0.,1.,clamp((uB-.30)/.70*1.45-.45*(i3.x/22.),0.,1.)); float ep=H*loc*(1.-.34*ec); float z=lev*H*loc+lev*ec*3.1; vec2 u=normalize(mix(i0.zw,dot(i0.zw,uDir)>0.?uDir:-uDir,ti)),c=mix(i0.xy,i2.zw,ti),h=mix(i1.xy,vec2(11.5),ti); ep=mix(ep,1.9,ti); z=mix(z,i3.x*3.15,ti)+sin(3.14159*ti)*(16.+i3.x*.5);
 vec2 p=c+u*a.x*h.x+vec2(-u.y,u.x)*a.y*h.y; w=vec3(p,z+a.z*ep); if(loc<.004) w.z=-40.; N=vec3(u*n.x+vec2(-u.y,u.x)*n.y,n.z);
 float L=abs(n.x)>.5?h.y:h.x; U=n.z>.5?vec4((a.xy*.5+.5)*h*2.,h*2.):vec4(((abs(n.x)>.5?a.y:a.x)*.5+.5)*L*2.,a.z*ep,L*2.,ep); M=vec3(i2.x,n.z,i2.y); K=ti; gl_Position=proj(w); }`,
    FRAG +
      `in vec3 w,N; in vec4 U; flat in vec3 M; flat in float K; uniform float uF;
void main(){ vec3 n=normalize(N); float l=max(dot(n,uL),0.),s=l>0.02?ombre(w,n):0.; int g=int(M.x+.5); vec3 b0=vec3(.985,.965,1.),b1=vec3(.985,.965,1.); vec3 pr=g==0?vec3(1.,.985,1.):g==1?vec3(.80,.66,.87):g==2?vec3(.60,.39,.70):vec3(.91,.83,.95); float q=smoothstep(.05,.5,uB); b1=mix(mix(b0,pr,.28),pr,q); vec3 om=b1*vec3(.66,.55,.73); float t=s*(n.z>.5?1.:smoothstep(0.,.8,l)); vec3 c=mix(om,b1,t); vec2 f=fwidth(U.xy);
 if(n.z<.5){ float pas=g==1?1.55:3.0; float d=abs(fract(U.x/pas)-.5),e=f.x/pas,dv=abs(U.y/U.w-.46),ev=f.y/U.w; float lx=g==2?.44:g==1?.36:.24; float fe=(1.-smoothstep(lx-e,lx+e,d))*(1.-smoothstep(.30-ev,.30+ev,dv)); fe*=1.-smoothstep(.4,.9,e); c=mix(c,c*vec3(.60,.44,.70),fe*.82*(1.-K*.8)); c=mix(c,b1,smoothstep(.86-ev,.90+ev,U.y/U.w)*.45*t); c*=mix(.86,1.,smoothstep(0.,6.,w.z)); }
 else { vec2 b=min(U.xy,U.zw-U.xy); float m=min(b.x,b.y),a=1.-smoothstep(.45,.45+1.2*max(f.x,f.y),m); c=mix(c,vec3(.50,.28,.60),a*.34); if(M.z>.5&&g==0){ float v=step(2.2,m)*(1.-K); float gr=abs(fract((U.x+U.y)/1.6)-.5); c=mix(c,c*vec3(.86,.78,.90),v*.55*(1.-smoothstep(.10,.28,gr))); } }
 o=fin(c,w,0.); }`,
  );
  const pArb = prog(
    COMMUN +
      `layout(location=0) in vec3 a; layout(location=4) in vec4 i0; layout(location=5) in float i1; out vec3 w,N; flat out vec2 M; uniform float uS;
void main(){ float k=i1>.5?uS*(1.-smoothstep(0.,.35,uB)):1.; float r=i0.z*k,g=i0.w*47.; vec3 d=sin(a.yzx*4.6+g)*.5+sin(a.zxy*7.1+g*1.7)*.3; float b=1.+dot(d,a)*.26; N=normalize(a+d*.42); w=vec3(i0.xy,0.)+vec3(a.xy*r*b,a.z*r*b*(1.05+.3*i0.w)+r*1.25+.6*k); if(k<.02) w.z=-30.; M=vec2(i0.w,i1); gl_Position=proj(w); }`,
    FRAG +
      `in vec3 w,N; flat in vec2 M;
void main(){ vec3 n=normalize(N); float l=max(dot(n,uL),0.),s=ombre(w,n); vec3 cl=mix(mix(vec3(.55,.36,.63),vec3(.64,.45,.72),M.x),vec3(.80,.66,.87),M.y),om=mix(vec3(.28,.11,.35),vec3(.47,.28,.56),M.y); o=fin(mix(om,cl,smoothstep(.05,.9,l)*s*.9+.12*n.z),w,1.-M.y); }`,
  );
  const pTr = prog(
    COMMUN +
      `layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec4 m; out vec4 U; out vec2 w; uniform float uPx; flat out float K;
void main(){ float k=m.y; float g=k>5.5&&k<8.5?smoothstep(m.x-.02,m.x+.10,uT*1.12):1.; float px=n.z*(k>5.5&&k<8.5?g:1.); vec3 p=a+vec3(n.xy*px*uPx/uZ,0.); U=vec4(m.x,m.z,m.w,n.z); K=k; w=p.xy; gl_Position=proj(p); if(k<10.5) gl_Position.z=-.99; }`,
    FRAG +
      `in vec4 U; in vec2 w; flat in float K;
void main(){ float pl=1.-smoothstep(.02,.34,uA),t=uT*1.12; vec4 c=vec4(1.); float a=pl;
 if(K<.5){ c=vec4(.80,.67,.87,.40); a*=smoothstep(U.x*.8,U.x*.8+.14,t*1.1); }
 else if(K<1.5){ c=vec4(.17,.02,.23,.85); a*=step(U.x,t); }
 else if(K<2.5){ c=vec4(1.); a*=step(U.x,t); }
 else if(K<3.5){ c=vec4(.80,.62,.89,1.); a*=step(U.x,t); }
 else if(K<4.5){ c=vec4(1.); float s=smoothstep(.55,1.,uT); a*=step(U.x,s)*step(fract(U.y/7.),.58); }
 else if(K<5.5){ c=vec4(1.,1.,1.,.55); a*=step(U.x,smoothstep(.1,.8,uT))*step(fract(U.y/9.),.42); }
 else if(K<6.5){ c=vec4(.2275,.0392,.2941,1.); }
 else if(K<7.5){ c=vec4(1.); }
 else if(K<8.5){ c=vec4(.80,.62,.89,1.); }
 else if(K<9.5){ c=vec4(1.); a=mix(pl,.55*(1.-uB),smoothstep(.0,.4,uA))*step(U.x,smoothstep(0.,.45,uT+uA)); }
 else if(K<10.5){ float h=abs(fract((w.x+w.y)/7.)-.5),e=fwidth((w.x+w.y)/7.); c=vec4(1.,1.,1.,.10+.26*(1.-smoothstep(.07-e,.07+e,h))); a*=smoothstep(.15,.5,uT); }
 else { c=vec4(1.,1.,1.,.62); a=step(U.x,smoothstep(.45,.95,uB)*1.01)*smoothstep(.4,.6,uB); }
 vec2 p=gl_FragCoord.xy/uRes; a*=c.a*smoothstep(.385,.60,p.x-uDx)*(1.-smoothstep(330.,480.,length(w)))*(1.-smoothstep(.80,.91,p.y)*.97); if(a<.004) discard; o=vec4(c.rgb,a); }`,
  );
  await souffle();
  const tampon = (d, t = gl.ARRAY_BUFFER) => {
    const b = gl.createBuffer();
    gl.bindBuffer(t, b);
    gl.bufferData(t, d, gl.STATIC_DRAW);
    return b;
  };
  const vao = (f) => {
    const a = gl.createVertexArray();
    gl.bindVertexArray(a);
    f();
    gl.bindVertexArray(null);
    return a;
  };
  const att = (l, n, pas, off, div = 0) => {
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, n, gl.FLOAT, false, pas * 4, off * 4);
    if (div) gl.vertexAttribDivisor(l, div);
  };
  const aSol = vao(() => {
    tampon(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]));
    att(0, 2, 2, 0);
  });
  const aBat = vao(() => {
      tampon(v.V);
      att(0, 3, 13, 0);
      att(1, 3, 13, 3);
      att(2, 4, 13, 6);
      att(3, 3, 13, 10);
    }),
    nBat = v.V.length / 13;
  const cube = [];
  {
    const F = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [x, y] of F) {
      const c = x
          ? [
              [x, -1],
              [x, 1],
            ]
          : [
              [-1, y],
              [1, y],
            ],
        P = [
          [...c[0], 0],
          [...c[1], 0],
          [...c[1], 1],
          [...c[0], 1],
        ];
      for (const i of [0, 1, 2, 0, 2, 3]) cube.push(...P[i], x, y, 0);
    }
    for (const z of [0, 1]) {
      const P = [
        [-1, -1, z],
        [1, -1, z],
        [1, 1, z],
        [-1, 1, z],
      ];
      for (const i of [0, 1, 2, 0, 2, 3]) cube.push(...P[i], 0, 0, z ? 1 : -1);
    }
  }
  const aDal = vao(() => {
      tampon(new Float32Array(cube));
      att(0, 3, 6, 0);
      att(1, 3, 6, 3);
      tampon(v.I);
      att(4, 4, 14, 0, 1);
      att(5, 4, 14, 4, 1);
      att(6, 4, 14, 8, 1);
      att(7, 2, 14, 12, 1);
    }),
    nDal = v.I.length / 14;
  const sph = [],
    ico = [];
  {
    const t = (1 + Math.sqrt(5)) / 2,
      n = (p) => {
        const l = Math.hypot(...p);
        return p.map((x) => x / l);
      },
      P = [
        [-1, t, 0],
        [1, t, 0],
        [-1, -t, 0],
        [1, -t, 0],
        [0, -1, t],
        [0, 1, t],
        [0, -1, -t],
        [0, 1, -t],
        [t, 0, -1],
        [t, 0, 1],
        [-t, 0, -1],
        [-t, 0, 1],
      ].map(n),
      m = (a, b) => n([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
    for (const f of [
      [0, 11, 5],
      [0, 5, 1],
      [0, 1, 7],
      [0, 7, 10],
      [0, 10, 11],
      [1, 5, 9],
      [5, 11, 4],
      [11, 10, 2],
      [10, 7, 6],
      [7, 1, 8],
      [3, 9, 4],
      [3, 4, 2],
      [3, 2, 6],
      [3, 6, 8],
      [3, 8, 9],
      [4, 9, 5],
      [2, 4, 11],
      [6, 2, 10],
      [8, 6, 7],
      [9, 8, 1],
    ]) {
      const [a, b, c] = f.map((i) => P[i]),
        x = m(a, b),
        y = m(b, c),
        z = m(c, a);
      for (const q of [a, x, z, x, b, y, z, y, c, x, y, z]) sph.push(...q);
      ico.push(...a, ...b, ...c);
    }
  }
  const aArb = vao(() => {
      tampon(new Float32Array(sph));
      att(0, 3, 3, 0);
      tampon(v.A);
      att(4, 4, 5, 0, 1);
      att(5, 1, 5, 4, 1);
    }),
    nArb = v.A.length / 5;
  const aIco = vao(() => {
    tampon(new Float32Array(ico));
    att(0, 3, 3, 0);
    tampon(v.A);
    att(4, 4, 5, 0, 1);
    att(5, 1, 5, 4, 1);
  });
  /* tracés : pos3 décalage2 px kind… */
  const L = [];
  const s3 = (p, n, e, m) => L.push(p[0], p[1], p[2] || 0, n[0], n[1], e, ...m);
  const ruban = (P, e, k, s0 = 0, s1 = 1) => {
    const D = [0];
    for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const T = D[D.length - 1],
      N = P.map((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      });
    for (let i = 0; i < P.length - 1; i++) {
      const q = [
        [i, 1],
        [i + 1, 1],
        [i + 1, -1],
        [i, 1],
        [i + 1, -1],
        [i, -1],
      ];
      for (const [j, s] of q) s3(P[j], [N[j][0] * s, N[j][1] * s], e / 2, [mel(s0, s1, D[j] / T), k, D[j], s]);
    }
  };
  const disque = (c, r, k, s) => {
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * 6.2832,
        b = ((i + 1) / 28) * 6.2832;
      s3(c, [0, 0], 0, [s, k, 0, 0]);
      s3(c, [Math.cos(a), Math.sin(a)], r, [s, k, 0, 0]);
      s3(c, [Math.cos(b), Math.sin(b)], r, [s, k, 0, 0]);
    }
  };
  v.lignes.forEach((l) => {
    const s = borne(Math.hypot((l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2) / 450);
    ruban(l, 1.05, 0, s, s);
  });
  const cercle = (r) =>
    Array.from({ length: 121 }, (_, i) => [Math.cos((i / 120) * 6.2832 - 1.57) * r, Math.sin((i / 120) * 6.2832 - 1.57) * r]);
  ruban(cercle(175), 1.5, 5);
  ruban(cercle(290), 1.5, 5);
  for (let i = 0; i < 2; i++)
    for (const t of [
      [0, 1, 2],
      [0, 2, 3],
    ]) {
      if (i) continue;
      t.forEach((k) => s3(v.site[k], [0, 0], 0, [0, 10, 0, 0]));
    }
  ruban(v.m2, 9, 1);
  ruban(v.m1, 11, 1);
  ruban(v.m2, 3.6, 3);
  ruban(v.m1, 5, 2);
  const tour = [...v.site, v.site[0]],
    T = [];
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 12; k++) T.push([mel(tour[i][0], tour[i + 1][0], k / 12), mel(tour[i][1], tour[i + 1][1], k / 12)]);
  T.push(v.site[0]);
  ruban(T, 3, 9);
  v.acces.forEach((a) => {
    ruban(a, 3.2, 4);
    const p = a[a.length - 1],
      b = a[a.length - 2],
      l = Math.hypot(p[0] - b[0], p[1] - b[1]),
      d = [(p[0] - b[0]) / l, (p[1] - b[1]) / l];
    for (const q of [
      [d[0] * 13, d[1] * 13],
      [-d[1] * 7.5, d[0] * 7.5],
      [d[1] * 7.5, -d[0] * 7.5],
    ]) {
      const m = Math.hypot(...q);
      s3(p, [q[0] / m, q[1] / m], m, [0.86, 7, 0, 0]);
    }
  });
  const posL = (P, a) => {
    let m = 0,
      b = 1e9;
    P.forEach((p, i) => {
      const d = Math.hypot(p[0] - a[0], p[1] - a[1]);
      if (d < b) {
        b = d;
        m = i;
      }
    });
    return m / (P.length - 1);
  };
  v.arrets2.forEach((a) => {
    const s = posL(v.m2, a);
    disque(a, 8, 6, s);
    disque(a, 6.2, 8, s);
    disque(a, 3.2, 6, s);
  });
  v.arrets1.forEach((a) => {
    const s = posL(v.m1, a);
    disque(a, 11, 6, s);
    disque(a, 8.8, 7, s);
    disque(a, 4.8, 6, s);
  });
  const nT = L.length / 10;
  {
    const a = YAW[2],
      n = [-Math.sin(a) * 15, -Math.cos(a) * 15];
    [0, 18, 36, 54, 72].forEach((z, i) =>
      ruban(
        [-92, 92].map((o) => [v.dir[0] * o + n[0], v.dir[1] * o + n[1], z]),
        i ? 2.2 : 4.4,
        11,
      ),
    );
  }
  const nG = L.length / 10 - nT;
  const aTr = vao(() => {
    tampon(new Float32Array(L));
    att(0, 3, 10, 0);
    att(1, 3, 10, 3);
    att(2, 4, 10, 6);
  });
  const tex = (c) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const e = gl.getExtension('EXT_texture_filter_anisotropic');
    if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return t;
  };
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  await souffle();
  const tSol = tex(peindreSol(v, Math.min(4096, max)));
  await souffle();
  const tSite = tex(peindreSite(v, Math.min(2048, max)));
  await souffle();
  const ombre = (t) => {
    const T = Math.min(t, max),
      o = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, o);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, T, T);
    for (const [k, x] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
      [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, x);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, o, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { T, o, f };
  };
  const ombres = MAQUETTE.ombres.map(ombre);
  let cle = '';
  return {
    gl,
    carte,
    dessine(e, w, h, d, reduit) {
      const W = Math.round(w * d),
        H = Math.round(h * d);
      if (toile.width !== W || toile.height !== H) {
        toile.width = W;
        toile.height = H;
      }
      const q = pointDeVue(e, w, h),
        G = phasesProjet(e.a),
        O = ombres[reduit ? 1 : 0],
        dem = 1 - lisse(0.08, 0.4, e.a),
        tS = lisse(0.22, 0.6, e.a);
      const az = mel(mel(-2.36, -3.05, q.a), -3.75, q.b),
        el = mel(mel(0.86, 0.8, q.a), 0.74, q.b),
        vx = Math.cos(az) * Math.cos(el),
        vy = Math.sin(az) * Math.cos(el),
        cb = Math.cos(q.yb),
        sb = Math.sin(q.yb),
        l = [vx * cb + vy * sb, -vx * sb + vy * cb, Math.sin(el)];
      const r = [l[1], -l[0], 0],
        lr = Math.hypot(r[0], r[1]);
      r[0] /= lr;
      r[1] /= lr;
      const up = [l[1] * r[2] - l[2] * r[1], l[2] * r[0] - l[0] * r[2], l[0] * r[1] - l[1] * r[0]];
      const LM = new Float32Array([r[0], up[0], l[0], r[1], up[1], l[1], r[2], up[2], l[2]]);
      const poser = (p, passe) => {
        gl.useProgram(p);
        const u = p.u,
          f = (n, x) => u[n] && gl.uniform1f(u[n], x);
        gl.uniform2f(u.uRes, W, H);
        gl.uniform2f(u.uO, q.ox * d, q.oy * d);
        f('uDx', decalageX(w));
        f('uZ', q.Z * d);
        f('uA', e.a);
        f('uB', e.b);
        f('uT', e.t);
        f('uPx', d);
        f('uD', dem);
        f('uS', tS);
        f('uPasse', passe);
        u.uCam && gl.uniform4f(u.uCam, q.c, q.s, q.sp, q.cp);
        u.uL && gl.uniform3fv(u.uL, l);
        (u.uG || u['uG[0]']) && gl.uniform3fv(u.uG, G);
        u.uLM && gl.uniformMatrix3fv(u.uLM, false, LM);
        u.uDir && gl.uniform2fv(u.uDir, v.dir);
        u.uOmbre && gl.uniform1i(u.uOmbre, 0);
        u.uSol && gl.uniform1i(u.uSol, 1);
        u.uSite && gl.uniform1i(u.uSite, 2);
      };
      const volumes = (p) => {
        poser(pBat, p);
        gl.bindVertexArray(aBat);
        gl.drawArrays(gl.TRIANGLES, 0, nBat);
        if (e.a > 0.2) {
          poser(pDal, p);
          gl.bindVertexArray(aDal);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nDal);
        }
        poser(pArb, p);
        gl.bindVertexArray(p ? aIco : aArb);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, (p ? ico : sph).length / 3, nArb);
      };
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      const k = [e.a, e.b].map((x) => x.toFixed(4)).join() + O.T;
      gl.activeTexture(gl.TEXTURE0);
      if (k !== cle) {
        cle = k;
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, O.f);
        gl.viewport(0, 0, O.T, O.T);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.5, 3);
        volumes(1);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.bindTexture(gl.TEXTURE_2D, O.o);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tSol);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, tSite);
      gl.viewport(0, 0, W, H);
      gl.clearColor(58 / 255, 10 / 255, 75 / 255, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      poser(pSol, 0);
      gl.bindVertexArray(aSol);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      volumes(0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      poser(pTr, 0);
      if (e.a > 0.34) gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.ALWAYS);
      gl.bindVertexArray(aTr);
      if (e.a < 0.4) gl.drawArrays(gl.TRIANGLES, 0, nT);
      gl.depthFunc(gl.LEQUAL);
      if (e.b > 0.4) {
        gl.enable(gl.DEPTH_TEST);
        gl.drawArrays(gl.TRIANGLES, nT, nG);
      }
      gl.bindVertexArray(null);
    },
  };
}
