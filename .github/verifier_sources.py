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

import xml.etree.ElementTree as ET
def wfs2(nom, base, couche):
    """MapServer de geo-ide : essais de formats et de versions, GML lu à la main si besoin."""
    print(f'\n===== WFS {nom} {couche}')
    essais = [('1.1.0', 'TYPENAME', 'geojson'), ('1.0.0', 'TYPENAME', 'geojson'), ('2.0.0', 'TYPENAMES', 'GEOJSON'), ('1.1.0', 'TYPENAME', 'application/json'),
              ('1.1.0', 'TYPENAME', None), ('2.0.0', 'TYPENAMES', None)]
    for v, tn, of in essais:
        u = f'{base}&SERVICE=WFS&VERSION={v}&REQUEST=GetFeature&{tn}={urllib.parse.quote(couche)}&SRSNAME=EPSG:4326' + (f'&OUTPUTFORMAT={urllib.parse.quote(of)}' if of else '')
        try:
            s2, ct2, cors2, b2, lm2 = get(u, 240)
            print('  essai', v, of, 'HTTP', s2, ct2, 'CORS', cors2, len(b2), 'octets', b2[:160].decode('utf-8', 'replace').replace('\n', ' '))
            if of:
                try: j = json.loads(b2.decode('utf-8-sig')); analyser(couche, j.get('features', []), cors2); return
                except Exception as e: print('   pas du JSON', repr(e)[:100])
            else:
                t = b2.decode('utf-8', 'replace'); n = len(re.findall(r'<(?:gml:)?featureMember|<wfs:member', t)); print('   GML', n, 'objets')
                m = re.search(r'<(?:gml:)?featureMember>(.{0,1500})', t, re.S); print('   premier', re.sub(r'\s+', ' ', m.group(1))[:1200] if m else '')
                # anneaux GML (posList ou coordinates), lat lon en EPSG:4326 version 1.1/2.0
                feats = []
                for bloc in re.split(r'<(?:gml:)?featureMember>|<wfs:member>', t)[1:]:
                    props = {k: v_ for k, v_ in re.findall(r'<ms:([a-zA-Z_0-9]+)>([^<]{0,80})</ms:', bloc)}
                    polys = []
                    for pl in re.findall(r'<gml:posList[^>]*>([^<]+)</gml:posList>', bloc):
                        n_ = list(map(float, pl.split())); pts = [(n_[i + 1], n_[i]) for i in range(0, len(n_) - 1, 2)]; polys.append(pts)
                    feats.append({'properties': props, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[p] for p in polys]}})
                if feats: analyser(couche + ' (GML)', feats, cors2); return
        except Exception as e: print('  essai', v, of, 'ERREUR', repr(e)[:160])
DDT = {'77': ('https://ogc.geo-ide.developpement-durable.gouv.fr/wxs?map=/opt/data/stack/mapfiles/1.4/org_38094/b6dae7f6-ba2e-478e-846a-948f05fa9d5d.internet.map', 'ms:L_ZAC_BADORA_S_77'),
       '91': ('https://ogc.geo-ide.developpement-durable.gouv.fr/wxs?map=/opt/data/stack/mapfiles/1.4/org_38122/fbe265e4-150f-42f9-95d4-66029e18e8a9.internet.map', 'ms:L_ZAC_S_091'),
       '95': ('https://ogc.geo-ide.developpement-durable.gouv.fr/wxs?map=/opt/data/stack/mapfiles/1.4/org_38124/d5880d09-9bc1-4003-a31e-36cd3a691c7c.internet.map', 'ms:L_ZAC_S_095')}
for d, (b, c) in DDT.items():
    try:
        s_, ct, cors, bb, lm = get(b + '&SERVICE=WFS&REQUEST=GetCapabilities&VERSION=1.1.0', 120); t = bb.decode('utf-8', 'replace')
        print('\nCAPACITÉS', d, re.sub(r'\s+', ' ', ' '.join(re.findall(r'<(?:ows:)?Title>([^<]+)</', t)[:4])), '| formats', re.findall(r'<(?:ows:)?Value>([^<]+)</', t)[:30])
        print('  résumé', re.sub(r'\s+', ' ', ' '.join(re.findall(r'<(?:ows:)?Abstract>([^<]+)</', t)))[:900])
    except Exception as e: print('CAPACITÉS', d, 'ERREUR', e)
    wfs2(d, b, c)
# fichiers ZIP (shapefile) de geo-ide : taille, date, CORS, contenu
for d, i in {'77': 'b6dae7f6-ba2e-478e-846a-948f05fa9d5d', '91': 'fbe265e4-150f-42f9-95d4-66029e18e8a9', '95': 'd5880d09-9bc1-4003-a31e-36cd3a691c7c'}.items():
    u = f'https://atom.geo-ide.developpement-durable.gouv.fr/atomArchive/GetResource?id={i}&dataType=dataset'
    try:
        s2, ct2, cors2, b2, lm2 = get(u, 300); print(f'\nZIP {d} HTTP {s2} {ct2} CORS {cors2} Last-Modified {lm2} {len(b2)} octets')
        z = zipfile.ZipFile(io.BytesIO(b2)); print('  ', [(x.filename, x.file_size, x.date_time) for x in z.infolist()][:12])
    except Exception as e: print('ZIP', d, 'ERREUR', repr(e)[:200])
# Paris : les 11 ZAC de l'annexe du PLU
try:
    s2, ct2, cors2, b2, lm2 = get('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/plu-annexes-zones-d-amenagement-concertes/exports/geojson', 120)
    j = json.loads(b2); print('\nPARIS', len(j['features']), 'CORS', cors2, [f_['properties'].get('nom_zac') for f_ in j['features']])
except Exception as e: print('PARIS ERREUR', repr(e)[:200])
try:
    s2, ct2, cors2, b2, lm2 = get('https://www.data.gouv.fr/api/1/datasets/60da9b457fe2a01266f9ae1b/', 60); d_ = json.loads(b2)
    print('PARIS jeu', d_['title'], '| maj', d_.get('last_update'), '| licence', d_.get('license'))
    for r in d_['resources'][:8]: print('  RES', r.get('format'), r.get('url'))
except Exception as e: print('PARIS jeu ERREUR', e)
# DRIEAT et départements sans résultat (78, 92, 93) sur data.gouv.fr
for q in ['drieat', 'direction régionale et interdépartementale environnement aménagement transports', 'ddt yvelines', 'ddt 78']:
    try:
        s2, ct2, c2, b2, lm2 = get('https://www.data.gouv.fr/api/1/organizations/?q=' + urllib.parse.quote(q) + '&page_size=5'); 
        for o in json.loads(b2)['data']:
            print('\nORGA', o['name'], o['id'], o.get('metrics', {}).get('datasets'))
            s3, ct3, c3, b3, lm3 = get(f'https://www.data.gouv.fr/api/1/organizations/{o["id"]}/datasets/?page_size=100')
            for d_ in json.loads(b3)['data']:
                if re.search(r'zac|aménag|amenag|badora|opération', d_['title'], re.I): print('  JEU', d_['title'], '| maj', d_.get('last_update'), '| id', d_['id'], [(r.get('format'), (r.get('url') or '')[:160]) for r in d_['resources'][:4]])
    except Exception as e: print('ORGA ERREUR', q, e)
for q in ['zac 78', 'zac 92', 'zac 93', 'zones d\'aménagement concerté yvelines', 'zones d\'aménagement concerté hauts-de-seine', 'zones d\'aménagement concerté seine-saint-denis', 'plaine commune zac', 'est ensemble zac', 'opérations d\'aménagement badora']:
    try:
        s2, ct2, c2, b2, lm2 = get('https://www.data.gouv.fr/api/1/datasets/?q=' + urllib.parse.quote(q) + '&page_size=10')
        print('\nRECHERCHE', q, [(d_['title'][:70], ((d_.get('organization') or {}).get('name') or '')[:40]) for d_ in json.loads(b2)['data']])
    except Exception as e: print('RECHERCHE ERREUR', q, e)
