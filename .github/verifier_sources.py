# Vérification des sources, session du 10/12/2026 à 23h51 (Cartes 1.30 à 1.32) : Cartofriches en production, ZAC BADORA (DRIEAT).
# Ne publie rien : journal du workflow seulement. Lieux publics seulement.
import json, re, io, zipfile, urllib.request, urllib.parse, datetime
UA = {'User-Agent': 'outils-adu-verification', 'Origin': 'https://seanjohnfuks.github.io'}
def get(u, t=180, n=None):
    r = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(r, timeout=t) as f:
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), (f.read(n) if n else f.read()), f.headers.get('Last-Modified')
def court(nom, u, n=600):
    print(f'\n===== {nom}\n{u[:300]}')
    try:
        s, ct, cors, b, lm = get(u, 120); print('HTTP', s, ct, 'CORS', cors, 'Last-Modified', lm, len(b), 'octets'); print(b[:n].decode('utf-8', 'replace')); return b
    except Exception as e: print('ERREUR', repr(e)[:300])
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
# ---------- Cartofriches : adresses de production possibles
lon, lat = 2.3600, 48.9150   # Saint-Denis Plaine
bb = f'{lon-0.02},{lat-0.015},{lon+0.02},{lat+0.015}'
for h in ['https://apidf-preprod.cerema.fr', 'https://apidf.cerema.fr', 'https://api.cerema.fr', 'https://api-datafoncier.cerema.fr',
          'https://datafoncier.cerema.fr/api', 'https://cartofriches.cerema.fr/api', 'https://cartofriches.cerema.fr/cartofriches/api']:
    court('Cartofriches geofriches ' + h, f'{h}/cartofriches/geofriches/?in_bbox={bb}', 400)
court('Cartofriches racine apidf', 'https://apidf.cerema.fr/', 800)
court('Cartofriches doc preprod', 'https://apidf-preprod.cerema.fr/', 800)
try:
    s, ct, c, b, lm = get('https://www.data.gouv.fr/api/1/datasets/?q=cartofriches&page_size=10')
    for d in json.loads(b)['data']:
        print('\nJEU', d['title'], '|', (d.get('organization') or {}).get('name'), '| licence', d.get('license'), '| maj', d.get('last_update'))
        for r in d.get('resources', [])[:12]: print('  RES', r.get('format'), r.get('filesize'), r.get('last_modified'), r.get('url'))
except Exception as e: print('ERREUR data.gouv cartofriches', e)
# ---------- ZAC BADORA (DRIEAT) sur data.gouv.fr
POINTS = {'Clichy-Batignolles (75)': (2.3165, 48.8895), 'Docks de Saint-Ouen (93)': (2.3400, 48.9080), 'Paris Rive Gauche (75)': (2.3775, 48.8310),
          'Val d\'Europe, Serris (77)': (2.7860, 48.8530), 'Montévrain (77)': (2.7480, 48.8740), 'Massy Atlantis (91)': (2.2950, 48.7290)}
def dedans(pt, anneau):
    x, y = pt; c = False
    for i in range(len(anneau)):
        x1, y1 = anneau[i][:2]; x2, y2 = anneau[i - 1][:2]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def anneaux(g):
    if not g: return []
    if g['type'] == 'Polygon': return [g['coordinates'][0]]
    if g['type'] == 'MultiPolygon': return [p[0] for p in g['coordinates']]
    return []
vus = set()
for q in ['zac badora', 'zones d\'aménagement concerté île-de-france', 'périmètres zac drieat', 'zac seine-et-marne', 'zac val-d\'oise', 'zac essonne', 'zac yvelines', 'zac hauts-de-seine', 'zac seine-saint-denis', 'zac val-de-marne', 'zac paris']:
    try:
        s, ct, c, b, lm = get('https://www.data.gouv.fr/api/1/datasets/?q=' + urllib.parse.quote(q) + '&page_size=20')
        for d in json.loads(b)['data']:
            if d['id'] in vus: continue
            org = (d.get('organization') or {}).get('name') or ''
            if not re.search(r'zac|aménagement concert|amenagement concert', d['title'], re.I): continue
            vus.add(d['id'])
            print('\nJEU', d['title'], '|', org, '| licence', d.get('license'), '| maj', d.get('last_update'), '| id', d['id'])
            for r in d.get('resources', [])[:10]:
                print('  RES', r.get('format'), r.get('filesize'), r.get('last_modified'), r.get('url'))
                f = (r.get('format') or '').lower(); u = r.get('url') or ''
                if f in ('geojson', 'json') or u.lower().endswith(('.geojson', '.json')):
                    try:
                        s2, ct2, cors2, b2, lm2 = get(u, 240); j = json.loads(b2.decode('utf-8-sig'))
                        fs = j.get('features', []); print('    GEOJSON', len(fs), 'objets, CORS', cors2, 'crs', j.get('crs'))
                        if fs: print('    PROPS', json.dumps(fs[0].get('properties'), ensure_ascii=False)[:700])
                        for nom, pt in POINTS.items():
                            hit = [f_ for f_ in fs if any(dedans(pt, a) for a in anneaux(f_.get('geometry')))]
                            if hit: print('    TROUVE', nom, '->', json.dumps(hit[0].get('properties'), ensure_ascii=False)[:300])
                    except Exception as e: print('    ERREUR lecture', repr(e)[:200])
                elif f in ('zip', 'shp') or u.lower().endswith('.zip'):
                    try:
                        s2, ct2, cors2, b2, lm2 = get(u, 240); z = zipfile.ZipFile(io.BytesIO(b2)); print('    ZIP', len(b2), 'CORS', cors2, z.namelist()[:12])
                    except Exception as e: print('    ERREUR zip', repr(e)[:200])
    except Exception as e: print('ERREUR recherche', q, e)
# Géoplateforme : couches WFS qui parlent de ZAC
try:
    s_, ct, c_, b, lm = get('https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetCapabilities', 240); t = b.decode('utf-8', 'replace')
    for n in re.findall(r'<wfs:Name>([^<]+)</wfs:Name>', t) or re.findall(r'<Name>([^<]+)</Name>', t):
        if re.search(r'zac|amenag|badora|drieat', n, re.I): print('COUCHE GEOPF', n)
except Exception as e: print('ERREUR capacites', e)
