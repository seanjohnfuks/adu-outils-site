# Vérification des sources, 11/12/2026 (Cartes 1.37 et 1.38) : API DVF du Cerema (champs, in_bbox, pages), SRU (CSV du ministère), Admin Express (EPT, communes).
import json, re, urllib.request, urllib.parse, datetime, gzip, csv, io
def get(u, t=120, origin='null'):
    r = urllib.request.Request(u, headers={'User-Agent': 'outils-adu-verification', 'Origin': origin, 'Accept': '*/*'})
    with urllib.request.urlopen(r, timeout=t) as f:
        b = f.read()
        if f.headers.get('Content-Encoding') == 'gzip': b = gzip.decompress(b)
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), b
def essai(nom, u, n=1500, t=120, origin='null'):
    try:
        s, ct, cors, b = get(u, t, origin); print(f'  {nom} : HTTP {s} {ct[:40]} CORS({origin[:12]}) {cors} {len(b)} o'); print('    ', b[:n].decode('utf-8', 'replace').replace('\n', ' ')); return b
    except Exception as e:
        body = ''
        try: body = e.read()[:300].decode('utf-8', 'replace')
        except Exception: pass
        print(f'  {nom} ERREUR {e!r}'[:200], body)
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
C = 'https://apidf-preprod.cerema.fr/dvf_opendata/geomutations/'
print('\n===== 1. Cerema DVF : propriétés, in_bbox, taille de page')
b = essai('code_insee 93048 2024', C + '?code_insee=93048&anneemut_min=2024&page_size=3', 200)
if b:
    j = json.loads(b); print('    count', j.get('count'), 'next', j.get('next'))
    for f in j['features'][:3]: print('    PROPS', json.dumps(f['properties'], ensure_ascii=False)[:1500])
x, y, d = 2.4440, 48.8600, 0.007
b = essai('in_bbox Montreuil 2023+', C + f'?in_bbox={x-d},{y-d},{x+d},{y+d}&anneemut_min=2023&page_size=500', 100)
if b:
    j = json.loads(b); fs = j['features']; print('    count', j.get('count'), 'reçus', len(fs), 'next', (j.get('next') or '')[:150])
    for k in ('libtypbien', 'libnatmut', 'vefa', 'nblocmut', 'nblocapt', 'nblocmai', 'nblocact', 'anneemut', 'codtypbien', 'nbcomm', 'l_codinsee'):
        vals = {}
        for f in fs: v = json.dumps(f['properties'].get(k), ensure_ascii=False); vals[v] = vals.get(v, 0) + 1
        print(f'    {k}', sorted(vals.items(), key=lambda a: -a[1])[:14])
essai('page_size 1000', C + f'?in_bbox={x-d},{y-d},{x+d},{y+d}&anneemut_min=2023&page_size=1000', 300)
essai('code_insee 57463 (Metz, Moselle)', C + '?code_insee=57463&anneemut_min=2023&page_size=1', 400)
essai('API mutations (sans géométrie)', 'https://apidf-preprod.cerema.fr/dvf_opendata/mutations/?code_insee=93048&anneemut_min=2025&page_size=1', 1500)
essai('dernière année', C + '?code_insee=93048&anneemut_min=2026&page_size=1', 600)
essai('2025', C + '?code_insee=93048&anneemut_min=2025&anneemut_max=2025&page_size=1', 300)
print('\n===== 2. SRU : CSV du ministère')
for o in ('null', 'https://seanjohnfuks.github.io'):
    try:
        s, ct, cors, b = get('https://static.data.gouv.fr/resources/communes-et-inventaire-sru/20260811-123753/donnees-sru-data-gouv-2026.csv', 120, o)
        t = b.decode('utf-8-sig', 'replace'); print(f'  CSV HTTP {s} {ct} CORS({o[:12]}) {cors} {len(b)} o')
        lignes = t.splitlines(); print('   en-tête', lignes[0][:1500])
        for l in lignes:
            if re.search(r'93048|41018|92012|13005|75056', l): print('   ', l[:800])
    except Exception as e: print('  ERREUR', repr(e)[:200])
essai('data.gouv jeu SRU', 'https://www.data.gouv.fr/api/1/datasets/6564969d3579e21795ebd378/', 2500)
essai('Caisse des Dépôts logements sociaux 93048', 'https://opendata.caissedesdepots.fr/api/explore/v2.1/catalog/datasets/logements-sociaux-dans-les-communes/records?where=' + urllib.parse.quote('code_commune="93048" or codgeo="93048"') + '&limit=2', 1500)
essai('Caisse des Dépôts champs', 'https://opendata.caissedesdepots.fr/api/explore/v2.1/catalog/datasets/logements-sociaux-dans-les-communes/records?limit=1', 1500)
print('\n===== 3. Admin Express : EPCI et EPT au point, communes')
W = 'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&TYPENAMES='
for nom, (x, y) in (('Montreuil', (2.4440, 48.8600)), ('Paris 12e', (2.3900, 48.8400)), ('Blois', (1.3350, 47.5850))):
    for c in ('ADMINEXPRESS-COG.LATEST:epci', 'ADMINEXPRESS-COG.LATEST:commune'):
        try:
            s, ct, cors, b = get(W + c + f'&BBOX={y-0.0005},{x-0.0005},{y+0.0005},{x+0.0005},urn:ogc:def:crs:EPSG::4326', 120)
            j = json.loads(b); print(f'  {nom} {c} : {len(j["features"])} objets CORS {cors}')
            for f in j['features']: print('    ', json.dumps(f['properties'], ensure_ascii=False)[:600])
        except Exception as e: print('  ERREUR', repr(e)[:150])
try:
    s, ct, cors, b = get(W + 'ADMINEXPRESS-COG.LATEST:commune&CQL_FILTER=' + urllib.parse.quote("code_siren_epci LIKE '%200057875%'") + '&PROPERTYNAME=nom_officiel,code_insee,population,code_siren_epci', 120)
    j = json.loads(b); print('  communes de l\'EPT 200057875 :', len(j['features']), [f['properties'].get('nom_officiel') for f in j['features']])
except Exception as e: print('  communes EPT ERREUR', repr(e)[:200])
print('\nFIN')
