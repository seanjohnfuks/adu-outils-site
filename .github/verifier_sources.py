# Vérification des sources, 11/12/2026 (Cartes 1.36, groupe E2), passe 3 : zonage réglementaire PPRI, WFS geo-ide en GML 1.1.0, Paris, départements de petite couronne.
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
GI = 'https://ogc.geo-ide.developpement-durable.gouv.fr/wxs?map=/opt/data/stack/mapfiles/1.4/'
def jeux(q, n=40):
    try:
        j, _ = jget(f'https://www.data.gouv.fr/api/1/datasets/?page_size={n}&q=' + urllib.parse.quote(q), 60); return j.get('data', [])
    except Exception as e: print('  ERREUR', q, repr(e)[:120]); return []
def wfs_de(d):
    for r in d.get('resources', []):
        u = r.get('url') or ''
        if (r.get('format') or '').lower() == 'wfs' and 'internet' in u: return u.split('&')[0]
def lire_gml(base, couche, p, dd=0.01):
    x, y = p; bb = f'{y - dd},{x - dd},{y + dd},{x + dd},urn:ogc:def:crs:EPSG::4326'
    u = f'{base}&SERVICE=WFS&VERSION=1.1.0&REQUEST=GetFeature&TYPENAME={urllib.parse.quote(couche)}&SRSNAME=EPSG:4326&MAXFEATURES=40&BBOX={bb}'
    s, ct, cors, b = get(u, 120); t = b.decode('utf-8', 'replace')
    membres = re.findall(r'<gml:featureMember>(.*?)</gml:featureMember>', t, re.S)
    props = []
    for m in membres:
        props.append({k: v for k, v in re.findall(r'<ms:([A-Za-z0-9_]+)>([^<]{0,120})</ms:\1>', m)})
    return cors, props, t[:300] if not membres else ''
POINTS = {'45': [(1.9100, 47.8950), (1.9050, 47.8930)], '37': [(0.7230, 47.3910), (0.7600, 47.4100)], '77': [(2.6560, 48.5400), (2.7000, 48.4100)],
          '91': [(2.4200, 48.7000), (2.4400, 48.6300)], '78': [(2.0900, 48.9300), (1.7200, 48.9900)], '95': [(2.2480, 48.9450)],
          '31': [(1.4290, 43.5980)], '69': [(4.8350, 45.7300)], '84': [(4.8000, 43.9600), (4.8100, 43.9500)], '75': [(2.3700, 48.8440), (2.2790, 48.8440)]}
print('\n===== A. Zones réglementées PPRI des DDT (geo-ide), GML 1.1.0, au point')
cibles = [('45', 'Zones réglementées du PPRi de la Loire val d\'Orléans'), ('37', 'zonage réglementaire PPRi Loire Val de Tours Luynes'), ('37', 'Zonages réglementaires du PPRi Val de Cisse'),
          ('77', 'Zones réglementées des Plans de Prévention des Risques Inondation (PPRI) du département de Seine-et-Marne'), ('91', 'DDT 91 Zones réglementées PPRI de la Seine'),
          ('78', 'Zones réglementées PPRI vallée de la Seine et de l\'Oise Yvelines'), ('95', 'PPRI Seine (Zone réglementée) Val-d\'Oise'),
          ('31', 'zonage réglementaire PPRN Toulouse'), ('31', 'PPRI Garonne Toulouse zonage'), ('69', 'zonage réglementaire PPRNi Lyon'), ('69', 'PPRNi Rhône Saône Grand Lyon zonage'),
          ('84', 'zonage réglementaire PPRI Rhône Avignon'), ('84', 'PPRI Vaucluse zonage réglementaire')]
for dep, q in cibles:
    ds = [d for d in jeux(q) if re.search(r'r[ée]gl', d['title'], re.I) and wfs_de(d)]
    print(f'  [{dep}] « {q} » : {len(ds)} jeux avec WFS', [d['title'][:70] for d in ds[:6]])
    for d in ds[:3]:
        base = wfs_de(d)
        try:
            s, ct, cors, b = get(base + '&SERVICE=WFS&REQUEST=GetCapabilities&VERSION=1.1.0', 90)
            noms = re.findall(r'<Name>([^<]+)</Name>', b.decode('utf-8', 'replace'))
            print(f'    -- {d["title"][:90]} | {(d.get("organization") or {}).get("name","")[:50]} | maj {str(d.get("last_modified"))[:10]} | couches {noms[:3]}')
            print(f'       wfs {base}')
            for p in POINTS.get(dep, []):
                cors2, props, brut = lire_gml(base, noms[0], p)
                print(f'       @ {p} : {len(props)} objets, CORS {cors2} {brut}')
                if props:
                    print('       champs', list(props[0].keys())[:25])
                    for c in props[0]:
                        v = sorted({pp.get(c, '') for pp in props})
                        if len(v) <= 15: print(f'       {c} = {v}'[:400])
        except Exception as e: print('    ERREUR', d['title'][:60], repr(e)[:200])

print('\n===== B. Paris Data plub_pprizone')
try:
    j, cors = jget('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/plub_pprizone/records?limit=3', 60)
    print('  total', j.get('total_count'), 'CORS', cors)
    for r in j.get('results', []): print('    ', json.dumps({k: (v if k not in ('geo_shape',) else '…') for k, v in r.items()}, ensure_ascii=False)[:600])
    j, cors = jget('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/plub_pprizone', 60)
    print('  CHAMPS', [(f.get('name'), f.get('type')) for f in j.get('fields', [])])
    print('  META', json.dumps(j.get('metas', {}).get('default', {}), ensure_ascii=False)[:2500])
except Exception as e: print('  ERREUR', repr(e)[:300])
for ds in ('plub_pprizone',):
    for p in POINTS['75']:
        for champ in ('geo_shape', 'geom', 'shape'):
            try:
                w = f"intersects({champ}, geom'POINT({p[0]} {p[1]})')"
                j, cors = jget(f'https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/{ds}/records?limit=5&where=' + urllib.parse.quote(w), 60)
                print('  ', p, champ, 'total', j.get('total_count'), [json.dumps({k: v for k, v in r.items() if 'geo' not in k}, ensure_ascii=False)[:300] for r in j.get('results', [])])
                break
            except Exception as e: print('  ', p, champ, 'ERREUR', repr(e)[:120])
try:
    j, cors = jget('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets?limit=40&where=' + urllib.parse.quote('search("PPRI") or search("inondation") or search("risque")'), 60)
    for d in j.get('results', []): print('  jeu', d.get('dataset_id'), '|', (d.get('metas', {}).get('default', {}).get('title') or '')[:100])
except Exception as e: print('  ERREUR', repr(e)[:200])

print('\n===== C. Portails des départements de petite couronne et DRIEAT')
for nom, u in (('92 Hauts-de-Seine', 'https://opendata.hauts-de-seine.fr/api/explore/v2.1/catalog/datasets?limit=20&where=' + urllib.parse.quote('search("inondation") or search("PPRI")')),
               ('93 Seine-Saint-Denis', 'https://data.seine-saint-denis.fr/api/explore/v2.1/catalog/datasets?limit=20&where=' + urllib.parse.quote('search("inondation") or search("PPRI")')),
               ('94 Val-de-Marne', 'https://data.valdemarne.fr/api/explore/v2.1/catalog/datasets?limit=20&where=' + urllib.parse.quote('search("inondation") or search("PPRI")')),
               ('IDF Région', 'https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets?limit=30&where=' + urllib.parse.quote('search("PPRI") or search("inondation")')),
               ('Métropole du Grand Paris', 'https://data.metropolegrandparis.fr/api/explore/v2.1/catalog/datasets?limit=20&where=' + urllib.parse.quote('search("inondation")'))):
    try:
        j, cors = jget(u, 60)
        print(f'  {nom} CORS {cors} total {j.get("total_count")}')
        for d in j.get('results', []): print('    ', d.get('dataset_id'), '|', (d.get('metas', {}).get('default', {}).get('title') or '')[:110], '|', (d.get('metas', {}).get('default', {}).get('publisher') or '')[:50])
    except Exception as e: print(f'  {nom} ERREUR', repr(e)[:200])
for q in ('Direction régionale et interdépartementale de l\'environnement', 'DRIEAT', 'DRIEE Ile-de-France', 'Préfecture de la région Île-de-France'):
    try:
        j, _ = jget('https://www.data.gouv.fr/api/1/organizations/?page_size=5&q=' + urllib.parse.quote(q), 60)
        for o in j.get('data', []):
            print(f"  org « {q} » {o['name'][:90]} | {o['id']}")
            j2, _ = jget(f"https://www.data.gouv.fr/api/1/organizations/{o['id']}/datasets/?page_size=100", 60)
            for d in j2.get('data', []):
                if re.search(r'PPR|inond', d['title'], re.I): print('      ', d['title'][:120], '| maj', str(d.get('last_modified'))[:10], '| wfs', wfs_de(d))
    except Exception as e: print('  ERREUR', q, repr(e)[:150])
print('\nFIN')
