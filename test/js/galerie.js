/* Galerie des productions, B5. Aucune dépendance.
   GALERIE ADU — MISE À JOUR : ne rien changer ici. Tout le contenu se modifie dans galerie/catalogue.js. */
const Galerie = (() => {
  const $ = (id) => document.getElementById(id);
  const D = window.GALERIE;
  const ZOOM_CLIC = 2.4,
    REPOS = 2200;
  const COURBE = 'cubic-bezier(.2,.75,.15,1)';
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const densite = () => window.devicePixelRatio || 1;
  const etat = { outil: 0, rang: D.outils.map(() => 0), phase: 0, nature: 'image', z: { k: 1, x: 0, y: 0 }, zmax: 1 };
  let boite,
    scene,
    toile,
    cadre,
    vue = null,
    montree = null,
    minuterie,
    prise = null,
    demande = 0;

  const productions = () => D.outils[etat.outil].productions;
  const courante = () => productions()[etat.rang[etat.outil]];
  const estSerie = (p) => Array.isArray(p.phases);
  const fichiers = (p, nature) => (nature === 'diapositive' ? [p.diapositive] : estSerie(p) ? p.phases.map((f) => f.image) : [p.image]);
  /* espaces insécables : « îlot A », « 1 000 m » */
  const fin = (t = '') => t.replace(/([Îî]lot) (?=[A-Z]\b)/g, '$1\u00a0').replace(/(\d) (?=\d{3}\b|m\b|km\b)/g, '$1\u00a0');
  const nomPhase = (f) => (f.titre ? `${f.nom} — ${f.titre}` : f.nom);

  /* ---- Chargement : les dimensions sont lues dans les fichiers ---- */
  const memoire = new Map();
  function charger(src) {
    if (!memoire.has(src))
      memoire.set(
        src,
        new Promise((ok, ko) => {
          const i = new Image();
          i.onload = () =>
            i
              .decode()
              .catch(() => {})
              .then(() => ok({ src, l: i.naturalWidth, h: i.naturalHeight, garde: i }));
          i.onerror = () => {
            memoire.delete(src);
            ko(new Error('Image introuvable : ' + src));
          };
          i.src = src;
        }),
      );
    return memoire.get(src);
  }

  /* ---- Dimensions : jamais plus d'un pixel d'écran par pixel d'image ---- */
  const passepartout = () => Math.round(Math.max(6, scene.clientHeight * 0.014));
  const reserve = () => {
    const b = $('g-prec');
    return b.hidden ? 0 : b.offsetWidth + 2 * b.offsetLeft;
  };
  /* Série : la colonne de droite garde la même hauteur pour toutes les phases, sinon la légende sauterait. */
  function hauteurFiche() {
    const p = courante();
    if (!estSerie(p)) return 0;
    const garde = etat.phase;
    let max = 0;
    p.phases.forEach((_, k) => {
      etat.phase = k;
      ecrirePhase();
      max = Math.max(max, document.querySelector('.g-propos').offsetHeight);
    });
    etat.phase = garde;
    ecrirePhase();
    return max + $('g-legende').offsetHeight + $('g-details').querySelector('summary').offsetHeight + 40;
  }
  function echelle(m, W, H) {
    const b = 2 * (passepartout() + 10),
      r = 2 * reserve();
    return Math.min((W - Math.max(r, b)) / m.l, (H - b) / m.h, 1 / densite());
  }
  function placer(e) {
    const m = e.m,
      d = densite(),
      b = passepartout();
    cadre.style.setProperty('--l-max', Math.ceil(m.l / d + 2 * Math.max(reserve(), b + 10)) + 'px');
    cadre.style.setProperty('--h-max', Math.max(Math.ceil(m.h / d + 2 * (b + 10)), hauteurFiche()) + 'px');
    const r = scene.getBoundingClientRect(),
      k = Math.max(0.05, echelle(m, r.width, r.height)),
      net = (v) => Math.round(v * d) / d;
    const l = net(m.l * k),
      h = net(m.h * k),
      ry = (l * m.h) / m.l / h; // ry corrige l'arrondi de la hauteur une fois zoomé
    e.t = { l, h, k, ry, x: net(r.left + (r.width - l) / 2), y: net(r.top + (r.height - h) / 2) };
    /* calage sur la grille de pixels de l'écran : à taille native, l'image est restituée sans rééchantillonnage */
    e.style.cssText = `width:${l}px;height:${h}px;left:${e.t.x - r.left}px;top:${e.t.y - r.top}px;--marge:${b}px`;
    etat.zmax = Math.max(1, m.l / d / l);
    const barre = 76,
      gain = echelle(m, screen.width, screen.height - barre) / k;
    $('g-zoom').hidden = etat.zmax < 1.08;
    $('g-plein').hidden = !cadre.classList.contains('plein') && gain < 1.08;
    cadre.classList.toggle('fixe', etat.zmax < 1.08);
  }

  function plan(p, k) {
    const im = new Image();
    im.decoding = 'sync';
    im.draggable = false;
    im.src = p.phases[k].image;
    im.alt = `${nomPhase(p.phases[k])}, axonométrie`;
    return im;
  }
  function fabriquer(p, nature, medias) {
    const e = document.createElement('div'),
      serie = nature === 'image' && estSerie(p);
    e.className = 'g-vue';
    e.m = medias[0];
    e.nature = nature;
    let im;
    if (serie) im = plan(p, etat.phase);
    else {
      im = new Image();
      im.draggable = false;
      im.src = medias[0].src;
      im.alt = (nature === 'diapositive' ? 'Diapositive : ' : '') + p.titre;
    }
    e.append(im);
    return e;
  }

  /* Deux passages entre productions : volet latéral, ou l'illustration qui rejoint sa place dans la diapositive. */
  async function montrer(sens = 0, passage = 'volet') {
    const p = courante(),
      nature = p.diapositive ? etat.nature : 'image',
      jeton = ++demande;
    habiller(p, nature);
    const attente = setTimeout(() => {
      $('g-etat').textContent = 'Chargement…';
    }, 250);
    let medias;
    try {
      medias = await Promise.all(fichiers(p, nature).map(charger));
    } catch (err) {
      clearTimeout(attente);
      if (jeton === demande) {
        if (vue) vue.remove();
        vue = null;
        $('g-etat').textContent = "Cette image n'a pas pu être chargée.";
      }
      console.warn(err);
      return;
    }
    clearTimeout(attente);
    if (jeton !== demande) return;
    $('g-etat').textContent = '';
    const avant = vue,
      n = fabriquer(p, nature, medias);
    for (const x of [...toile.children]) if (x !== avant) x.remove();
    if (avant) {
      zoomer(1, 0, 0, true);
      avant.getAnimations().forEach((a) => a.finish());
    }
    toile.append(n);
    vue = n;
    placer(n);
    zoomer(1, 0, 0, true);
    if (avant) {
      const o = { duration: calme() ? 1 : 620, easing: COURBE, fill: 'backwards' };
      let sortie;
      if (passage === 'nature') {
        const dia = nature === 'diapositive' ? n : avant,
          ill = nature === 'diapositive' ? avant : n,
          c = p.cadre || [0.12, 0.14, 0.76, 0.66];
        const k = ill.t.l / (c[2] * dia.t.l),
          dx = -(c[0] + c[2] / 2 - 0.5) * dia.t.l * k,
          dy = -(c[1] + c[3] / 2 - 0.5) * dia.t.h * k;
        const grand = `translate(${dx}px,${dy}px) scale(${k})`,
          petit = `translate(${-dx / k}px,${-dy / k}px) scale(${1 / k})`;
        if (dia === n) {
          n.animate(
            [
              { transform: grand, opacity: 0 },
              { opacity: 1, offset: 0.35 },
              { transform: 'none', opacity: 1 },
            ],
            o,
          );
          sortie = avant.animate(
            [
              { transform: 'none', opacity: 1 },
              { opacity: 0, offset: 0.6 },
              { transform: petit, opacity: 0 },
            ],
            { ...o, fill: 'both' },
          );
        } else {
          n.animate(
            [
              { transform: petit, opacity: 0 },
              { opacity: 1, offset: 0.5 },
              { transform: 'none', opacity: 1 },
            ],
            o,
          );
          sortie = avant.animate(
            [
              { transform: 'none', opacity: 1 },
              { opacity: 0, offset: 0.7 },
              { transform: grand, opacity: 0 },
            ],
            { ...o, fill: 'both' },
          );
        }
      } else {
        const d = sens < 0 ? -1 : 1,
          b = -passepartout() - 60;
        n.animate(
          [
            {
              clipPath: d > 0 ? `inset(${b}px ${b}px ${b}px 100%)` : `inset(${b}px 100% ${b}px ${b}px)`,
              transform: `translateX(${d * 48}px)`,
            },
            { clipPath: `inset(${b}px)`, transform: 'none' },
          ],
          o,
        );
        sortie = avant.animate(
          [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: `translateX(${-d * 72}px)` },
          ],
          { ...o, fill: 'both' },
        );
      }
      sortie.finished.then(
        () => avant.remove(),
        () => avant.remove(),
      );
    }
    const L = productions();
    if (L.length > 1)
      [-1, 1].forEach((d) =>
        fichiers(L[(etat.rang[etat.outil] + d + L.length) % L.length], 'image').forEach((s) => charger(s).catch(() => {})),
      );
  }

  /* ---- Textes, légende et commandes autour de l'image ---- */
  function habiller(p, nature) {
    const L = productions(),
      i = etat.rang[etat.outil],
      serie = estSerie(p);
    cadre.classList.toggle('serie', serie);
    cadre.classList.toggle('seule', L.length < 2);
    $('g-prec').hidden = $('g-suiv').hidden = serie || L.length < 2;
    $('g-bande').hidden = L.length < 2;
    $('g-frise').hidden = !serie;
    $('g-vue').hidden = !p.diapositive;
    $('g-vue').dataset.vue = nature;
    $('g-vue')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.vue === nature));
    $('g-legende').hidden = !p.legende;
    if (p.legende)
      $('g-legende-liste').innerHTML = p.legende
        .map((x) => `<li data-des="${x.des || 0}"><i style="--c:${x.couleur}"></i><span>${x.nom}</span></li>`)
        .join('');
    $('g-sources').innerHTML = `<p>${p.credits}</p>${(p.notes || []).map((n) => `<p>${n}</p>`).join('')}`;
    if (p !== montree) {
      montree = p;
      $('g-details').open = !p.legende;
    } // sans légende à afficher, les crédits sont visibles d'emblée
    $('g-video').hidden = !p.video;
    if (p.video) {
      $('g-video').href = p.video;
      $('g-video').download = (D.operation + ', phasage.mp4').replace(/[/\\:]/g, ' ');
    }
    $('g-bande')
      .querySelectorAll('.vignette')
      .forEach((v, k) => v.setAttribute('aria-current', k === i));
    if (serie) {
      $('g-etapes').innerHTML = p.phases
        .map(
          (f, k) =>
            `<li><button type="button" data-phase="${k}" aria-label="${nomPhase(f)}"><i></i><span>${f.nom}</span><b>${fin(f.titre)}</b></button></li>`,
        )
        .join('');
      cadre.style.setProperty('--n', p.phases.length);
      direPhase();
    } else {
      $('g-rang').textContent = L.length > 1 ? `${i + 1} sur ${L.length}` : '';
      $('galerie-titre').textContent = fin(p.titre);
      $('g-texte').textContent = fin(p.texte);
      $('g-texte').hidden = false;
      $('g-bilan').innerHTML = '';
      $('g-legende-plein').textContent = p.titre;
      $('g-annonce').textContent = `${p.titre}${L.length > 1 ? `, ${i + 1} sur ${L.length}` : ''}`;
    }
  }
  function ecrirePhase() {
    const f = courante().phases[etat.phase];
    $('g-rang').textContent = f.titre ? f.nom : 'Avant travaux';
    $('galerie-titre').textContent = fin(f.titre || f.nom);
    $('g-texte').textContent = f.texte || '';
    $('g-texte').hidden = !f.texte;
    $('g-bilan').innerHTML = [
      ['Démoli', f.demoli, 'moins'],
      ['Construit', f.construit, 'plus'],
    ]
      .filter((x) => x[1])
      .map(([a, b, c]) => `<div class="${c}"><dt>${a}</dt><dd>${fin(b)}.</dd></div>`)
      .join('');
  }
  function direPhase() {
    const p = courante(),
      derniere = p.phases.length - 1;
    ecrirePhase();
    $('g-legende-plein').textContent = '';
    $('g-annonce').textContent = nomPhase(p.phases[etat.phase]);
    $('g-legende-liste')
      .querySelectorAll('li')
      .forEach((l) => {
        const la = +l.dataset.des <= etat.phase;
        l.classList.toggle('present', la);
        l.querySelector('span').setAttribute('aria-label', l.textContent + (la ? '' : ', phase ultérieure'));
      });
    $('g-etapes')
      .querySelectorAll('button')
      .forEach((b, k) => {
        b.classList.toggle('passee', k <= etat.phase);
        if (k === etat.phase) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
    $('g-avant').disabled = $('g-debut').disabled = etat.phase === 0 && !lecture.t;
    $('g-apres').disabled = etat.phase === derniere;
    remplir();
  }

  /* ---- Phasage ----
     Les images exportées sont empilées et jamais déplacées : le cadrage ne peut pas bouger.
     Chaque phase demandée se pose au-dessus des précédentes, qui restent intactes jusqu'à la fin du fondu :
     une interruption, même vers la phase que l'on quitte, ne laisse jamais voir le fond.
     Le passage est un fondu linéaire, identique à celui de la vidéo de l'outil. */
  const lecture = { actif: false, t: 0, dernier: 0, trame: 0 };
  function allerPhase(k) {
    const p = courante(),
      n = Math.max(0, Math.min(p.phases.length - 1, k));
    if (n === etat.phase) return;
    etat.phase = n;
    direPhase();
    if (!vue || vue.nature !== 'image') return;
    const p0 = [...vue.children],
      im = plan(p, n);
    vue.append(im);
    p0.forEach((x) => x.setAttribute('aria-hidden', 'true'));
    const a = im.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calme() ? 1 : (p.fondu ?? 1) * 1000, easing: 'linear' });
    a.finished.then(
      () => p0.forEach((x) => x.remove()),
      () => {},
    );
  }
  function remplir() {
    const p = courante(),
      n = p.phases.length - 1;
    $('g-piste').style.setProperty('--p', n ? Math.min(1, (etat.phase + Math.min(1, lecture.t / (p.pause || 3))) / n) : 1);
  }
  function battre(t) {
    lecture.trame = 0;
    if (!lecture.actif) return;
    const p = courante(),
      pause = p.pause || 3,
      fondu = p.fondu ?? 1;
    lecture.t += Math.min(0.25, (t - (lecture.dernier || t)) / 1000);
    lecture.dernier = t;
    if (lecture.t >= pause) {
      lecture.t = -fondu;
      allerPhase(etat.phase + 1);
      if (etat.phase === p.phases.length - 1) {
        lecture.t = 0;
        return arreter();
      }
    }
    remplir();
    $('g-debut').disabled = false;
    lecture.trame = requestAnimationFrame(battre);
  }
  function direLecture() {
    const fin = etat.phase === courante().phases?.length - 1,
      b = $('g-lire');
    b.classList.toggle('en-lecture', lecture.actif);
    b.querySelector('span').textContent = lecture.actif ? 'Pause' : fin ? 'Relire' : 'Lire';
    b.setAttribute('aria-label', lecture.actif ? 'Mettre en pause' : fin ? 'Relire le phasage depuis le début' : 'Lire le phasage');
  }
  function lire() {
    if (etat.phase === courante().phases.length - 1) {
      lecture.t = 0;
      allerPhase(0);
    }
    lecture.actif = true;
    lecture.dernier = 0;
    direLecture();
    if (!lecture.trame) lecture.trame = requestAnimationFrame(battre);
  }
  function arreter() {
    lecture.actif = false;
    cancelAnimationFrame(lecture.trame);
    lecture.trame = 0;
    if (lecture.t < 0) lecture.t = 0;
    if (estSerie(courante())) {
      direLecture();
      remplir();
    }
  }
  /* une action manuelle met la lecture en pause */
  function choisirPhase(k) {
    lecture.t = 0;
    arreter();
    allerPhase(k);
    direPhase();
    direLecture();
  }

  function bande() {
    $('g-bande').innerHTML = productions()
      .map(
        (p, i) =>
          `<button type="button" class="vignette" data-rang="${i}" aria-label="${p.titre}"><span><img src="${p.vignette || fichiers(p, 'image').at(-1)}" alt=""></span><b>${p.titre}</b></button>`,
      )
      .join('');
    $('g-onglets')
      .querySelectorAll('button')
      .forEach((b, i) => b.setAttribute('aria-pressed', i === etat.outil));
  }

  /* ---- Zoom : molette centrée sur le pointeur, glisser, clic, clavier. Il s'arrête à la taille native de l'image. ---- */
  function zoomer(k, x, y, sec) {
    const z = etat.z;
    z.k = Math.max(1, Math.min(etat.zmax, k));
    if (z.k < 1.02) z.k = 1;
    if (vue) {
      const mx = Math.max(0, (vue.t.l * z.k - scene.clientWidth) / 2 + 24),
        my = Math.max(0, (vue.t.h * z.k - scene.clientHeight) / 2 + 24);
      z.x = z.k === 1 ? 0 : Math.max(-mx, Math.min(mx, x));
      z.y = z.k === 1 ? 0 : Math.max(-my, Math.min(my, y));
      if (z.k > 1) {
        const d = densite(),
          cale = (p, t, f) => {
            const bord = p + t / 2 - (t * f) / 2;
            return Math.round(bord * d) / d - bord;
          };
        z.x += cale(vue.t.x + z.x, vue.t.l, z.k);
        z.y += cale(vue.t.y + z.y, vue.t.h, z.k * vue.t.ry);
      } // bord calé sur un pixel d'écran : image nette
      vue.style.transition = sec || calme() ? 'none' : `transform 380ms ${COURBE}`;
      vue.style.transform = z.k === 1 ? '' : `translate(${z.x}px,${z.y}px) scale(${z.k},${z.k * vue.t.ry})`;
    }
    scene.classList.toggle('zoomee', z.k > 1);
    $('g-ajuste').textContent = z.k === 1 || !vue ? 'Ajusté' : Math.round(z.k * vue.t.k * densite() * 100) + ' %';
    $('g-moins').disabled = z.k === 1;
    $('g-plus').disabled = z.k >= etat.zmax - 0.001;
  }
  function zoomerVers(k, cx, cy, sec) {
    const z = etat.z,
      r = scene.getBoundingClientRect(),
      px = cx - r.left - r.width / 2,
      py = cy - r.top - r.height / 2,
      n = Math.max(1, Math.min(etat.zmax, k)),
      f = n / z.k;
    zoomer(n, px - (px - z.x) * f, py - (py - z.y) * f, sec);
  }
  const zoomerCentre = (f) => {
    const r = scene.getBoundingClientRect();
    zoomerVers(etat.z.k * f < 1.08 ? 1 : etat.z.k * f, r.left + r.width / 2, r.top + r.height / 2);
  };

  /* ---- Navigation ---- */
  function aller(i) {
    const L = productions(),
      de = etat.rang[etat.outil],
      n = (i + L.length) % L.length;
    if (n === de) return;
    arreter();
    etat.rang[etat.outil] = n;
    etat.phase = 0;
    lecture.t = 0;
    montrer(i > de ? 1 : -1);
  }
  const tourner = (d) => (estSerie(courante()) ? choisirPhase(etat.phase + d) : aller(etat.rang[etat.outil] + d));
  const extreme = (fin) =>
    estSerie(courante()) ? choisirPhase(fin ? courante().phases.length - 1 : 0) : aller(fin ? productions().length - 1 : 0);
  function choisirOutil(i) {
    if (i === etat.outil) return;
    arreter();
    const d = i - etat.outil;
    etat.outil = i;
    etat.phase = 0;
    lecture.t = 0;
    etat.nature = 'image';
    bande();
    montrer(d);
    direLecture();
  }
  function choisirVue(v) {
    if (etat.nature === v || !courante().diapositive) return;
    arreter();
    etat.nature = v;
    montrer(0, 'nature');
  }

  function plein(oui) {
    if (oui === cadre.classList.contains('plein')) return;
    cadre.classList.toggle('plein', oui);
    $('g-plein').setAttribute('aria-label', oui ? 'Quitter le plein écran' : 'Plein écran');
    $('g-plein').setAttribute('aria-pressed', oui);
    if (oui) {
      cadre.requestFullscreen && cadre.requestFullscreen().catch(() => {});
      reveiller();
    } else {
      cadre.classList.remove('repos');
      clearTimeout(minuterie);
      document.fullscreenElement && document.exitFullscreen().catch(() => {});
    }
    recadrer();
  }
  function recadrer() {
    if (!vue || !boite.open) return;
    vue.getAnimations().forEach((a) => a.finish());
    placer(vue);
    zoomer(1, 0, 0, true);
  }
  function reveiller() {
    if (!cadre.classList.contains('plein')) return;
    cadre.classList.remove('repos');
    clearTimeout(minuterie);
    minuterie = setTimeout(() => cadre.classList.add('repos'), REPOS);
  }

  function installer() {
    boite = $('galerie');
    scene = $('g-scene');
    toile = $('g-toile');
    cadre = $('g-cadre');
    $('g-onglets').innerHTML = D.outils.map((o) => `<button type="button">${o.nom}</button>`).join('');
    $('g-operation').innerHTML = `<b>${D.statut}</b>${D.operation}`;
    $('g-onglets').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) choisirOutil([...b.parentElement.children].indexOf(b));
    });
    $('g-bande').addEventListener('click', (e) => {
      const b = e.target.closest('.vignette');
      if (b) aller(+b.dataset.rang);
    });
    $('g-vue').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) choisirVue(b.dataset.vue);
    });
    $('g-etapes').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) choisirPhase(+b.dataset.phase);
    });
    $('g-debut').onclick = () => choisirPhase(0);
    $('g-avant').onclick = () => tourner(-1);
    $('g-apres').onclick = () => tourner(1);
    $('g-lire').onclick = () => (lecture.actif ? arreter() : lire());
    $('g-prec').onclick = () => tourner(-1);
    $('g-suiv').onclick = () => tourner(1);
    $('g-plein').onclick = () => plein(!cadre.classList.contains('plein'));
    $('g-plus').onclick = () => zoomerCentre(1.5);
    $('g-moins').onclick = () => zoomerCentre(1 / 1.5);
    $('g-ajuste').onclick = () => zoomer(1, 0, 0);
    scene.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const k = etat.z.k * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016));
        zoomerVers(k < 1.02 ? 1 : k, e.clientX, e.clientY, true);
      },
      { passive: false },
    );
    scene.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button')) return;
      prise = { x: e.clientX, y: e.clientY, zx: etat.z.x, zy: etat.z.y, d: 0 };
      scene.setPointerCapture(e.pointerId);
    });
    cadre.addEventListener('pointermove', reveiller);
    scene.addEventListener('pointermove', (e) => {
      if (!prise) return;
      const dx = e.clientX - prise.x,
        dy = e.clientY - prise.y;
      prise.d = Math.max(prise.d, Math.hypot(dx, dy));
      if (etat.z.k > 1 && prise.d > 4) {
        scene.classList.add('saisie');
        zoomer(etat.z.k, prise.zx + dx, prise.zy + dy, true);
      }
    });
    scene.addEventListener('pointerup', (e) => {
      if (!prise) return;
      const clic = prise.d <= 4;
      prise = null;
      scene.classList.remove('saisie');
      if (clic) {
        if (etat.z.k > 1) zoomer(1, 0, 0);
        else zoomerVers(ZOOM_CLIC, e.clientX, e.clientY);
      }
    });
    scene.addEventListener('pointercancel', () => {
      prise = null;
      scene.classList.remove('saisie');
    });
    boite.addEventListener('keydown', (e) => {
      reveiller();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const pleinEcran = () => {
        if (!$('g-plein').hidden) plein(!cadre.classList.contains('plein'));
      };
      const f = {
        ArrowLeft: () => tourner(-1),
        ArrowRight: () => tourner(1),
        Home: () => extreme(false),
        End: () => extreme(true),
        '+': () => zoomerCentre(1.5),
        '=': () => zoomerCentre(1.5),
        '-': () => zoomerCentre(1 / 1.5),
        0: () => zoomer(1, 0, 0),
        f: pleinEcran,
        F: pleinEcran,
        ...(estSerie(courante()) && !e.target.closest('button,summary,a') ? { ' ': () => (lecture.actif ? arreter() : lire()) } : {}),
      }[e.key];
      if (f) {
        e.preventDefault();
        f();
      }
    });
    boite.addEventListener('cancel', (e) => {
      if (cadre.classList.contains('plein')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        plein(false);
      }
    });
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) plein(false);
    });
    $('g-details').addEventListener('toggle', () => {
      const c = document.querySelector('.g-fiche');
      if ($('g-details').open && estSerie(courante())) c.scrollTo({ top: c.scrollHeight, behavior: calme() ? 'auto' : 'smooth' });
    });
    new ResizeObserver(recadrer).observe(scene);
    window.addEventListener('resize', recadrer);
  }
  return {
    installer,
    preparer(id) {
      etat.outil = Math.max(
        0,
        D.outils.findIndex((o) => o.id === id),
      );
      etat.rang[etat.outil] = 0;
      etat.phase = 0;
      etat.nature = 'image';
      lecture.t = 0;
      bande();
      if (vue) vue.remove();
      vue = null;
      toile.textContent = '';
      $('g-etat').textContent = '';
    },
    afficher() {
      montrer();
      if (estSerie(courante())) direLecture();
    },
    quitter() {
      demande++;
      arreter();
      plein(false);
    },
  };
})();
