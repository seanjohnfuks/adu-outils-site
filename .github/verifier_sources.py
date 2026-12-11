# Vérification des sources, 11/12/2026 (Cartes 1.37 et 1.38) : EPT dans Mélodi, SRU, CORS de DVF, API DVF du Cerema, contours IRIS.
import json, re, urllib.request, urllib.parse, datetime, gzip
def get(u, t=90, origin='null'):
    r = urllib.request.Request(u, headers={'User-Agent': 'outils-adu-verification', 'Origin': origin, 'Accept': '*/*'})
    with urllib.request.urlopen(r, timeout=t) as f:
        b = f.read()
        if f.headers.get('Content-Encoding') == 'gzip': b = gzip.decompress(b)
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), b
def essai(nom, u, n=1500, t=90, origin='null'):
    try:
        s, ct, cors, b = get(u, t, origin); print(f'  {nom} : HTTP {s} {ct[:40]} CORS({origin[:12]}) {cors} {len(b)} o'); print('    ', b[:n].decode('utf-8', 'replace').replace('\n', ' ')); return b
    except Exception as e:
        body = ''
        try: body = e.read()[:300].decode('utf-8', 'replace')
        except Exception: pass
        print(f'  {nom} ERREUR {e!r}'[:200], body)
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
print('\n===== 1. Mélodi : niveaux géographiques et EPT')
M = 'https://api.insee.fr/melodi'
for ds in ('DS_RP_LOGEMENT_PRINC', 'DS_FILOSOFI_CC', 'DS_POPULATIONS_REFERENCE'):
    try:
        s, ct, cors, b = get(f'{M}/range/{ds}', 240); j = json.loads(b)
        for c in j.get('range', []):
            if c['concept']['code'] != 'GEO': continue
            types = {}
            for v in c['values']: types.setdefault(v['type']['code'], []).append(v)
            print(f'  {ds} types', {k: len(v) for k, v in types.items()})
            for k, vs in types.items():
                if k not in ('COM', 'ARR', 'IRIS', 'CANT', 'CV'): print(f'    {k} ex.', [(v['id'], v['label'].get('fr')) for v in vs[:3]])
            hits = [(v['id'], v['label'].get('fr')) for v in c['values'] if re.search(r'Est Ensemble|Paris Ouest|Grand.Orly|Plaine Commune|Boucle Nord', v['label'].get('fr') or '')]
            print('    EPT trouvés', hits[:10])
    except Exception as e: print('  ERREUR', ds, repr(e)[:200])
for geo in ('EPT-200057875', 'NAT-200057875', 'ZE-1109', 'T8'):
    essai(f'FILOSOFI {geo}', f'{M}/data/DS_FILOSOFI_CC?GEO={geo}&FILOSOFI_MEASURE=MED_SL', 600)
print('\n===== 2. SRU')
for q in ('SRU', 'logements sociaux SRU', 'article 55 SRU', 'inventaire logements sociaux', 'taux de logements sociaux', 'RPLS SRU communes déficitaires', 'bilan SRU'):
    try:
        s, ct, cors, b = get('https://www.data.gouv.fr/api/1/datasets/?page_size=10&q=' + urllib.parse.quote(q), origin='https://x'); j = json.loads(b)
        print(f'  [{q}] total {j.get("total")}')
        for d in j['data']:
            print(f"    {d['title'][:110]} | {(d.get('organization') or {}).get('name','')[:50]} | maj {str(d.get('last_modified'))[:10]} | id {d['id']}")
            for r in d.get('resources', [])[:3]: print('        ', r.get('format'), (r.get('title') or '')[:60], (r.get('url') or '')[:160])
    except Exception as e: print('  ERREUR', q, repr(e)[:150])
print('\n===== 3. DVF : CORS et API du Cerema')
for o in ('null', 'https://seanjohnfuks.github.io'):
    essai('geo-dvf 2025 93048', 'https://files.data.gouv.fr/geo-dvf/latest/csv/2025/communes/93/93048.csv', 200, 120, o)
essai('Cerema dvf_opendata mutations', 'https://apidf-preprod.cerema.fr/dvf_opendata/mutations/?code_insee=93048&anneemut_min=2023&page_size=2', 3000, 120)
essai('Cerema dvf_opendata geomutations', 'https://apidf-preprod.cerema.fr/dvf_opendata/geomutations/?code_insee=93048&anneemut_min=2024&page_size=2', 3000, 120)
essai('Cerema indicateurs', 'https://apidf-preprod.cerema.fr/indicateurs/dv3f/prix/annuel/?code_insee=93048', 1500, 120)
print('\n===== 4. Contours IRIS (Géoplateforme)')
try:
    s, ct, cors, b = get('https://data.geopf.fr/wfs/ows?SERVICE=WFS&REQUEST=GetCapabilities&VERSION=2.0.0', 240); noms = re.findall(r'<(?:wfs:)?Name>([^<]+)</(?:wfs:)?Name>', b.decode('utf-8', 'replace'))
    iris = [n for n in noms if re.search(r'iris', n, re.I)]; print('  couches IRIS', iris)
    for n in iris[:3]:
        essai(n, f'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES={n}&COUNT=2&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&BBOX=48.855,2.435,48.865,2.45,urn:ogc:def:crs:EPSG::4326', 1500)
except Exception as e: print('  ERREUR', repr(e)[:200])
print('\nFIN')
