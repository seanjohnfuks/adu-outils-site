// ---------------------------------------------------------------------
// THÉÂTRE : joue la scène dans la page. Il raconte l'histoire de l'outil choisi, passe d'un outil à l'autre sans saut et s'arrête au repos.
// Sur un poste lent, la scène s'allège d'elle-même. Sans WebGL 2, ou si ce n'est pas assez, les mêmes étapes sont montrées en images (medias/scene).
// La photo du sol et les arbres (js/sol.js) arrivent après la première image : la page n'attend jamais après eux.
const imageScene = (n) => (window.IMAGES_SCENE || {})[n] || `medias/scene/${n}.jpg`; // IMAGES_SCENE : copie en un seul fichier (outils/assembler.mjs)
// ---------------------------------------------------------------------
const THEATRE = (() => {
  const VIF = 4.6, VIFS = { bil: 3.2 }, H1 = 1e-3; let PASSES = 24;   // VIF : vitesse de rattrapage (1/s). Une transition dure environ une seconde. Les maquettes, qui ont plus de chemin à faire, un peu plus
  const CLES = Object.keys(MISE.etat('', 0)), SEUIL = { x: 0.02, y: 0.02, az: 0.01, el: 0.01, l: 5e-5, lignes: 0.4, haut: 0.02 };
  const BORNES = { el: [8, 90], lignes: [0, 3000] }; for (const k of ['ville', 'reseau', 'k', 'leg', 'vois', 'bil', 'd', 'voile', 'equip', 'zones', 'rues', 'repere', 'plein', 'pano', 'cadrer', ...Object.keys(MISE.phases(0))]) BORNES[k] = [0, 1];
  // n : finesse des ombres et des arbres. d : densité pendant le mouvement. e : hauteurs de ville préparées pour l'arrivée. p : passes d'affinage au repos. À partir de LEGER : la version légère
  const NIVEAUX = [{ n: 2, d: 1, e: 5, p: 24 }, { n: 1, d: 1, e: 5, p: 24 }, { n: 1, d: 0.75, e: 5, p: 16 }, { n: 0, d: 0.75, e: 4, p: 8 }, { n: 0, d: 0.5, e: 4, p: 6 }], LEGER = 3, ATTENTE = 1.2;   // ATTENTE : l'histoire de l'arrivée attend la photo du sol au plus ce temps (s)
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let boite, F, T, C, xf, xc, images, M = null, repli = false, dire = () => {}, mesure = null, VOISINES = {};
  let mode = '', t = 0, fin = MISE.DUREE[''], joue = false, souris = null, L = 0, H = 0, marge = 20;
  let trame = 0, dernier = 0, passe = 0, niveau = 1, rythme = [], vues = 0, attend = 0, sol = 0;   // sol : présence de la photo du sol (0 à 1)
  const D = {}, V = {}; for (const k of CLES) D[k] = V[k] = 0;   // écart entre ce qui se voit et l'histoire en cours, et sa vitesse

  const but = (tt = t) => MISE.etat(mode, tt);
  function visible() { const e = but(); for (const k of CLES) { const b = BORNES[k]; e[k] += D[k]; if (b) e[k] = Math.max(b[0], Math.min(b[1], e[k])); } return e; }
  // Changer d'histoire ou d'étape : on repart de ce qui se voit, avec sa vitesse. Aucun saut, même au milieu d'une transition
  function passer(m, t0, t1) {
    const a = visible(), b0 = but(), b1 = joue ? but(t + H1) : b0, v = {}; for (const k of CLES) v[k] = V[k] + (b1[k] - b0[k]) / H1;
    mode = m; t = t0; fin = t1; joue = true; souris = null; vues = 0;
    if (calme()) { t = fin; for (const k of CLES) D[k] = V[k] = 0; CHAMP.poser(but().ville); CALQUE.oublier(); }
    else { const c0 = but(), c1 = but(t + H1); for (const k of CLES) { D[k] = a[k] - c0[k]; V[k] = v[k] - (c1[k] - c0[k]) / H1; } }
    if (M && VOISINES[mode]) CALQUE.chargerVoisines(mode, VOISINES[mode], () => { passe = 0; demander(); });
    passe = 0; annoncer(); demander();
  }
  function amortir(dt) {   // retour au calme sans rebond : solution exacte, la même quel que soit le rythme des images
    let reste = false;
    for (const k of CLES) { const d = D[k], v = V[k]; if (!d && !v) continue; const o = VIFS[k] || VIF, x = Math.exp(-o * dt), j = v + o * d, s = SEUIL[k] || 5e-4; D[k] = (d + j * dt) * x; V[k] = (v - o * j * dt) * x; if (Math.abs(D[k]) < s && Math.abs(V[k]) < s * 5) D[k] = V[k] = 0; else reste = true; }
    return reste;
  }
  // Étape en cours et part déjà jouée
  function etape() { const E = MISE.ETAPES[mode] || []; let i = -1; E.forEach(([, d], n) => { if (t >= d - 1e-6) i = n; }); if (i > 0 && t >= fin - 1e-6 && Math.abs(fin - E[i][1]) < 1e-6) i--; const a = i < 0 ? 0 : E[i][1], b = i < 0 ? 1 : E[i + 1] ? E[i + 1][1] : MISE.DUREE[mode]; return { mode, etape: i, part: Math.max(0, Math.min(1, (t - a) / (b - a))), joue }; }
  const annoncer = () => { const e = etape(); dire(e); if (repli) montrer(e); };

  // ---------- images ----------
  const demander = () => { if (!trame && (M || repli)) trame = requestAnimationFrame(tic); };
  const taille = (c, l, h) => { l = Math.max(1, Math.round(l)); h = Math.max(1, Math.round(h)); if (c.width !== l || c.height !== h) { c.width = l; c.height = h; } };
  function peindre(mouvement, dessin = true) {
    const dense = Math.min(devicePixelRatio || 1, 2), R = MISE.cadres(0, L, H, marge).carte, pixels = R[2] * R[3], plafond = Math.sqrt(3.2e6 / pixels), echM = Math.min(dense, plafond) * NIVEAUX[niveau].d;
    taille(T, L * dense, H * dense); if (dessin) { taille(F, L * dense, H * dense); taille(C, L * dense, H * dense); }   // la toile garde sa taille : seule l'image en mouvement peut être moins dense
    return MISE.image(visible(), { L, H, ech: dense, echM, marge, anime: true, sol, etages: posee() && !(attend > 0 && !sol) ? NIVEAUX[niveau].e : 0 }, M, dessin ? xf : null, dessin ? xc : null, mouvement ? 0 : Math.min(PASSES, NIVEAUX[niveau].p));
  }
  // La vue d'arrivée est immobile : ses images peuvent être préparées et gardées (scene.js, la pile)
  const posee = () => !mode && CLES.every(k => k === 'ville' || !D[k]);
  function tic(maintenant) {
    trame = 0; const brut = dernier ? maintenant - dernier : 1000 / 60, dt = Math.min(0.05, brut / 1000); dernier = maintenant; let bouge = false;
    if (attend > 0) { attend = sol && M && M.pret || calme() ? 0 : attend - brut / 1000; bouge = true; }   // l'arrivée : la ville se lève quand ses images sont prêtes
    else if (joue) { t = Math.min(fin, t + dt); joue = t < fin; bouge = true; annoncer(); }
    if (amortir(dt)) bouge = true;
    if (M) { CHAMP.viser(visible().ville, souris); if (CHAMP.avancer(dt)) bouge = true; if (CALQUE.horloge(dt)) bouge = true; }
    if (M && M.sol && sol < 1) { sol = posee() || calme() ? 1 : Math.min(1, sol + dt / 0.9); bouge = true; }
    if (repli) { if (bouge) demander(); else dernier = 0; return; }
    if (bouge) { passe = 0; peindre(true); surveiller(brut); demander(); return; }
    const r = peindre(false, passe === 0); passe++; if (r.fini) dernier = 0; else demander();   // au repos : l'image s'affine, puis plus rien ne tourne
  }
  // Qualité : elle baisse si le poste ne suit pas, jamais l'inverse, et seulement pendant un mouvement, où cela ne se voit pas. Trop lent au dernier niveau : les images
  function surveiller(ms) {
    if (mesure) mesure({ ms, mode, niveau, legere: niveau >= LEGER, carte: M.carte }); if (++vues < 4 || document.hidden || M.force) return; rythme.push(Math.min(ms, 1000));
    const n = rythme.length, moyenne = rythme.reduce((a, b) => a + b) / n, lent = n >= 3 && moyenne > 160; if (n < 14 && !lent) return; rythme = []; if (moyenne < 27) return;
    if (niveau < NIVEAUX.length - 1) { niveau = lent ? Math.min(NIVEAUX.length - 1, Math.max(LEGER, niveau + 1)) : niveau + 1; M.qualite(NIVEAUX[niveau].n); vues = 0; } else if (moyenne > 70) basculer(true);
  }

  // ---------- images de repli ----------
  const NOM = { cartes: 'cartes_', axonometries: 'axonometries_' }; let devant = null, vue = '', passage = false;
  function montrer({ mode: m, etape: i }) {
    const n = m === '' ? 'arrivee' : NOM[m] ? NOM[m] + (i + 1) : 'maquettes', diapo = NOM[m] && i === MISE.ETAPES[m].length - 1; if (n === vue) return; vue = n;
    const im = new Image(); im.alt = ''; im.className = diapo ? 'diapo' : n === 'arrivee' || n === 'maquettes' ? n : ''; im.src = imageScene(n === 'maquettes' && L < 700 && L < 1.9 * H ? 'maquettes_petit' : n);   // petit écran : des textes plus grands
    const poser = () => { if (vue !== n) return; const a = devant; images.append(im); im.getBoundingClientRect(); im.classList.add('la'); devant = im; if (a) { a.classList.remove('la'); setTimeout(() => a.remove(), 700); } if (passage) { passage = false; boite.classList.add('vers-images'); setTimeout(() => { boite.classList.remove('vers-images', 'prete'); boite.classList.add('sans3d'); }, 700); } }; im.decode ? im.decode().then(poser, () => {}) : (im.onload = poser);   // image absente : la précédente reste
  }
  // La dernière image de la scène reste derrière jusqu'à ce que la première image fixe soit là : un fondu, pas un saut
  function basculer(garder) { passage = !!M && boite.classList.contains('prete'); M = null; repli = true; passage ? images.replaceChildren() : boite.classList.add('sans3d'); try { if (garder) sessionStorage.setItem('adu_portail_images', '1'); } catch (e) {} vue = ''; annoncer(); demander(); }

  // ---------- à l'arrivée, la souris posée sur le sol dit où la ville se lève (champ.js). Elle ne déplace rien elle-même ----------
  function pointer(X, Y) {
    if (mode || repli || !M || calme()) return; souris = null;
    if (X !== undefined) { const e = visible(), R = MISE.cadres(e.k, L, H, marge, e.bas).carte, c = SCENE.camera({ x: e.x, y: e.y, az: e.az, el: e.el, W: Math.exp(e.l) }, R[2] / R[3]), a = ((X - R[0]) / R[2] - 0.5) * c.W, b = (0.5 - (Y - R[1]) / R[3]) * c.H / c.s; souris = [e.x + c.u[0] * a + c.w[0] * b, e.y + c.u[1] * a + c.w[1] * b]; }
    demander();
  }

  // La photo du sol et les arbres : demandés quand la page est déjà là, décodés hors du fil principal
  async function chargerSol() {
    try {
      if (!window.SOL) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'js/sol.js'; s.onload = ok; s.onerror = ko; document.head.append(s); });
      const images = await Promise.all(window.SOL.images.map(async u => { const i = new Image(); i.src = u; await i.decode(); return createImageBitmap(i); })); if (!M) return;
      M.recevoirSol(window.SOL, images); images.forEach(i => i.close()); window.SOL = null; passe = 0; demander();
    } catch (e) { console.warn('Photo du sol indisponible', e); attend = 0; demander(); }   // sans elle : la ville sur un sol uni
  }

  // o : { boite, dire, mesure, force, voisines }
  async function installer(o) {
    ({ boite, dire = dire, mesure = null, voisines: VOISINES = {} } = o); [F, T, C] = ['.fond', '.volumes', '.noms'].map(s => boite.querySelector(s)); images = boite.querySelector('.images'); xf = F.getContext('2d'); xc = C.getContext('2d');
    const mesurer = () => { L = boite.clientWidth; H = boite.clientHeight; marge = Math.max(12, Math.min(40, H * 0.046)); passe = 0; if (L && H) demander(); }; new ResizeObserver(mesurer).observe(boite); mesurer();
    let garde = false; try { garde = !!sessionStorage.getItem('adu_portail_images'); } catch (e) {}
    if (o.force === false || (garde && !o.force)) return basculer();
    try { await CALQUE.chargerLogo(); M = SCENE.creer(T, { force: !!o.force, qualite: 1 }); } catch (e) { console.warn('Scène indisponible', e); M = null; }
    if (!M) return basculer(); M.force = !!o.force; if (/nvidia|geforce|quadro|rtx|radeon|amd|apple|arc/i.test(M.carte)) { niveau = 0; M.qualite(2); }
    T.addEventListener('webglcontextlost', e => { e.preventDefault(); if (M) basculer(); });
    peindre(true); boite.classList.add('prete'); passer(mode, t, fin); attend = mode ? 0 : ATTENTE; requestAnimationFrame(() => setTimeout(chargerSol, 0));
  }
  // Choisir un outil ('' : l'arrivée, où la ville reste debout). Déjà choisi : rien ne recommence
  const choisir = m => { if (m !== mode) { attend = 0; passer(m, m ? 0 : MISE.DUREE[m], MISE.DUREE[m]); } };
  const rejouer = i => { const E = MISE.ETAPES[mode]; if (E && E[i]) passer(mode, E[i][1], E[i + 1] ? E[i + 1][1] : MISE.DUREE[mode]); };
  // Pour les tests et les captures : un instant précis d'une histoire, sans mouvement. « vu » : l'état affiché en ce moment
  const figer = (m, tt, passes = 24) => { PASSES = passes; mode = m; attend = 0; t = fin = Math.min(tt, MISE.DUREE[m]); joue = false; souris = null; for (const k of CLES) D[k] = V[k] = 0; CHAMP.poser(but().ville); CALQUE.oublier(); if (M && VOISINES[m]) CALQUE.chargerVoisines(m, VOISINES[m], () => { passe = 0; demander(); }); passe = 0; annoncer(); demander(); };
  return { installer, choisir, rejouer, pointer, figer, etape, get vu() { return visible(); }, get mode() { return mode; }, get repli() { return repli; }, get repos() { return !trame; }, get niveau() { return niveau; }, get dessins() { return M ? M.dessins : 0; }, get sol() { return !!M && M.sol; } };
})();
