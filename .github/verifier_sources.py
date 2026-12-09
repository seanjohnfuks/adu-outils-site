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
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
# 2e passe : ZNIEFF (couches patrinat), en-tête CORS des services utilisés par l'outil dans le navigateur, couches TVB éventuelles
def cors(nom, u):
    try:
        r = urllib.request.Request(u, headers={'User-Agent': 'outils-adu-verification', 'Origin': 'https://seanjohnfuks.github.io'})
        with urllib.request.urlopen(r, timeout=90) as f: print('CORS', nom, f.status, f.headers.get('Access-Control-Allow-Origin'))
    except Exception as e: print('CORS', nom, 'ERREUR', repr(e)[:200])
try:
    s_, ct, b = get('https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetCapabilities', 180); t = b.decode('utf-8', 'replace')
    for n in re.findall(r'<wfs:Name>([^<]+)</wfs:Name>', t) or re.findall(r'<Name>([^<]+)</Name>', t):
        if re.search(r'trame|tvb|srce|continuit|corridor|biodiv|patrinat|inpn|ENS|natura|reserve', n, re.I): print('COUCHE', n)
except Exception as e: print('ERREUR', e)
for site, (lon, lat) in {'Gif-sur-Yvette': (2.1667, 48.7090), 'Fontainebleau': (2.70, 48.40), 'Montreuil': (2.4420, 48.8585)}.items():
    dx, dy = 0.014, 0.009
    bbox = f'{lat-dy},{lon-dx},{lat+dy},{lon+dx}'
    for couche in ['patrinat_znieff1:znieff1', 'patrinat_znieff2:znieff2']:
        u = f'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&TYPENAMES={couche}&COUNT=200&BBOX={bbox},urn:ogc:def:crs:EPSG::4326'
        essai(f'{site} WFS {couche}', u)
        if site == 'Montreuil': cors(couche, u)
        u3857 = f'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&SRSNAME=EPSG:3857&TYPENAMES={couche}&COUNT=5&BBOX={bbox},urn:ogc:def:crs:EPSG::4326'
        if site == 'Gif-sur-Yvette': essai(f'{site} WFS {couche} EPSG:3857', u3857, 300)
cors('apicarto prescription-surf', 'https://apicarto.ign.fr/api/gpu/prescription-surf?geom=' + urllib.parse.quote(json.dumps({'type': 'Point', 'coordinates': [2.1667, 48.709]})))
