# Reproduction d'Amiens avec les vrais services (Sean, 02/12/2026) : chargement à 800 m, largeur 30 000 m, rechargement.
# Relève le cadre de chaque requête, les réponses (taille, nombre d'objets) et le journal. Usage : python amiens_reel.py page.html
import json, re, sys, urllib.parse
from playwright.sync_api import sync_playwright
REQ = []
def bbox(u):
    d = urllib.parse.unquote(u)
    m = re.search(r'BBOX\(geometrie,([-\d.]+,[-\d.]+,[-\d.]+,[-\d.]+)', d) or re.search(r'BBOX=([-\d.]+,[-\d.]+,[-\d.]+,[-\d.]+)', d) or re.search(r'geofilter\.bbox=([-\d.,]+)', d) or re.search(r'\(([-\d.]+,[-\d.]+,[-\d.]+,[-\d.]+)\)', d)
    return m.group(1) if m else ''
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1500, "height": 950})
    pg.on('pageerror', lambda e: print('ERREUR JS', e)); pg.on('dialog', lambda d: (print('DIALOGUE', d.message), d.dismiss()))
    def fin(r):
        u = r.url
        if any(x in u for x in ('wmts', 'wms-r', '.png', '.jpg')) or not u.startswith('https'): return
        try: t = r.text(); n = len(t); k = len(json.loads(t).get('features') or json.loads(t).get('elements') or []) if t[:1] == '{' else '-'
        except Exception as e: n, k = '?', str(e)[:40]
        REQ.append(f'{r.status} {n} o, {k} objets  {u.split("?")[0][-45:]}  {(re.search(r"TYPENAMES=([^&]+)", u) or [None, ""])[1]}  {bbox(u + " " + (r.request.post_data or ""))}')
    pg.on('response', fin)
    pg.add_init_script("localStorage.setItem('cartes_adu_guide_vu', '1')")
    pg.goto('file://' + sys.argv[1]); pg.wait_for_timeout(1500)
    pg.fill('#op', 'AMIENS'); pg.fill('#adr', 'place Gambetta Amiens'); pg.click('#chercher'); pg.wait_for_timeout(4000)
    print('centre', pg.evaluate('JSON.stringify(cadreActuel() && cadreActuel().centre)'))
    pg.click('button[data-largeur="800"]'); pg.wait_for_timeout(300)
    for etape, faire in (('800 m', lambda: pg.click('#charger')), ('30 000 m', lambda: (pg.fill('#largeur', '30000'), pg.click('#charger')))):
        n0 = len(REQ); faire(); pg.wait_for_timeout(1000)
        pg.wait_for_function('!document.getElementById("charger").disabled', timeout=600000); pg.wait_for_function('!osmEnCours', timeout=600000); pg.wait_for_timeout(2000)
        print(f'===== {etape} : largeur {pg.evaluate("ETAT.largeur")}, cadre {pg.evaluate("JSON.stringify(cadreActuel().deg)")}, chargé {pg.evaluate("JSON.stringify(ETAT.charge.d)")}')
        print('données', pg.evaluate("(() => { const D = ETAT.donnees; return JSON.stringify({ communes: D.communes.length, gares: D.stations.length, ferre: D.ferre.length, routes: D.routes.length, lignes: D.lignes.length, mairies: D.mairies.length, equip: D.equip.length }); })()"))
        print(*REQ[n0:], sep='\n')
        print(pg.inner_text('#journal')[-2500:])
        pg.screenshot(path=f'amiens_{etape[:2]}.png')
    b.close()
