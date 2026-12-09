import json, re, urllib.request, urllib.parse, datetime
def get(u, t=90):
    r = urllib.request.Request(u, headers={'User-Agent': 'outils-adu-verification'})
    with urllib.request.urlopen(r, timeout=t) as f: return f.status, f.headers.get('Content-Type', ''), f.read()
def essai(nom, u, n=1500):
    print(f'\n===== {nom}\n{u[:300]}')
    try:
        s, ct, b = get(u); print('HTTP', s, ct, len(b), 'octets'); t = b.decode('utf-8', 'replace')
        try:
            j = json.loads(t); fs = j.get('features', [])
            print('features', len(fs), 'totalFeatures', j.get('totalFeatures'), 'numberMatched', j.get('numberMatched'))
            for f in fs[:3]: print('PROPS', json.dumps(f.get('properties'), ensure_ascii=False)[:900]); print('GEOM', (f.get('geometry') or {}).get('type'))
            vals = {}
            for f in fs:
                for k, v in (f.get('properties') or {}).items():
                    if isinstance(v, (str, int)) and len(str(v)) < 40: vals.setdefault(k, set()).add(str(v))
            for k, v in vals.items():
                if len(v) <= 25: print('VALEURS', k, sorted(v))
            return j
        except Exception: print(t[:n])
    except Exception as e: print('ERREUR', repr(e)[:400])
print('Date', datetime.datetime.utcnow().isoformat())
# GetCapabilities WFS Géoplateforme : couches ZNIEFF, trame verte et bleue, végétation
try:
    s, ct, b = get('https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetCapabilities', 180)
    noms = re.findall(r'<wfs:Name>([^<]+)</wfs:Name>', b.decode('utf-8', 'replace')) or re.findall(r'<Name>([^<]+)</Name>', b.decode('utf-8', 'replace'))
    print('Couches WFS', len(noms))
    for n in noms:
        if re.search(r'ZNIEFF|TVB|TRAME|SRCE|CORRIDOR|RESERVOIR|vegetation|FOREST|BOIS|ESPACES_BOISES|natura|PROTECTED|parcelle', n, re.I): print('COUCHE', n)
except Exception as e: print('ERREUR capabilities', e)
# Montreuil (zone de 1 km) et Gif-sur-Yvette (bois, ZNIEFF probables)
for site, (lon, lat) in {'Montreuil': (2.4420, 48.8585), 'Gif-sur-Yvette': (2.1667, 48.7090), 'Fontainebleau': (2.70, 48.40)}.items():
    dx, dy = 0.007, 0.0045
    bbox = f'{lat-dy},{lon-dx},{lat+dy},{lon+dx}'
    poly = json.dumps({'type': 'Polygon', 'coordinates': [[[lon-dx, lat-dy], [lon+dx, lat-dy], [lon+dx, lat+dy], [lon-dx, lat+dy], [lon-dx, lat-dy]]]})
    g = urllib.parse.quote(poly)
    for typ in ['zone-urba', 'prescription-surf']:
        essai(f'{site} GPU {typ}', f'https://apicarto.ign.fr/api/gpu/{typ}?geom={g}')
    for couche in ['PROTECTEDAREAS.ZNIEFF1:znieff1', 'PROTECTEDAREAS.ZNIEFF2:znieff2', 'BDTOPO_V3:zone_de_vegetation', 'CADASTRALPARCELS.PARCELLAIRE_EXPRESS:parcelle']:
        essai(f'{site} WFS {couche}', f'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&TYPENAMES={couche}&COUNT=200&BBOX={bbox},urn:ogc:def:crs:EPSG::4326')
