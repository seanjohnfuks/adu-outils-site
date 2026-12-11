# Vérification des sources, 11/12/2026 (Cartes 1.36, groupe E2), passe 2 : zonage réglementaire des PPR inondation, services WFS des DDT (geo-ide) et Paris.
# Ne publie rien : journal du workflow seulement. Lieux publics seulement.
import json, re, urllib.request, urllib.parse, datetime
UA = {'User-Agent': 'outils-adu-verification', 'Origin': 'https://seanjohnfuks.github.io'}
def get(u, t=90):
    r = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(r, timeout=t) as f:
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), f.read()
def jget(u, t=90):
    s, ct, cors, b = get(u, t); return json.loads(b.decode('utf-8-sig')), cors
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
POINTS = {'75': [(2.3700, 48.8440), (2.2790, 48.8440)], '92': [(2.2370, 48.8240), (2.3290, 48.9370)], '93': [(2.3400, 48.9370), (2.5500, 48.8390)],
          '94': [(2.4200, 48.8050), (2.4920, 48.8000)], '37': [(0.7230, 47.3910)], '31': [(1.4290, 43.5980)], '69': [(4.8350, 45.7300)],
          '84': [(4.8000, 43.9600)], '45': [(1.9100, 47.8950)], '77': [(2.6560, 48.5400)], '95': [(2.2480, 48.9450)], '91': [(2.4200, 48.7000)], '78': [(2.0900, 48.9300)]}
ORG = {"Val-d'Oise": '95', 'Essonne': '91', 'Seine-et-Marne': '77', 'Yvelines': '78', "Indre-et-Loire": '37', 'Loiret': '45', 'Haute-Garonne': '31', 'Rhône': '69', 'Vaucluse': '84'}
def dep_de(org, titre):
    for k, v in ORG.items():
        if k in org: return v
    if 'DRIEAT' in org or 'Île-de-France' in org or 'Ile-de-France' in org:
        for d in ('75', '92', '93', '94'):
            if d in titre: return d
        return '75'
    return None

print('\n===== A. data.gouv.fr : organisations DRIEAT, DDT et jeux de zonage réglementaire')
for q in ('DRIEAT', 'DRIEA', 'Préfecture de police', 'DDT Haute-Garonne', 'DDT Rhône', 'DDT Vaucluse'):
    try:
        j, _ = jget('https://www.data.gouv.fr/api/1/organizations/?page_size=5&q=' + urllib.parse.quote(q), 60)
        for o in j.get('data', []): print(f"  org [{q}] {o['name'][:90]} | id {o['id']} | jeux {o.get('metrics', {}).get('datasets')}")
    except Exception as e: print('  ERREUR', q, repr(e)[:200])
jeux = {}
for q in ('zones réglementées PPRI', 'zonage réglementaire PPRI', 'zone réglementaire PPRI', 'PPRI Seine Paris', 'PPRI Hauts-de-Seine', 'PPRI Seine-Saint-Denis', 'PPRI Val-de-Marne',
          'PPRI Marne Val-de-Marne', 'DRIEAT PPRI', 'PPRI petite couronne', 'N_ZONE_REG_PPRN_S_075', 'N_ZONE_REG_PPRN_S_092', 'N_ZONE_REG_PPRN_S_093', 'N_ZONE_REG_PPRN_S_094',
          'zonage réglementaire PPRI Garonne Toulouse', 'zonage réglementaire PPRNi Rhône Saône', 'zonage réglementaire PPRI Rhône Vaucluse', 'zones réglementées Val de Tours',
          'zones réglementées PPRi Loire Orléans', 'N_ZONE_REG_PPRN_S_031', 'N_ZONE_REG_PPRN_S_069', 'N_ZONE_REG_PPRN_S_084', 'N_ZONE_REG_PPRN_S_037', 'N_ZONE_REG_PPRN_S_045'):
    for page in (1, 2):
        try:
            j, _ = jget(f'https://www.data.gouv.fr/api/1/datasets/?page_size=40&page={page}&q=' + urllib.parse.quote(q), 60)
            for d in j.get('data', []):
                org = (d.get('organization') or {}).get('name') or ''
                t = d['title']
                if d['id'] in jeux: continue
                if not re.search(r'r[ée]gl', t, re.I): continue
                wfs = [r.get('url') for r in d.get('resources', []) if (r.get('format') or '').lower() == 'wfs' and 'internet' in (r.get('url') or '')]
                jeux[d['id']] = (t, org, str(d.get('last_modified'))[:10], wfs[:1], q)
        except Exception as e: print('  ERREUR', q, repr(e)[:200])
for i, (t, org, maj, wfs, q) in jeux.items(): print(f'  [{q}] {t[:120]} | {org[:70]} | maj {maj} | wfs {bool(wfs)}')

print('\n===== B. WFS des jeux trouvés : couche, champs, valeurs au point du département')
def carre(p, d=0.01):
    x, y = p; return f'{y - d},{x - d},{y + d},{x + d}'
for i, (t, org, maj, wfs, q) in jeux.items():
    dep = dep_de(org, t)
    if not wfs or dep not in POINTS: continue
    base = wfs[0].split('&')[0]
    try:
        s, ct, cors, b = get(base + '&SERVICE=WFS&REQUEST=GetCapabilities&VERSION=2.0.0', 90)
        tx = b.decode('utf-8', 'replace'); noms = re.findall(r'<(?:wfs:)?Name>([^<]+)</(?:wfs:)?Name>', tx)
        print(f'  -- {dep} {t[:100]} | CORS caps {cors} | couches {noms[:4]}')
        for n in noms[:2]:
            for p in POINTS[dep]:
                u = base + '&SERVICE=WFS&REQUEST=GetFeature&VERSION=2.0.0&TYPENAMES=' + urllib.parse.quote(n) + '&COUNT=30&OUTPUTFORMAT=' + urllib.parse.quote('application/json; subtype=geojson') + '&SRSNAME=EPSG:4326&BBOX=' + carre(p) + ',urn:ogc:def:crs:EPSG::4326'
                try:
                    s2, ct2, cors2, b2 = get(u, 90)
                    jj = json.loads(b2.decode('utf-8-sig')); fs = jj.get('features', [])
                    print(f'     {n} @ {p} : {len(fs)} objets CORS {cors2}')
                    if fs:
                        cles = list(fs[0]['properties'].keys()); print('       champs', cles[:30])
                        for c in cles:
                            v = sorted({str(f['properties'].get(c)) for f in fs})
                            if len(v) <= 12: print(f'       {c} = {v}'[:300])
                except Exception as e: print(f'     {n} @ {p} ERREUR', repr(e)[:200], b2[:200] if 'b2' in dir() else '')
    except Exception as e: print(f'  -- {dep} {t[:80]} ERREUR', repr(e)[:200])

print('\n===== C. Paris Data plub_pprizone (PLU bioclimatique, secteurs de risque inondation)')
for p in POINTS['75']:
    try:
        w = f"intersects(geo_shape, geom'POINT({p[0]} {p[1]})')"
        j, cors = jget('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/plub_pprizone/records?limit=5&where=' + urllib.parse.quote(w), 60)
        print('  ', p, 'CORS', cors, 'total', j.get('total_count'))
        for r in j.get('results', []): print('    ', json.dumps({k: v for k, v in r.items() if k != 'geo_shape'}, ensure_ascii=False)[:500])
    except Exception as e: print('  ERREUR', repr(e)[:300])
try:
    j, cors = jget('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/plub_pprizone', 60)
    print('  META', json.dumps(j.get('metas', {}).get('default', {}), ensure_ascii=False)[:1200])
    j, cors = jget('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/plub_pprizone/records?limit=0&group_by=' + urllib.parse.quote('libelle'), 60)
    print('  GROUP', json.dumps(j, ensure_ascii=False)[:800])
except Exception as e: print('  ERREUR', repr(e)[:300])
print('\nFIN')
