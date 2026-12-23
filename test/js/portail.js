/* Portail Outils ADU, B5. Interactions de la page d'accueil. Aucune dépendance. */
(() => {
  const $ = (id) => document.getElementById(id),
    C = window.CONTENU,
    P = new URLSearchParams(location.search);
  const ANIM = { volume: 0.74, bilan: 0.62, traces: 0.62, reponse: 4.6, inertie: 8.5, intention: 80 }; // vitesses en part de transition par seconde
  const portail = $('portail'),
    toile = $('maquette'),
    lignes = [...document.querySelectorAll('.outil[data-mode]')];
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ICONES = {
    auteur: 'M10 3.5a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4zM3.5 17c.6-3.3 3.2-5 6.5-5s5.9 1.7 6.5 5',
    base: 'M4 5.5C4 4 6.7 3 10 3s6 1 6 2.5S13.3 8 10 8 4 7 4 5.5zM4 5.5v9C4 16 6.7 17 10 17s6-1 6-2.5v-9M4 10c0 1.5 2.7 2.5 6 2.5s6-1 6-2.5',
    prise: 'M7 3v4M13 3v4M5 7h10v2.5a5 5 0 0 1-10 0zM10 14.5V17.5',
    code: 'M7 6l-4 4 4 4M13 6l4 4-4 4M11.2 4.5L8.8 15.5',
    serveur: 'M3.5 4h13v5h-13zM3.5 11h13v5h-13zM6.5 6.5v.01M6.5 13.5v.01',
    licence: 'M10 3v14M6 17h8M4 6h12M4 6l-2 5.5h4zM16 6l-2 5.5h4z',
    chevron: 'M5.5 7.5L10 12l4.5-4.5',
  };
  const icone = (n) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${ICONES[n]}"/></svg>`;

  /* ---- Versions ---- */
  document.querySelectorAll('.version').forEach((b) => {
    const o = C.outils.find((x) => x.id === b.dataset.outil);
    b.textContent = 'Version ' + o.version;
    b.setAttribute('aria-label', `Nouveautés ${/^[AEIOUÉ]/.test(o.nom) ? "d'" : 'de '}${o.nom}, version ${o.version}`);
  });

  /* ---- Mémoire du navigateur : rien ne part sur le réseau ---- */
  const lireMemoire = (cle) => {
    try {
      return JSON.parse(localStorage.getItem(cle) || 'null');
    } catch (e) {
      return null;
    }
  };
  const TRAVAUX = {
    cartes: () => (lireMemoire('cartes_adu_operations') || []).map((o) => ({ nom: o.op, date: o.date, lien: 'cartes/index.html#reprendre' })),
    axonometries: () => {
      const a = lireMemoire('axonometries_adu_brouillon');
      return a && (a.objets || []).length ? [{ nom: a.operation || a.adresse, date: a.date, lien: 'axonometries/index.html' }] : [];
    },
  };
  const travaux = Object.entries(TRAVAUX)
    .flatMap(([id, lire]) => {
      try {
        return lire().map((t) => ({ ...t, id }));
      } catch (e) {
        return [];
      }
    })
    .filter((t) => t.nom && !isNaN(new Date(t.date)))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  if (travaux[0]) {
    const t = travaux[0],
      jours = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t.date).setHours(0, 0, 0, 0)) / 864e5),
      quand = jours <= 0 ? "aujourd'hui" : jours === 1 ? 'hier' : 'le ' + new Date(t.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }),
      r = $('reprise');
    r.href = t.lien;
    r.querySelector('strong').textContent = t.nom;
    r.querySelector('small').textContent = `Reprendre le dernier travail, ${C.outils.find((x) => x.id === t.id).nom}, ${quand}`;
    r.title = t.nom;
    r.hidden = false;
  }

  /* Nouveautés non lues : versions sorties depuis la dernière lecture de l'outil dans ce navigateur.
     Première visite : tout est lu, sauf la version actuelle d'un outil déjà utilisé ici. */
  const LUES = 'adu_portail_nouveautes_lues',
    numero = (v) => v.split('.').map(Number),
    apres = (a, b) => {
      const x = numero(a),
        y = numero(b);
      for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
      return false;
    },
    toutes = (o) => o.journal.flatMap((j) => j.versions.map((v) => v.v)),
    lues = lireMemoire(LUES) || {};
  C.outils.forEach((o) => {
    if (!lues[o.id] && toutes(o).length) lues[o.id] = (travaux.some((t) => t.id === o.id) && toutes(o)[1]) || toutes(o)[0];
  });
  const nonLues = (o) => toutes(o).filter((v) => lues[o.id] && apres(v, lues[o.id]));
  const ecrireLues = () => {
    try {
      localStorage.setItem(LUES, JSON.stringify(lues));
    } catch (e) {}
  };
  function majCompteur() {
    const n = C.outils.reduce((t, o) => t + nonLues(o).length, 0),
      b = $('compteur');
    b.hidden = !n;
    b.textContent = n;
    b.parentElement.setAttribute('aria-label', n ? `Nouveautés, ${n} non ${n > 1 ? 'lues' : 'lue'}` : 'Nouveautés');
  }
  ecrireLues();
  majCompteur();

  /* ---- Choix de l'outil ---- */
  const ALT = [
    'Quartier imaginaire vu en plan : terrain, parcelles, transports et accès',
    'Le même quartier en volume : le projet apparaît en blanc, phase par phase',
  ];
  let mode = 0,
    attente,
    colonne = 0;
  function majRail() {
    const l = lignes[mode],
      i = $('curseur-rail'),
      r = i.parentElement,
      a = lignes[0],
      z = lignes[lignes.length - 1];
    r.style.top = a.offsetTop + 'px';
    r.style.height = z.offsetTop + z.offsetHeight - a.offsetTop + 'px';
    i.style.height = l.offsetHeight + 'px';
    i.style.transform = `translateY(${l.offsetTop - a.offsetTop}px)`;
    colonne = Math.max(...lignes.map((x) => x.getBoundingClientRect().right));
    portail.style.setProperty('--dx', (decalageX(portail.clientWidth) * 100).toFixed(2) + '%');
  }
  function choisir(k) {
    clearTimeout(attente);
    if (k === mode && lignes[k].classList.contains('actif')) return;
    mode = k;
    portail.dataset.mode = k;
    lignes.forEach((l, i) => l.classList.toggle('actif', i === k));
    toile.setAttribute('aria-label', ALT[k]);
    majRail();
    if (calme() || repli) poser();
    demander();
  }
  lignes.forEach((l, k) => {
    l.addEventListener('mouseenter', () => {
      clearTimeout(attente);
      attente = setTimeout(() => choisir(k), ANIM.intention);
    });
    l.addEventListener('mouseleave', () => clearTimeout(attente));
    l.addEventListener('focusin', () => choisir(k));
    l.addEventListener('click', () => choisir(k));
  });

  /* ---- Maquette : trois avancements à vitesse continue, interruptibles et réversibles ---- */
  const A = { x: 0, v: 0 },
    B = { x: 0, v: 0 },
    T = { x: 0, v: 0 };
  let souris = 0,
    parallaxe = 0,
    ville,
    rendu = null,
    repli = false,
    trame = 0,
    dernier = 0,
    qualite = 1,
    lentes = 0,
    tresLentes = 0,
    reperes = [];
  const poser = () => {
    A.x = mode ? 1 : 0;
    B.x = mode === 2 ? 1 : 0;
    T.x = mode ? 0 : 1;
    A.v = B.v = T.v = 0;
  };
  function avancer(o, but, vmax, dt) {
    const d = but - o.x;
    if (Math.abs(d) < 0.0006 && Math.abs(o.v) < 0.01) {
      const f = o.x !== but;
      o.x = but;
      o.v = 0;
      return f;
    }
    o.v += (borne(d * ANIM.reponse, -vmax, vmax) - o.v) * Math.min(1, dt * ANIM.inertie);
    o.x = borne(o.x + o.v * dt);
    return true;
  }
  const demander = () => {
    if (!trame && (rendu || repli))
      trame = requestAnimationFrame((t) => {
        trame = 0;
        pas(t);
      });
  };
  function pas(t) {
    const brut = t - (dernier || t - 16),
      dt = Math.min(0.05, brut / 1000) || 0.016;
    dernier = t;
    let encore = false;
    for (let i = 0; i < 3; i++) {
      const h = dt / 3,
        r1 = avancer(A, mode === 0 ? (B.x < 0.42 ? 0 : 1) : 1, ANIM.volume, h),
        r2 = avancer(B, mode === 2 ? (A.x > 0.62 ? 1 : 0) : 0, ANIM.bilan, h);
      if (A.x > 0.34) {
        T.x = 0;
        T.v = 0;
      }
      const r3 = avancer(T, mode === 0 && A.x < 0.3 ? 1 : T.x, ANIM.traces, h);
      encore = encore || r1 || r2 || r3;
    }
    if ((mode === 0 && B.x > 0) || (mode === 2 && B.x < 1)) encore = true;
    const d = souris - parallaxe;
    if (Math.abs(d) > 0.0015) {
      parallaxe += d * Math.min(1, dt * 4.5);
      encore = true;
    }
    if (encore && rendu) surveiller(brut);
    dessiner(encore);
    if (encore) demander();
    else dernier = 0;
  }
  /* Qualité adaptative : densité réduite pendant le mouvement, puis image nette à l'arrêt. Trop lent : images de repli. */
  function surveiller(ms) {
    if (ms > 400) return;
    mesures && mesures(ms);
    if (ms > 30) {
      if (++lentes > 8 && qualite > 0.5) {
        qualite = Math.max(0.5, qualite - 0.17);
        lentes = 0;
      }
    } else if (lentes) lentes--;
    if (qualite <= 0.5 && ms > 90 && !P.has('3d')) {
      if (++tresLentes > 12) basculer();
    } else tresLentes = 0;
  }
  function dessiner(mouvement) {
    const w = portail.clientWidth,
      h = portail.clientHeight;
    if (!w || !h) return;
    const e = { a: A.x, b: B.x, t: T.x, px: repli ? 0 : parallaxe };
    if (rendu)
      rendu.dessine(e, w, h, Math.min(MAQUETTE.densiteMax, devicePixelRatio || 1) * (mouvement ? qualite : 1), mouvement && qualite < 1);
    reperes.forEach((r) => {
      let o = r.o(e);
      const x = projeter(r.p, e, w, h);
      if (o > 0 && x[0] - r.n.offsetWidth / 2 < colonne + 6) o = 0;
      r.n.style.opacity = o.toFixed(3);
      if (o < 0.002) return;
      const s = (1 - o) * 10;
      r.n.style.transform = `translate(${x[0].toFixed(1)}px,${(x[1] + (r.cote === 'haut' ? s : r.cote === 'bas' ? -s : 0)).toFixed(1)}px) translate(${r.cote === 'droite' ? '0,-50%' : r.cote === 'bas' ? '-50%,0' : r.cote === 'centre' ? '-50%,-50%' : '-50%,-100%'})`;
    });
  }
  function poserReperes() {
    const b = ville.bats,
      piles = sommetsPiles(ville),
      y = YAW[1];
    const carte = (e) => lisse(0.5, 0.95, e.t) * (1 - lisse(0.03, 0.25, e.a)),
      phase = (k) => (e) => borne(phasesProjet(e.a)[k] * 6 - 5) * (1 - lisse(0, 0.2, e.b)),
      pile = (e) => lisse(0.86, 1, e.b);
    const acces = ville.brut(0, 1),
      tram = ville.arrets2[1],
      metro = ville.arrets1[1];
    reperes = [
      ['Terrain', [0, 4, 0], 'centre', 0, carte],
      ['Métro', [...metro, 0], 'bas', 20, carte],
      ['Tramway', [...tram, 0], 'droite', 22, carte],
      ['Accès', [acces[0] - 58, acces[1], 0], 'haut', 12, carte],
      ['Phase 1', [...b[2].c, b[2].h], 'haut', 34, phase(0)],
      ['Phase 2', [...b[4].c, b[4].h], 'haut', 34, phase(1)],
      ['Phase 3', [b[9].c[0] + Math.sin(y) * 14, b[9].c[1] + Math.cos(y) * 14, 0], 'bas', 40, phase(2)],
      ['Existant', [200, 19, 19], 'haut', 34, (e) => lisse(0.8, 1, e.a) * (1 - lisse(0, 0.2, e.b))],
      ...PROG.map((q, i) => [q.n, piles[i], 'haut', 22, pile]),
    ].map(([t, p, cote, l, o]) => {
      const n = document.createElement('div');
      n.className = 'repere ' + cote;
      n.innerHTML = `<b>${t}</b>` + (l ? `<i style="${cote === 'droite' ? 'width' : 'height'}:calc(${l} * var(--u))"></i>` : '');
      $('reperes').append(n);
      return { n, p, cote, o };
    });
  }
  function basculer() {
    rendu = null;
    repli = true;
    portail.classList.add('sans-webgl');
    $('repli').hidden = false;
    toile.style.display = 'none';
    poser();
    demander();
  }
  async function lancer() {
    ville = batirVille();
    poserReperes();
    if (calme()) poser();
    try {
      rendu = P.get('3d') === '0' ? null : await creerMaquette(toile, ville, P.has('3d'));
    } catch (e) {
      console.warn('Maquette indisponible', e);
      rendu = null;
    }
    if (!rendu) return basculer();
    toile.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      basculer();
    });
    portail.addEventListener('mousemove', (e) => {
      if (calme()) return;
      souris = e.clientX / innerWidth - 0.5;
      demander();
    });
    toile.classList.add('prete');
    demander();
  }
  /* Mesure facultative : ajouter ?mesure à l'adresse */
  let mesures = null;
  if (P.has('mesure')) {
    const n = document.createElement('output'),
      m = [];
    n.style.cssText =
      'position:fixed;z-index:9;right:12px;bottom:12px;padding:8px 12px;border-radius:6px;background:#000c;color:#fff;font:13px/1.5 monospace;white-space:pre';
    document.body.append(n);
    mesures = (ms) => {
      m.push(ms);
      if (m.length > 90) m.shift();
      const s = [...m].sort((a, b) => a - b),
        moy = m.reduce((a, b) => a + b) / m.length;
      n.textContent = `${(1000 / moy).toFixed(0)} images/s, 95 % sous ${s[Math.floor(s.length * 0.95)].toFixed(0)} ms\nqualité ${(qualite * 100).toFixed(0)} %, densité ${devicePixelRatio}\n${innerWidth} × ${innerHeight}\n${rendu ? rendu.carte : 'repli'}`;
    };
  }

  /* ---- Contenu des volets ---- */
  const depuis = {};
  function nouveautes(id) {
    const o = C.outils.find((x) => x.id === id) || C.outils[0],
      neuves = nonLues(o);
    if (neuves.length) {
      lues[o.id] = toutes(o)[0];
      ecrireLues();
      majCompteur();
    }
    $('nouveautes-sommaire').innerHTML = C.outils
      .map(
        (x) =>
          `<button type="button" data-id="${x.id}" aria-current="${x === o}"><span>${x.nom}<small>Version ${x.version}, ${x.date}</small></span>${x !== o && nonLues(x).length ? `<b class="compteur">${nonLues(x).length}<span class="masque"> non ${nonLues(x).length > 1 ? 'lues' : 'lue'}</span></b>` : ''}</button>`,
      )
      .join('');
    $('nouveautes-liste').innerHTML = o.journal
      .map(
        (j, a) =>
          `<section class="jour"><h3>${j.date}</h3><div>${j.versions.map((v, b) => `<article class="livraison${!a && !b ? ' actuelle' : ''}"><h4>${v.v}${!a && !b ? '<span>Version actuelle</span>' : ''}${neuves.includes(v.v) ? '<span class="neuve">Nouveau pour vous</span>' : ''}</h4><p>${v.resume}</p>${v.detail ? `<button type="button" class="deplie" aria-expanded="false" aria-controls="d-${o.id}-${v.v}">${icone('chevron')}En savoir plus</button><div class="plis" id="d-${o.id}-${v.v}"><div><p>${v.detail}</p></div></div>` : ''}</article>`).join('')}</div></section>`,
      )
      .join('');
    $('nouveautes-liste').scrollTop = 0;
  }
  $('nouveautes-sommaire').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) {
      nouveautes(b.dataset.id);
      $('nouveautes-sommaire').querySelector(`[data-id="${b.dataset.id}"]`).focus();
    }
  });
  $('nouveautes-liste').addEventListener('click', (e) => {
    const b = e.target.closest('.deplie');
    if (!b) return;
    const o = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', o);
    b.nextElementSibling.classList.toggle('ouvertes', o);
  });
  $('sources-sommaire').innerHTML = C.sources
    .map((c, i) => `<button type="button" data-id="${c.id}" aria-current="${!i}">${icone(c.id)}${c.titre}</button>`)
    .join('');
  $('sources-liste').innerHTML =
    C.sources
      .map(
        (c) =>
          `<section class="categorie" data-id="${c.id}"><header><span>${icone(c.id)}</span><div><h3>${c.titre}</h3>${c.note ? `<p>${c.note}</p>` : ''}</div></header>${c.lignes.map((l) => `<div class="source"><strong>${l.nom}</strong><span><span${l.donnees ? ' id="date-donnees"' : ''}>${l.role}</span>${l.plus ? `<small>${l.plus}</small>` : ''}</span></div>`).join('')}</section>`,
      )
      .join('') +
    `<p class="archives"><strong>Versions précédentes</strong>${C.archives.map((a) => `<a class="lien" href="${a.lien}"><span>${a.nom}</span></a>`).join('')}</p>`;
  (async () => {
    if (!/^https?:$/.test(location.protocol)) return;
    for (const u of ['donnees/index.json', '../donnees/index.json'])
      try {
        const r = await fetch(u, { cache: 'no-cache' });
        if (!r.ok) continue;
        const j = await r.json(), n = Object.keys(j.departements || {}).length;
        if (!n || isNaN(new Date(j.maj))) continue;
        $('date-donnees').textContent += ` : ${n} départements, préparées le ${new Date(j.maj).toLocaleDateString('fr-FR')}`;
        return;
      } catch (e) {}
  })();
  let vise = null,
    finVise;
  const marquer = (id) =>
    $('sources-sommaire')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-current', b.dataset.id === id));
  $('sources-sommaire').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = $('sources-liste'),
      s = d.querySelector(`[data-id="${b.dataset.id}"]`);
    vise = b.dataset.id;
    marquer(vise);
    d.scrollTo({ top: s.offsetTop, behavior: calme() ? 'auto' : 'smooth' });
    clearTimeout(finVise);
    finVise = setTimeout(() => {
      vise = null;
    }, 800);
  });
  $('sources-liste').addEventListener('scroll', (e) => {
    if (vise) return;
    const d = e.currentTarget,
      bas = d.scrollTop + d.clientHeight >= d.scrollHeight - 4;
    let id;
    d.querySelectorAll('.categorie').forEach((c) => {
      if (!id || bas || c.offsetTop <= d.scrollTop + 120) id = c.dataset.id;
    });
    marquer(id);
  });

  /* ---- Ouverture et fermeture : <dialog> natif, focus et Échap gérés par le navigateur ---- */
  const fins = new Map();
  function ouvrir(d) {
    clearTimeout(fins.get(d));
    if (!d.open) d.showModal();
    d.getBoundingClientRect();
    d.classList.add('ouvert');
  }
  function fermer(d) {
    if (!d.open) return;
    d.classList.remove('ouvert');
    if (d.id === 'galerie') Galerie.quitter();
    clearTimeout(fins.get(d));
    fins.set(
      d,
      setTimeout(() => d.close(), calme() ? 0 : d.id === 'galerie' ? 380 : 520),
    );
  }
  Galerie.installer();
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('cancel', (e) => {
      e.preventDefault();
      fermer(d);
    });
    d.addEventListener('close', () => {
      d.classList.remove('ouvert');
      if (d.id === 'galerie') Galerie.quitter();
    });
    d.querySelectorAll('[data-ferme]').forEach((b) => b.addEventListener('click', () => fermer(d)));
  });
  document.querySelectorAll('[data-ouvre]').forEach((b) =>
    b.addEventListener('click', () => {
      const d = $(b.dataset.ouvre);
      if (d.id === 'nouveautes') nouveautes(b.dataset.outil || C.outils[Math.min(mode, C.outils.length - 1)].id);
      ouvrir(d);
      if (d.id === 'sources') {
        $('sources-liste').scrollTop = 0;
        marquer(C.sources[0].id);
      }
    }),
  );
  document.querySelectorAll('[data-galerie]').forEach((b) =>
    b.addEventListener('click', () => {
      Galerie.preparer(b.dataset.galerie);
      ouvrir($('galerie'));
      Galerie.afficher();
    }),
  );

  new ResizeObserver(() => {
    majRail();
    demander();
  }).observe(portail);
  choisir(0);
  document.fonts && document.fonts.ready.then(majRail);
  requestAnimationFrame(() => setTimeout(lancer));
})();
