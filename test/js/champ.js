// ---------------------------------------------------------------------
// CHAMP : où la ville est debout. 0 : la carte, 1 : les volumes, sur une grille du quartier (un nombre tous les 19 m).
// La souris et l'outil choisi ne déplacent rien : ils donnent une cible. Chaque point la rejoint à son rythme, sans rebond et à vitesse bornée.
// Le passage reste donc le même, que la souris soit lente, rapide ou qu'elle fasse des allers-retours.
// ---------------------------------------------------------------------
const CHAMP = (() => {
  const N = 96, COTE = 1800, PAS = COTE / (N - 1), X0 = -5 - COTE / 2, Y0 = 12 - COTE / 2, SITE = [-3, 15];
  const v = new Float32Array(N * N), w = new Float32Array(N * N), but = new Float32Array(N * N);
  const doux = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, mele = (a, b, t) => a + (b - a) * t;
  // La carte et la ville sont superposées. La ville apparaît autour du terrain et autour de la souris, avec un large bord doux.
  // ville : 0 tout en carte, 1 tout en volume, 0,5 l'arrivée. s : la souris, posée sur le sol (null : hors de la scène)
  const RYTHME = 5.5, R1 = 235, B1 = 235, RS = 275, BS = 235, rayon = (ville) => ville < 0.5 ? mele(-B1, R1, ville * 2) : mele(R1, 1700, ville * 2 - 1);   // R1, B1 : ville autour du terrain et son bord. RS, BS : autour de la souris. rayon : cercle de ville autour du terrain
  const cible = (x, y, ville, s) => { const a = doux((rayon(ville) - Math.hypot(x - SITE[0], y - SITE[1])) / B1), b = s ? doux((RS - Math.hypot(x - s[0], y - s[1])) / BS) : 0; return 1 - (1 - a) * (1 - b); };
  let cle = '', version = 0, min = 0, max = 0, calme = true;
  function viser(ville, s) {
    const k = [ville.toFixed(4), s ? s[0].toFixed(1) + ',' + s[1].toFixed(1) : ''].join('|'); if (k === cle) return; cle = k; calme = false;
    for (let j = 0, i = 0; j < N; j++) for (let l = 0; l < N; l++, i++) but[i] = cible(X0 + l * PAS, Y0 + j * PAS, ville, s);
  }
  const bornes = () => { min = 1; max = 0; for (let i = 0; i < v.length; i++) { if (v[i] < min) min = v[i]; if (v[i] > max) max = v[i]; } version++; };
  // Solution exacte, la même quel que soit le nombre d'images par seconde. Rend vrai tant que quelque chose bouge
  function avancer(dt) {
    if (calme) return false; const o = RYTHME, x = Math.exp(-o * dt); let reste = false;
    for (let i = 0; i < v.length; i++) { const d = v[i] - but[i], u = w[i]; if (!d && !u) continue; const j = u + o * d, d1 = (d + j * dt) * x, u1 = (u - o * j * dt) * x; if (Math.abs(d1) < 8e-4 && Math.abs(u1) < 4e-3) { v[i] = but[i]; w[i] = 0; } else { v[i] = but[i] + d1; w[i] = u1; reste = true; } }
    bornes(); calme = !reste; return reste;
  }
  function poser(ville, s = null) { viser(ville, s); if (calme) return; v.set(but); w.fill(0); calme = true; bornes(); }
  function lire(x, y) {
    const a = Math.max(0, Math.min(N - 1.001, (x - X0) / PAS)), b = Math.max(0, Math.min(N - 1.001, (y - Y0) / PAS)), i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, k = j * N + i;
    return (v[k] * (1 - p) + v[k + 1] * p) * (1 - q) + (v[k + N] * (1 - p) + v[k + N + 1] * p) * q;
  }
  return { viser, avancer, poser, lire, valeurs: v, N, zone: [X0 - PAS / 2, Y0 - PAS / 2, 1 / (N * PAS)], get version() { return version; }, get min() { return min; }, get max() { return max; } };
})();
