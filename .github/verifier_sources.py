# Vérification des sources, 11/12/2026 (Cartes 1.36, groupe E2), passe 5 : requêtes exactes de l'outil (Paris par polygone, valeurs des zones 27, 44, 86, 78).
import json, re, urllib.request, urllib.parse, datetime, html
UA = {'User-Agent': 'outils-adu-verification', 'Origin': 'null'}
def get(u, t=90):
    r = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(r, timeout=t) as f:
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), f.read()
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
for nom, (x, y) in (('Rapée', (2.3700, 48.8440)), ('Javel', (2.2790, 48.8440)), ('Montreuil hors PPRI', (2.4400, 48.8600))):
    d = 0.006; w, s, e, n = x - d, y - d, x + d, y + d
    q = f"intersects(geo_shape, geom'POLYGON(({w} {s}, {e} {s}, {e} {n}, {w} {n}, {w} {s}))')"
    try:
        st, ct, cors, b = get('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/plub_pprizone/exports/geojson?select=zonage&where=' + urllib.parse.quote(q), 90)
        j = json.loads(b); fs = j['features']
        print(f'  Paris {nom} : {len(fs)} objets, CORS (Origin null) {cors}, zonage', sorted({f["properties"].get("zonage") for f in fs}), 'types', sorted({f["geometry"]["type"] for f in fs}))
    except Exception as ex: print('  Paris ERREUR', repr(ex)[:200])
B = 'https://ogc.geo-ide.developpement-durable.gouv.fr/wxs?map=/opt/data/stack/mapfiles/1.4/'
L = [('27', 'org_37992/7fe61ddd-b3e0-4443-8095-42c0b61306fa.internet.map', 'ms:N_ZONE_REG_PPRN_S_027', (1.15, 49.02)),
     ('44', 'org_38030/7df2d45f-40fc-450a-b561-489608059e23.internet.map', 'ms:N_ZONE_REG_PPRN_20080006_S_044', (-1.55, 47.21)),
     ('86', 'org_38112/42d8f73d-452d-4df3-b7df-6a44534feb9d.internet.map', 'ms:PPRN_86DDT20220011_ZONEREGLEMENTAIREURBA_S', (0.34, 46.58)),
     ('78', 'org_38096/61f8213e-d027-4ffb-9a46-c44e89d3928b.internet.map', 'ms:N_ZONE_REG_PPRN_20100014_S_078', (1.72, 48.99)),
     ('77', 'org_38094/157afd92-f4a1-4442-b19f-5b00341fdb97.internet.map', 'ms:L_ZONE_REG_PPRI_077', (2.656, 48.54)),
     ('45', 'org_38032/0cabe2a8-726c-4735-ac87-3c280b39d5a6.internet.map', 'ms:N_ZONE_REG_PPRN_20120002_S_045', (1.91, 47.895))]
for dep, m, c, (x, y) in L:
    d = 0.01; bb = f'{y - d},{x - d},{y + d},{x + d},urn:ogc:def:crs:EPSG::4326'
    u = f'{B}{m}&SERVICE=WFS&VERSION=1.1.0&REQUEST=GetFeature&TYPENAME={c}&SRSNAME=EPSG:4326&BBOX={bb}'
    try:
        st, ct, cors, b = get(u, 150); t = b.decode('utf-8', 'replace')
        mem = re.findall(r'<gml:featureMember>(.*?)</gml:featureMember>', t, re.S)
        props = [{k.lower(): html.unescape(v) for k, v in re.findall(r'<ms:([A-Za-z0-9_]+)>([^<]{0,160})</ms:\1>', x)} for x in mem]
        print(f'  {dep} {c} : {len(mem)} objets, CORS (Origin null) {cors}, géométries', sorted(set(re.findall(r'<gml:(Polygon|MultiSurface|MultiPolygon|Surface)\b', t)))[:4])
        for k in ('nom', 'codezone', 'libellezon', 'codezonere', 'typereg', 'typereglem', 'ppri_zone'):
            v = sorted({p.get(k, '') for p in props})
            if v != ['']: print(f'     {k} = {v[:20]}'[:500])
    except Exception as ex: print(f'  {dep} ERREUR', repr(ex)[:200])
print('\nFIN')
