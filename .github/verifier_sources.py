# Vérification des sources des groupes 4 et 5 de la session du 10/12/2026 (Cartes 1.28 et 1.29), sur des lieux publics.
# Ne publie rien : journal du workflow seulement.
import json, re, urllib.request, urllib.parse, datetime
UA = {'User-Agent': 'outils-adu-verification', 'Origin': 'https://seanjohnfuks.github.io'}
def get(u, t=120):
    r = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(r, timeout=t) as f: return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), f.read()
def essai(nom, u, n=1200, props=3):
    print(f'\n===== {nom}\n{u[:400]}')
    try:
        s, ct, cors, b = get(u); print('HTTP', s, ct, 'CORS', cors, len(b), 'octets'); t = b.decode('utf-8', 'replace')
        try:
            j = json.loads(t)
            fs = j.get('features', []) if isinstance(j, dict) else []
            if isinstance(j, dict):
                print('CLES', list(j.keys())[:15], 'features', len(fs), 'numberMatched', j.get('numberMatched'), 'count', j.get('count'))
                for k in ('data', 'results'):
                    if isinstance(j.get(k), list):
                        print(k, len(j[k]))
                        for x in j[k][:props]: print('ITEM', json.dumps(x, ensure_ascii=False)[:900])
            for f in fs[:props]: print('PROPS', json.dumps(f.get('properties'), ensure_ascii=False)[:900]); print('GEOM', (f.get('geometry') or {}).get('type'))
            vals = {}
            for f in fs:
                for k, v in (f.get('properties') or {}).items():
                    if isinstance(v, (str, int)) and len(str(v)) < 60: vals.setdefault(k, set()).add(str(v))
            for k, v in vals.items():
                if len(v) <= 30: print('VALEURS', k, sorted(v))
            return j
        except Exception: print(t[:n])
    except Exception as e: print('ERREUR', repr(e)[:400])
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
def bbox(lon, lat, dx, dy): return f'{lat-dy},{lon-dx},{lat+dy},{lon+dx}'
WFS = 'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326'
# ---- 4b : Admin Express, communes (population ?), EPCI et EPT en Île-de-France, hors Île-de-France
try:
    s_, ct, c_, b = get('https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetCapabilities', 240); t = b.decode('utf-8', 'replace')
    for n in re.findall(r'<wfs:Name>([^<]+)</wfs:Name>', t) or re.findall(r'<Name>([^<]+)</Name>', t):
        if re.search(r'ADMINEXPRESS-COG\.LATEST|wfs_du|wfs_sup|zac|amenag|friche|icpe|ept|territ', n, re.I): print('COUCHE', n)
except Exception as e: print('ERREUR capacites', e)
for site, (lon, lat) in {'Montreuil': (2.4420, 48.8585), 'Lyon': (4.8357, 45.7640)}.items():
    for c in ['ADMINEXPRESS-COG.LATEST:commune', 'ADMINEXPRESS-COG.LATEST:epci', 'ADMINEXPRESS-COG.LATEST:collectivite_territoriale', 'ADMINEXPRESS-COG.LATEST:arrondissement_municipal']:
        essai(f'4b {site} {c}', f'{WFS}&TYPENAMES={c}&COUNT=400&BBOX={bbox(lon, lat, 0.06, 0.04)},urn:ogc:def:crs:EPSG::4326', props=2)
# ---- 4e : ZAC dans le Géoportail de l'urbanisme (informations surfaciques), lieux publics connus
ZAC = {'ZAC Clichy-Batignolles (Paris 17e)': (2.3165, 48.8895), 'ZAC Paris Rive Gauche (Paris 13e)': (2.3775, 48.8310),
       'ZAC des Docks (Saint-Ouen)': (2.3400, 48.9080), 'ZAC Lyon Confluence': (4.8175, 45.7395), 'ZAC Bastide Niel (Bordeaux)': (-0.5525, 44.8485)}
for nom, (lon, lat) in ZAC.items():
    g = urllib.parse.quote(json.dumps({'type': 'Point', 'coordinates': [lon, lat]}))
    essai(f'4e {nom} apicarto info-surf', f'https://apicarto.ign.fr/api/gpu/info-surf?geom={g}', props=8)
    essai(f'4e {nom} apicarto prescription-surf', f'https://apicarto.ign.fr/api/gpu/prescription-surf?geom={g}', props=4)
essai('4e Île-de-France : jeux « ZAC » sur data.iledefrance.fr', 'https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets?where=' + urllib.parse.quote('search("zac")') + '&limit=20&select=dataset_id', props=20)
essai('4e France : jeux « zones d\'aménagement concerté » sur data.gouv.fr', 'https://www.data.gouv.fr/api/1/datasets/?q=' + urllib.parse.quote('zones d aménagement concerté') + '&page_size=10', 600, props=0)
# ---- groupe 5 : Géorisques CASIAS et ICPE, Cartofriches
GEO = 'https://www.georisques.gouv.fr/services'   # adresse utilisée par l'outil (REGLAGES.GEORISQUES)
try:
    s_, ct, c_, b = get(GEO + '?service=WFS&version=2.0.0&request=GetCapabilities', 240); t = b.decode('utf-8', 'replace')
    for n in re.findall(r'<(?:wfs:)?Name>([^<]+)</(?:wfs:)?Name>', t):
        if re.search(r'ICPE|INSTALL|SSP|CASIAS|BASIAS|SEVESO|FRICHE', n, re.I): print('COUCHE GEORISQUES', n)
except Exception as e: print('ERREUR capacites Géorisques', e)
for site, (lon, lat) in {'Gennevilliers (port)': (2.2900, 48.9300), 'Saint-Denis Plaine': (2.3600, 48.9150), 'Lyon Vallée de la chimie (Saint-Fons)': (4.8500, 45.7000)}.items():
    bb = bbox(lon, lat, 0.008, 0.005)
    for c in ['SSP_ETS_GE_POINT', 'ICPE', 'INSTALLATIONS_CLASSEES', 'ICPE_GE_POINT']:
        essai(f'5 {site} Géorisques WFS {c}', f'{GEO}?service=WFS&version=2.0.0&request=GetFeature&typeNames=ms:{c}&outputFormat=geojson&count=50&bbox={bb},urn:ogc:def:crs:EPSG::4326', 600, props=2)
    essai(f'5 {site} API Géorisques installations classées', f'https://georisques.gouv.fr/api/v1/installations_classees?latlon={lon},{lat}&rayon=1000&page_size=5', 800, props=2)
    essai(f'5 {site} API Géorisques CASIAS (ssp/casias)', f'https://georisques.gouv.fr/api/v1/ssp/casias?latlon={lon},{lat}&rayon=1000&page_size=3', 800, props=2)
    essai(f'5 {site} Cartofriches API Cerema', f'https://apidf-preprod.cerema.fr/cartofriches/friches/?lon_lat={lon},{lat}&rayon=2000', 800, props=2)
    essai(f'5 {site} Cartofriches API Cerema (geofriches, boîte)', f'https://apidf-preprod.cerema.fr/cartofriches/geofriches/?in_bbox={lon-0.02},{lat-0.015},{lon+0.02},{lat+0.015}', 800, props=2)
essai('5 Cartofriches sur data.gouv.fr', 'https://www.data.gouv.fr/api/1/datasets/?q=cartofriches&page_size=5', 1500, props=0)
