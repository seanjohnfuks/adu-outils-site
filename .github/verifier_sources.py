# Vérification des sources, session du 11/12/2026 à 07h53 (Cartes 1.32, groupe A) : ZAC en Île-de-France (BADORA de la DRIEAT,
# jeux départementaux des DDT, Géoplateforme). Ne publie rien : journal du workflow seulement. Lieux publics seulement.
import json, re, io, zipfile, urllib.request, urllib.parse, datetime
UA = {'User-Agent': 'outils-adu-verification', 'Origin': 'https://seanjohnfuks.github.io'}
def get(u, t=180):
    r = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(r, timeout=t) as f:
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), f.read(), f.headers.get('Last-Modified')
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
POINTS = {'Clichy-Batignolles (75)': (2.3165, 48.8895), 'Paris Rive Gauche (75)': (2.3775, 48.8310), 'Docks de Saint-Ouen (93)': (2.3400, 48.9080),
          'Val d\'Europe, Serris (77)': (2.7860, 48.8530), 'Montévrain (77)': (2.7480, 48.8740), 'Massy Atlantis (91)': (2.2950, 48.7290),
          'Ivry Confluences (94)': (2.3920, 48.8170), 'Issy Seine Ouest / Pont d\'Issy (92)': (2.2600, 48.8270), 'Cergy (95)': (2.0650, 49.0380), 'Plaine Saulnier (93)': (2.3560, 48.9200)}
def dedans(pt, a):
    x, y = pt; c = False
    for i in range(len(a)):
        x1, y1 = a[i][:2]; x2, y2 = a[i - 1][:2]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def anneaux(g):
    if not g: return []
    if g['type'] == 'Polygon': return [g['coordinates'][0]]
    if g['type'] == 'MultiPolygon': return [p[0] for p in g['coordinates']]
    return []
def analyser(nom, fs, cors):
    print(f'    {nom} : {len(fs)} objets, CORS {cors}')
    if fs:
        print('    PROPS', json.dumps(fs[0].get('properties'), ensure_ascii=False)[:900])
        xs = [p[0] for f_ in fs for a in anneaux(f_.get('geometry')) for p in a]; ys = [p[1] for f_ in fs for a in anneaux(f_.get('geometry')) for p in a]
        if xs: print('    EMPRISE', round(min(xs), 3), round(min(ys), 3), round(max(xs), 3), round(max(ys), 3))
    for n, pt in POINTS.items():
        hit = [f_ for f_ in fs if any(dedans(pt, a) for a in anneaux(f_.get('geometry')))]
        if hit: print('    TROUVE', n, '->', json.dumps(hit[0].get('properties'), ensure_ascii=False)[:400])
def wfs(nom, base):
    """GetCapabilities puis GetFeature en GeoJSON WGS84 de chaque couche."""
    print(f'\n===== WFS {nom}\n{base[:250]}')
    try:
        s, ct, cors, b, lm = get(base + ('&' if '?' in base else '?') + 'SERVICE=WFS&REQUEST=GetCapabilities&VERSION=2.0.0', 120); t = b.decode('utf-8', 'replace')
        print('  capacités HTTP', s, 'CORS', cors, len(b), 'octets')
        couches = re.findall(r'<(?:wfs:)?Name>([^<]+)</(?:wfs:)?Name>', t)
        fmts = sorted(set(re.findall(r'<(?:ows:)?Value>([^<]*json[^<]*)</(?:ows:)?Value>', t, re.I)))
        print('  couches', couches[:10], 'formats json', fmts[:6])
        for c in couches[:4]:
            for of in (['application/json', 'geojson', 'application/json; subtype=geojson'] if not fmts else fmts[:2]):
                u = base + ('&' if '?' in base else '?') + 'SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=' + urllib.parse.quote(c) + '&SRSNAME=EPSG:4326&OUTPUTFORMAT=' + urllib.parse.quote(of)
                try:
                    s2, ct2, cors2, b2, lm2 = get(u, 240); j = json.loads(b2.decode('utf-8-sig'))
                    print('  GetFeature', c, of, 'HTTP', s2, ct2); analyser(c, j.get('features', []), cors2); break
                except Exception as e: print('  GetFeature', c, of, 'ERREUR', repr(e)[:200])
    except Exception as e: print('  ERREUR', repr(e)[:300])
# ---------- 1. data.gouv.fr : tout ce qui parle de ZAC ou d'opérations d'aménagement en Île-de-France
vus, wfs_vus = {}, []
reqs = ['badora', 'drieat aménagement', 'opérations d\'aménagement île-de-france', 'base opérations aménagement', 'zac paris', 'zac seine-et-marne', 'zac yvelines',
        'zac essonne', 'zac hauts-de-seine', 'zac seine-saint-denis', 'zac val-de-marne', 'zac val-d\'oise', 'zone d\'aménagement concerté', 'zones d\'aménagement concerté']
for q in reqs:
    try:
        s, ct, c, b, lm = get('https://www.data.gouv.fr/api/1/datasets/?q=' + urllib.parse.quote(q) + '&page_size=30')
        for d in json.loads(b)['data']:
            if d['id'] in vus: continue
            org = (d.get('organization') or {}).get('name') or ''
            if not re.search(r'zac|aménagement concert|amenagement concert|badora|opérations? d.aménagement', d['title'] + ' ' + (d.get('description') or '')[:400], re.I): continue
            vus[d['id']] = d
            print('\nJEU', d['title'], '|', org, '| licence', d.get('license'), '| maj', d.get('last_update'), '| id', d['id'], '| couverture', (d.get('spatial') or {}).get('zones'))
            for r in d.get('resources', [])[:10]:
                print('  RES', r.get('format'), r.get('filesize'), r.get('last_modified'), (r.get('url') or '')[:250])
                u = r.get('url') or ''; f = (r.get('format') or '').lower()
                if 'geo-ide.developpement-durable' in u and 'SERVICE=WFS' in u: wfs_vus.append((d['title'], u.split('&SERVICE=')[0]))
                elif f in ('geojson', 'json') or u.lower().endswith(('.geojson', '.json')):
                    try:
                        s2, ct2, cors2, b2, lm2 = get(u, 240); j = json.loads(b2.decode('utf-8-sig')); analyser('GeoJSON', j.get('features', []), cors2)
                    except Exception as e: print('    ERREUR lecture', repr(e)[:200])
    except Exception as e: print('ERREUR recherche', q, e)
for t, u in wfs_vus: wfs(t, u)
# ---------- 2. Géoplateforme : couches qui parlent de ZAC, BADORA, aménagement, et la couche GOSB
try:
    s_, ct, c_, b, lm = get('https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetCapabilities', 240); t = b.decode('utf-8', 'replace')
    noms = re.findall(r'<wfs:Name>([^<]+)</wfs:Name>', t) or re.findall(r'<Name>([^<]+)</Name>', t)
    print('\nGéoplateforme :', len(noms), 'couches WFS')
    gosb = []
    for n in noms:
        if re.search(r'zac|amenag|badora|drieat|operation', n, re.I): print('COUCHE GEOPF', n); gosb.append(n)
    for n in gosb[:6]:
        u = 'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=' + urllib.parse.quote(n) + '&SRSNAME=EPSG:4326&OUTPUTFORMAT=application/json&COUNT=5000'
        try:
            s2, ct2, cors2, b2, lm2 = get(u, 240); j = json.loads(b2); print('\n  GEOPF', n); analyser(n, j.get('features', []), cors2)
            vals = {}
            for f_ in j.get('features', []):
                for k, v in (f_.get('properties') or {}).items():
                    if re.search(r'type|proced|commune|insee|dep|nature|etat|statut', k, re.I): vals.setdefault(k, set()).add(str(v)[:40])
            for k, v in vals.items(): print('    VALEURS', k, sorted(v)[:25])
        except Exception as e: print('  GEOPF', n, 'ERREUR', repr(e)[:200])
except Exception as e: print('ERREUR capacités Géoplateforme', e)
# ---------- 3. Géoportail de l'urbanisme : code CNIG 02 aux points de test (pour comparer)
for n, (x, y) in POINTS.items():
    g = json.dumps({'type': 'Point', 'coordinates': [x, y]})
    try:
        s, ct, c, b, lm = get('https://apicarto.ign.fr/api/gpu/info-surf?geom=' + urllib.parse.quote(g), 60)
        fs = json.loads(b).get('features', []); z = [f_['properties'].get('libelle') for f_ in fs if str(f_['properties'].get('typeinf')) == '02']
        print('GPU 02', n, '->', z or 'rien')
    except Exception as e: print('GPU', n, 'ERREUR', repr(e)[:150])
