/* Portail Outils ADU : interactions de la page d'accueil. Aucune dépendance. La scène est jouée par theatre.js. */
(() => {
  const $ = (id) => document.getElementById(id),
    C = window.CONTENU,
    P = new URLSearchParams(location.search);
  const portail = $('portail'),
    cases = [...document.querySelectorAll('.outil[data-mode]')],
    INTENTION = 80, // ms de survol avant de jouer l'histoire d'un outil
    petit = matchMedia('(max-width:879px)'); // le même seuil que telephone.css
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
  const de = (nom) => (/^[AEIOUÉ]/.test(nom) ? "d'" : 'de ') + nom;

  /* ---- Versions ---- */
  document.querySelectorAll('.version').forEach((b) => {
    const o = C.outils.find((x) => x.id === b.dataset.outil);
    b.textContent = o.version;
    b.title = 'Nouveautés de la version ' + o.version;
    b.setAttribute('aria-label', `Version ${o.version}, nouveautés ${de(o.nom)}`);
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
  /* « Reprendre » : le dernier travail de chaque outil dans ce navigateur. Rien d'enregistré, rien d'affiché. */
  document.querySelectorAll('[data-reprise]').forEach((r) => {
    const t = travaux.find((x) => x.id === r.dataset.reprise);
    if (!t) return;
    const jours = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t.date).setHours(0, 0, 0, 0)) / 864e5),
      quand = jours <= 0 ? "aujourd'hui" : jours === 1 ? 'hier' : 'le ' + new Date(t.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    r.href = t.lien;
    r.querySelector('strong').textContent = t.nom;
    r.title = `${t.nom}, enregistré ${quand}`;
    r.setAttribute('aria-label', `Reprendre ${t.nom}, enregistré ${quand}`);
    r.hidden = false;
  });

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

  /* ---- La scène : ce qu'elle montre, ses étapes et ses sources ---- */
  const VUES = {
    '': {
      alt: 'Le quartier de la Croix de Chavaux, à Montreuil : une carte, et la ville en volume autour du terrain',
      sources: 'IGN, Île-de-France Mobilités, © contributeurs OpenStreetMap',
    },
    cartes: {
      alt: "Une carte se construit : le terrain, les transports, les équipements, les abords, puis la diapositive finie",
      sources: "IGN, Île-de-France Mobilités, Caisse des Dépôts, Géoportail de l'urbanisme, © contributeurs OpenStreetMap",
    },
    axonometries: { alt: 'Le même quartier en volume : le projet se construit phase par phase, puis se range dans la diapositive', sources: 'Projet fictif. IGN (photo, bâtiments, parcelles)' },
    tri: { alt: 'Exemple fictif : le projet se copie en cinq maquettes, ce qui entre, ce qui sort et ce qui reste', sources: 'Projet fictif. IGN (photo, bâtiments, parcelles)' },
  };
  const listes = {};
  document.querySelectorAll('.etapes').forEach((l) => {
    const m = l.dataset.pour;
    l.innerHTML = MISE.ETAPES[m].map(([n]) => `<li><button type="button">${n}</button></li>`).join('');
    listes[m] = [...l.querySelectorAll('button')];
    listes[m].forEach((b, i) => b.addEventListener('click', () => THEATRE.rejouer(i)));
  });
  let derniere = '';
  function dire({ mode, etape, part }) {
    const L = listes[mode];
    if (!L) return;
    L[etape] && L[etape].style.setProperty('--part', part.toFixed(3));
    const cle = mode + etape;
    if (cle === derniere) return;
    derniere = cle;
    L.forEach((b, i) => {
      b.classList.toggle('faite', i < etape);
      i === etape ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
    });
  }

  /* ---- Choix de l'outil : survol, clavier ou toucher. Le nom du portail et Échap ramènent à l'arrivée. ---- */
  let mode = '',
    attente;
  function choisir(m) {
    clearTimeout(attente);
    if (m === mode) return;
    mode = m;
    portail.dataset.mode = m;
    cases.forEach((c) => c.classList.toggle('actif', c.dataset.mode === m));
    $('scene').setAttribute('aria-label', VUES[m].alt);
    $('mention').textContent = VUES[m].sources;
    THEATRE.choisir(m);
  }
  cases.forEach((c) => {
    const m = c.dataset.mode;
    c.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      clearTimeout(attente);
      attente = setTimeout(() => choisir(m), INTENTION);
    });
    c.addEventListener('pointerleave', () => clearTimeout(attente));
    c.addEventListener('focusin', (e) => e.target.matches(':focus-visible') && choisir(m));
    let doigt = false;
    c.addEventListener('pointerdown', (e) => (doigt = e.pointerType === 'touch'));
    c.addEventListener('click', (e) => {
      choisir(m);
      // Petit écran, au doigt : la scène est en haut de la page, on y remonte pour voir l'histoire.
      // Pas à la souris : une autre case passerait sous le pointeur et serait choisie à sa place.
      if (doigt && petit.matches && !e.target.closest('a,button')) scrollTo({ top: 0, behavior: calme() ? 'auto' : 'smooth' });
    });
  });
  $('marque').addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    choisir('');
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mode && !document.querySelector('dialog[open]')) choisir('');
  });
  const scene = $('scene');
  scene.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = scene.getBoundingClientRect();
    THEATRE.pointer(e.clientX - r.left, e.clientY - r.top);
  });
  scene.addEventListener('pointerleave', () => THEATRE.pointer());

  /* Mesure facultative : ajouter ?mesure à l'adresse. La page joue chaque histoire une fois, seule, puis affiche tout dans un tableau : une capture suffit. */
  let mesure = null;
  if (P.has('mesure')) {
    const n = document.createElement('output'),
      nom = (m) => (m ? document.querySelector(`.outil[data-mode=${m}] h2`).textContent : 'Arrivée'),
      temps = { '': [], cartes: [], axonometries: [], tri: [] },
      attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
    let info = { niveau: 0, legere: false, carte: '' },
      repos = '',
      fini = false;
    n.className = 'mesure';
    document.body.append(n);
    const afficher = () => {
      const lignes = Object.entries(temps).map(([m, T]) => {
        const s = [...T].sort((a, b) => a - b),
          moy = T.reduce((a, b) => a + b, 0) / T.length;
        return `<tr><td>${nom(m)}</td>${s.length > 2 ? `<td>${(1000 / moy).toFixed(0)}</td><td>${s[Math.floor(s.length * 0.95)].toFixed(0)} ms</td>` : `<td>${THEATRE.repli ? 'images fixes' : '…'}</td><td></td>`}</tr>`;
      });
      n.innerHTML = `<strong>${fini ? 'Mesure terminée. Faites une capture de cet écran.' : 'Mesure en cours, environ 40 secondes. Ne touchez pas la souris.'}</strong><table><tr><th>Écran</th><th>Images par seconde</th><th>95 % sous</th></tr>${lignes.join('')}</table>Version légère : ${THEATRE.repli ? 'images fixes' : info.legere ? 'oui' : 'non'} (niveau ${info.niveau + 1} sur 5)<br>Au repos : ${repos || '…'}<br>${innerWidth} × ${innerHeight}, densité ${devicePixelRatio}<br>`;
      n.append(info.carte);
    };
    mesure = (i) => {
      info = i;
      if (!fini) temps[i.mode].push(i.ms);
    };
    (async () => {
      const rythme = setInterval(afficher, 500);
      afficher();
      await attendre(4500);
      temps[''].length = 0; // l'arrivée se mesure avec la souris, une fois la page en place
      for (let t = 0; t < 5000 && !THEATRE.repli; t += 16) {
        THEATRE.pointer(scene.clientWidth * (0.5 + 0.42 * Math.sin(t / 700)), scene.clientHeight * (0.5 + 0.3 * Math.cos(t / 450)));
        await attendre(16);
      }
      THEATRE.pointer();
      for (let k = 0; k < 150 && !THEATRE.repos; k++) await attendre(100);
      const d = THEATRE.dessins;
      await attendre(700);
      repos = THEATRE.repos && THEATRE.dessins === d ? 'rien ne se redessine' : 'la scène s’affine encore';
      for (const m of ['cartes', 'axonometries', 'tri']) {
        choisir(m);
        await attendre(MISE.DUREE[m] * 1000 + 600);
      }
      fini = true;
      clearInterval(rythme);
      afficher();
    })();
  }
  $('mention').textContent = VUES[''].sources;
  scene.setAttribute('aria-label', VUES[''].alt);

  /* ---- Contenu des volets ---- */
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
          `<button type="button" data-id="${x.id}" aria-current="${x === o}">${x.nom}${x !== o && nonLues(x).length ? `<b class="compteur">${nonLues(x).length}<span class="masque"> non ${nonLues(x).length > 1 ? 'lues' : 'lue'}</span></b>` : ''}</button>`,
      )
      .join('');
    $('nouveautes-liste').innerHTML = o.journal
      .flatMap((j, a) =>
        j.versions.map(
          (v, b) =>
            `<article class="livraison${!a && !b ? ' actuelle' : ''}"><h3>Version ${v.v}${!a && !b ? '<span>Version actuelle</span>' : ''}${neuves.includes(v.v) ? '<span class="neuve">Nouveau pour vous</span>' : ''}</h3><time>${j.date}</time><p>${v.resume}</p>${v.detail ? `<button type="button" class="deplie" aria-expanded="false" aria-controls="d-${o.id}-${v.v}">${icone('chevron')}En savoir plus</button><div class="plis" id="d-${o.id}-${v.v}"><div><p>${v.detail}</p></div></div>` : ''}</article>`,
        ),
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
  $('sources-sommaire').innerHTML = C.sources.map((c, i) => `<button type="button" data-id="${c.id}" aria-current="${!i}">${c.court || c.titre}</button>`).join('');
  $('sources-liste').innerHTML =
    C.sources
      .map(
        (c) =>
          `<section class="categorie" data-id="${c.id}"><header>${icone(c.id)}<h3>${c.titre}</h3>${c.note ? `<p>${c.note}</p>` : ''}</header>${c.lignes.map((l) => `<div class="source"><strong>${l.nom}</strong><span${l.donnees ? ' id="date-donnees"' : ''}>${l.role}</span>${l.plus ? `<small>${l.plus}</small>` : ''}</div>`).join('')}</section>`,
      )
      .join('') +
    `<p class="archives"><strong>Versions précédentes</strong>${C.archives.map((a) => `<a class="lien" href="${a.lien}"><span>${a.nom}</span></a>`).join('')}</p>`;
  (async () => {
    if (!/^https?:$/.test(location.protocol)) return;
    for (const u of ['donnees/index.json', '../donnees/index.json'])
      try {
        const r = await fetch(u, { cache: 'no-cache' });
        if (!r.ok) continue;
        const j = await r.json(),
          n = Object.keys(j.departements || {}).length;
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
      setTimeout(() => d.close(), calme() ? 0 : 330),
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
      if (d.id === 'nouveautes') nouveautes(b.dataset.outil || (C.outils.find((o) => o.id === mode && nonLues(o).length) || C.outils.find((o) => nonLues(o).length) || C.outils.find((o) => o.id === mode) || C.outils[0]).id);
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

  /* ?3d force la scène en volume, ?3d=0 force les images de repli */
  requestAnimationFrame(() =>
    setTimeout(() =>
      THEATRE.installer({
        boite: scene,
        dire,
        mesure,
        force: P.get('3d') === '0' ? false : P.has('3d') || undefined,
        voisines: Object.fromEntries(['cartes', 'axonometries'].map((o) => [o, [1, 2].map((i) => imageScene(`voisine_${o}_${i}`))])),
      }),
    ),
  );
})();
