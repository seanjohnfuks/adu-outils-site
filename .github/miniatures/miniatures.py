"""Vraies miniatures des cartes prédéfinies de Cartes et captures du portail, sur « Les Ateliers Kléber » (Montreuil, projet fictif,
périmètre de modele/exemple_ateliers_kleber.json d'Axonométries, Lambert-93). Vrais services : à lancer depuis GitHub Actions
(workflow « Miniatures »), pas depuis le cloud de Claude Code (proxy) ni depuis le bureau.
  python miniatures.py <dossier du site : cartes/index.html, axonometries/index.html> <dossier de sortie>
Sortie : vignettes/NN.jpg (320 px de large, celles du bouton « Faire les vignettes sur ce site »), vignettes/index.json (nom de la carte
vers fichier), portail/cartes.jpg et portail/axonometries.jpg (960 × 540), rapport.txt (journal de l'outil, services en échec)."""
import base64, functools, http.server, io, json, os, sys, threading
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright
SITE, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
os.makedirs(os.path.join(OUT, 'vignettes'), exist_ok=True); os.makedirs(os.path.join(OUT, 'portail'), exist_ok=True)
# périmètre « Site, 8 parcelles » de l'exemple d'Axonométries (Lambert-93)
KLEBER = [[658584.7, 6861972.98], [658559.08, 6861981.421], [658556.8, 6861970.01], [658537.52, 6861976.78], [658537.32, 6862048.64], [658542.02, 6862053.77],
          [658644.1, 6862050.73], [658645.94, 6862048.44], [658631.0, 6862001.93], [658599.38, 6861944.46], [658577.71, 6861951.71]]
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(http.server.SimpleHTTPRequestHandler, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:8765'
rapport = []
def capture(png, nom):
    # proportions gardées (le rendu d'Axonométries n'est pas en 16/9) : réduit dans 960 × 540 et centré sur fond blanc
    im = Image.open(io.BytesIO(png)).convert('RGB')
    # marges blanches de la diapositive retirées (titre, carte et sources gardés), puis 24 px de blanc autour
    b = ImageOps.invert(im).point(lambda v: 255 if v > 12 else 0).getbbox()
    if b: im = ImageOps.expand(im.crop(b), border=24 * im.width // 960, fill=(255, 255, 255))
    im = ImageOps.pad(im, (960, 540), Image.LANCZOS, color=(255, 255, 255))
    im.save(os.path.join(OUT, 'portail', nom + '.jpg'), quality=82, optimize=True, progressive=True)
def attendre(pg, max_s=240):
    """Chargement fini (aucun chargement ni complément OpenStreetMap en cours), puis les tuiles."""
    for _ in range(max_s * 2):
        if pg.evaluate('!chargementEnCours && chargementsOuverts === 0'): break
        pg.wait_for_timeout(500)
    pg.wait_for_timeout(4000)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1600, 'height': 900}, device_scale_factor=1.2)
    ctx.add_init_script("localStorage.setItem('cartes_adu_guide_vu', '1'); localStorage.setItem('axo_guide_vu', '1')")
    pg = ctx.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(BASE + '/cartes/index.html'); pg.wait_for_timeout(2500)
    pg.fill('#op', 'Les Ateliers Kléber (projet fictif)')
    pg.evaluate("l93 => { ADU.ETAT.insee = '93048'; poserPerimetre(l93.map(p => depuisL93(p[0], p[1])), 'Les Ateliers Kléber, Montreuil (projet fictif)', ''); }", KLEBER)
    attendre(pg)
    # vignettes : le bouton de l'outil, chaque carte dessinée avec ses réglages et ses données
    pg.evaluate('() => ADU.faireVignettes()')
    for _ in range(1800):
        if pg.evaluate('!PARCOURS.enCours'): break
        pg.wait_for_timeout(1000)
    v = pg.evaluate('Object.fromEntries(toutesCartesPredef().map(c => [c.nom, (PARCOURS.vignettes[c.nom] || {}).url || null]))')
    index = {}
    for i, (nom, url) in enumerate(v.items()):
        if not url: rapport.append(f'vignette absente : {nom}'); continue
        f = f'{i + 1:02d}.jpg'; open(os.path.join(OUT, 'vignettes', f), 'wb').write(base64.b64decode(url.split(',', 1)[1])); index[nom] = f
    json.dump(index, open(os.path.join(OUT, 'vignettes', 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # portail : la carte « Le site et ses abords » dans l'aperçu, panneau ouvert
    rapport.append('--- journal de Cartes (vignettes) ---\n' + pg.inner_text('#journal'))
    # portail (Sean, 11/12/2026, YD6) : la carte 7 « Communes et intercommunalités (30 km) » sur « Les Ateliers Kléber », noms raccourcis,
    # sans équipements, seulement la diapositive de l'aperçu (pas l'interface). Historique vidé avant la capture (défaut validé par Sean).
    ctx = b.new_context(viewport={'width': 1600, 'height': 1000}, device_scale_factor=2)
    ctx.add_init_script("localStorage.setItem('cartes_adu_guide_vu', '1')")
    pg = ctx.new_page(); pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(BASE + '/cartes/index.html'); pg.wait_for_timeout(2500)
    pg.fill('#op', 'Les Ateliers Kléber (projet fictif)')
    pg.evaluate("l93 => { ADU.ETAT.insee = '93048'; poserPerimetre(l93.map(p => depuisL93(p[0], p[1])), 'Les Ateliers Kléber, Montreuil (projet fictif)', ''); }", KLEBER)
    attendre(pg)
    try:
        pg.evaluate("() => { const c = toutesCartesPredef().find(x => x.nom.startsWith('7 –')); voirCarte(c); }")
        attendre(pg, 240)
        pg.evaluate("() => { $('cRaccourcir').checked = true; $('cEquip').checked = false; $('cEquip').dispatchEvent(new Event('change', { bubbles: true })); $('journal').textContent = ''; }")
        pg.evaluate('apercu()'); attendre(pg, 120); pg.wait_for_timeout(1500)
        pg.evaluate("$('journal').textContent = ''")
        capture(pg.locator('#cv').screenshot(), 'cartes')
    except Exception as e: rapport.append(f'capture de Cartes non faite : {e}')
    rapport.append('--- journal de Cartes (capture du portail) ---\n' + pg.inner_text('#journal'))
    rapport.append('--- erreurs JavaScript de Cartes ---\n' + '\n'.join(err))
    # Axonométries (YD5) : le vrai rendu de l'exemple « Les Ateliers Kléber », dernière phase, pas l'interface. Navigateur neuf.
    ctx = b.new_context(viewport={'width': 1600, 'height': 900}, device_scale_factor=1)
    ctx.add_init_script("localStorage.setItem('axo_guide_vu', '1')")
    pg = ctx.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.on('dialog', lambda d: d.accept())
    pg.goto(BASE + '/axonometries/index.html'); pg.wait_for_timeout(2500); pg.keyboard.press('Escape')
    try:
        pg.click('#btnExemple', timeout=10000); pg.wait_for_timeout(1500)
        pg.evaluate('chargerDonnees()'); pg.wait_for_function('ETAT.zoneIgn', timeout=300000); pg.wait_for_timeout(3000)
        url = pg.evaluate('(() => { const p = Math.max(...phasesExistantes()); return imageFinale(p, "photo").toDataURL("image/jpeg", 0.9); })()')
        capture(base64.b64decode(url.split(',', 1)[1]), 'axonometries')
    except Exception as e: rapport.append(f'rendu d\'Axonométries non fait : {e}')
    rapport.append('--- erreurs JavaScript d\'Axonométries ---\n' + '\n'.join(err))
    b.close()
open(os.path.join(OUT, 'rapport.txt'), 'w', encoding='utf-8').write('\n'.join(rapport) + '\n')
print('\n'.join(rapport)[:20000]); print(len(index), 'vignettes')
