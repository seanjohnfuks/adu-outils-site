# Vérification des sources, 11/12/2026 (Cartes 1.38) : IRIS IGN en EPSG:3857 et API DVF+ du Cerema sur une boîte de 3 km (Montreuil).
import json, urllib.request, datetime, math
def get(u, t=120):
    r = urllib.request.Request(u, headers={'User-Agent': 'outils-adu-verification', 'Origin': 'null', 'Accept': 'application/json'})
    with urllib.request.urlopen(r, timeout=t) as f: return f.status, f.headers.get('Access-Control-Allow-Origin'), f.read()
def essai(nom, u):
    t0 = datetime.datetime.now()
    try: s, c, b = get(u); print(f'  {nom} : HTTP {s} CORS {c} {len(b)} o {(datetime.datetime.now()-t0).total_seconds():.1f} s'); return json.loads(b)
    except Exception as e:
        bb = ''
        try: bb = e.read()[:400].decode()
        except Exception: pass
        print(f'  {nom} ERREUR {e!r} {bb}'[:600])
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
def merc(x, y): return x * 20037508.342789244 / 180, math.log(math.tan((90 + y) * math.pi / 360)) * 20037508.342789244 / math.pi
x, y = 2.4440, 48.8600
for demi in (1000, 1500):
    dx, dy = demi / (111320 * math.cos(math.radians(y))), demi / 110574
    a, b = merc(x - dx, y - dy); c, d = merc(x + dx, y + dy)
    j = essai(f'IRIS {2*demi} m (3857)', f'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&SRSNAME=EPSG:3857&TYPENAMES=STATISTICALUNITS.IRIS:contours_iris&COUNT=5000&BBOX={a},{b},{c},{d},EPSG:3857&STARTINDEX=0')
    if j: print('    ', len(j['features']), [f['properties'].get('nom_iris') for f in j['features'][:5]])
C = 'https://apidf-preprod.cerema.fr/dvf_opendata/geomutations/'
for demi in (500, 1000, 1500, 2000):
    dx, dy = demi / (111320 * math.cos(math.radians(y))), demi / 110574
    j = essai(f'Cerema boîte {2*demi} m', C + f'?in_bbox={x-dx:.6f},{y-dy:.6f},{x+dx:.6f},{y+dy:.6f}&anneemut_min=2023&page_size=500')
    if j: print('    count', j.get('count'), 'next', str(j.get('next'))[:120])
# Paris 11e, dense
x, y = 2.3790, 48.8590
for demi in (1000, 1500):
    dx, dy = demi / (111320 * math.cos(math.radians(y))), demi / 110574
    j = essai(f'Cerema Paris boîte {2*demi} m', C + f'?in_bbox={x-dx:.6f},{y-dy:.6f},{x+dx:.6f},{y+dy:.6f}&anneemut_min=2023&page_size=500')
    if j: print('    count', j.get('count'))
