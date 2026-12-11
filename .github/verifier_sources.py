# Vérification des sources, session du 11/12/2026 à 12h41 (Cartes 1.36, groupe E2) : zonage réglementaire (rouge, bleu) des PPR inondation.
# Ne publie rien : journal du workflow seulement. Lieux publics seulement.
import json, re, urllib.request, urllib.parse, datetime, time
UA = {'User-Agent': 'outils-adu-verification', 'Origin': 'https://seanjohnfuks.github.io'}
def get(u, t=90):
    r = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(r, timeout=t) as f:
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), f.read()
def jget(u, t=90):
    s, ct, cors, b = get(u, t); return json.loads(b.decode('utf-8-sig')), cors
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
POINTS = {'75 Paris quai de la Rapée': (2.3700, 48.8440), '75 Paris Javel': (2.2790, 48.8440),
          '92 Boulogne île Seguin': (2.2370, 48.8240), '92 Villeneuve-la-Garenne': (2.3290, 48.9370),
          '93 L\'Île-Saint-Denis': (2.3400, 48.9370), '93 Noisy-le-Grand bords de Marne': (2.5500, 48.8390),
          '94 Alfortville': (2.4200, 48.8050), '94 Saint-Maur': (2.4920, 48.8000),
          '37 Saint-Pierre-des-Corps': (0.7230, 47.3910), '31 Toulouse Saint-Cyprien': (1.4290, 43.5980),
          '69 Lyon Gerland': (4.8350, 45.7300), '84 Avignon île de la Barthelasse': (4.8000, 43.9600), '45 Orléans Saint-Marceau': (1.9100, 47.8950)}
def carre(p, d=0.004):
    x, y = p; return {'type': 'Polygon', 'coordinates': [[[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d], [x - d, y - d]]]}

print('\n===== 1. GPU (API Carto) : servitudes PM1, assiettes et générateurs, par lieu')
for n, p in POINTS.items():
    for quoi in ('assiette-sup-s', 'generateur-sup-s'):
        try:
            j, cors = jget('https://apicarto.ign.fr/api/gpu/' + quoi + '?categorie=pm1&geom=' + urllib.parse.quote(json.dumps(carre(p))), 60)
            fs = j.get('features', [])
            vals = sorted({(f['properties'].get('typeass') or f['properties'].get('typegen') or '', f['properties'].get('nomass') or f['properties'].get('nomgen') or '') for f in fs})
            print(f'  {n} {quoi} : {len(fs)} objets, CORS {cors}', json.dumps(vals[:8], ensure_ascii=False)[:600])
            if fs: print('    PROPS', json.dumps(fs[0]['properties'], ensure_ascii=False)[:500])
        except Exception as e: print(f'  {n} {quoi} ERREUR', repr(e)[:200])

print('\n===== 2. Géoplateforme WFS : couches dont le nom parle de PPR')
try:
    s, ct, cors, b = get('https://data.geopf.fr/wfs/ows?SERVICE=WFS&REQUEST=GetCapabilities&VERSION=2.0.0', 240)
    t = b.decode('utf-8', 'replace'); noms = re.findall(r'<(?:wfs:)?Name>([^<]+)</(?:wfs:)?Name>', t)
    print('  couches', len(noms), 'CORS', cors)
    pp = [x for x in noms if re.search(r'ppr|pprn|ppri|zone_reg|zonage_reg|inond|risq', x, re.I)]
    print('  PPR et risques :', len(pp)); print('  ', json.dumps(pp[:200], ensure_ascii=False))
except Exception as e: print('  ERREUR', repr(e)[:300])

print('\n===== 3. Géorisques : WMS et WFS, couches PPR')
for u in ('https://www.georisques.gouv.fr/services?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.3.0', 'https://www.georisques.gouv.fr/services?SERVICE=WFS&REQUEST=GetCapabilities&VERSION=2.0.0'):
    try:
        s, ct, cors, b = get(u, 180); t = b.decode('utf-8', 'replace')
        noms = re.findall(r'<(?:wfs:)?Name>([^<]+)</(?:wfs:)?Name>', t)
        print('  ', u[:80], 'HTTP', s, 'CORS', cors, len(noms), 'couches')
        print('   PPR :', json.dumps([x for x in noms if re.search(r'ppr|zonage|regl', x, re.I)][:80], ensure_ascii=False))
    except Exception as e: print('  ERREUR', u[:80], repr(e)[:200])
for n in ('75 Paris quai de la Rapée', '37 Saint-Pierre-des-Corps'):
    x, y = POINTS[n]
    for api in ('ppr', 'gaspar/risques'):
        try:
            j, cors = jget(f'https://georisques.gouv.fr/api/v1/{api}?latlon={x},{y}&rayon=100', 60)
            print(f'  API v1 {api} {n} CORS {cors}', json.dumps(j, ensure_ascii=False)[:900])
        except Exception as e: print(f'  API v1 {api} {n} ERREUR', repr(e)[:200])

print('\n===== 4. data.gouv.fr : jeux du zonage réglementaire des PPR inondation')
vus = set()
for q in ('zonage reglementaire PPRI', 'zone reglementaire PPRN', 'PPRI zonage', 'plan de prevention risque inondation zonage', 'PPRI Seine', 'PPRI Marne', 'PPRI Paris',
          'PPRI Hauts-de-Seine', 'PPRI Seine-Saint-Denis', 'PPRI Val-de-Marne', 'PPRI Loire Tours', 'PPRI Toulouse', 'PPRI Lyon Rhone', 'PPRI Avignon', 'PPRI Orleans', 'N_ZONE_REG_PPRN'):
    try:
        j, cors = jget('https://www.data.gouv.fr/api/1/datasets/?page_size=20&q=' + urllib.parse.quote(q), 60)
        for d in j.get('data', []):
            if d['id'] in vus: continue
            vus.add(d['id'])
            res = [(r.get('format'), (r.get('url') or '')[:160]) for r in d.get('resources', [])][:5]
            print(f"  [{q}] {d['title'][:110]} | {((d.get('organization') or {}).get('name') or '')[:60]} | maj {str(d.get('last_modified'))[:10]} | licence {d.get('license')}")
            for r in res: print('      ', r)
    except Exception as e: print('  ERREUR', q, repr(e)[:200])

print('\n===== 5. Paris Data : PPRI')
try:
    j, cors = jget('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets?limit=20&where=' + urllib.parse.quote('search("PPRI") or search("inondation")'), 60)
    for d in j.get('results', []): print('  ', d.get('dataset_id'), '|', (d.get('metas', {}).get('default', {}).get('title') or '')[:100], '| CORS', cors)
except Exception as e: print('  ERREUR', repr(e)[:200])

print('\n===== 6. Catalogue geo-ide (CSW) : couches N_ZONE_REG_PPR')
for q in ('ZONE_REG_PPRI', 'zonage reglementaire PPRI'):
    try:
        u = ('https://catalogue.geo-ide.developpement-durable.gouv.fr/catalogue/srv/fre/q?_content_type=json&fast=index&from=1&to=60&any=' + urllib.parse.quote(q))
        s, ct, cors, b = get(u, 90); t = b.decode('utf-8', 'replace')
        print('  ', q, 'HTTP', s, ct, len(t)); print('   ', t[:1500].replace('\n', ' '))
    except Exception as e: print('  ERREUR', q, repr(e)[:200])
print('\nFIN')
