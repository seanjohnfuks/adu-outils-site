# Vérification des sources, 11/12/2026 (Cartes 1.36, groupe E2), passe 4 : zonage réglementaire PPRI, couches départementales et Paris.
# Ne publie rien : journal du workflow seulement. Lieux publics seulement.
import json, re, urllib.request, urllib.parse, datetime, html
UA = {'User-Agent': 'outils-adu-verification', 'Origin': 'https://seanjohnfuks.github.io'}
def get(u, t=90):
    r = urllib.request.Request(u, headers=UA)
    with urllib.request.urlopen(r, timeout=t) as f:
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), f.read()
def jget(u, t=90):
    s, ct, cors, b = get(u, t); return json.loads(b.decode('utf-8-sig')), cors
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
def jeux(q, n=40):
    try:
        j, _ = jget(f'https://www.data.gouv.fr/api/1/datasets/?page_size={n}&q=' + urllib.parse.quote(q), 60); return j.get('data', [])
    except Exception as e: print('  ERREUR', q, repr(e)[:120]); return []
def wfs_de(d):
    for r in d.get('resources', []):
        u = r.get('url') or ''
        if (r.get('format') or '').lower() == 'wfs' and 'internet' in u: return u.split('&')[0]
def lire(base, couche, p=None, dd=0.01, n=60):
    u = f'{base}&SERVICE=WFS&VERSION=1.1.0&REQUEST=GetFeature&TYPENAME={urllib.parse.quote(couche)}&SRSNAME=EPSG:4326&MAXFEATURES={n}'
    if p: x, y = p; u += f'&BBOX={y - dd},{x - dd},{y + dd},{x + dd},urn:ogc:def:crs:EPSG::4326'
    s, ct, cors, b = get(u, 150); t = b.decode('utf-8', 'replace')
    membres = re.findall(r'<gml:featureMember>(.*?)</gml:featureMember>', t, re.S)
    return cors, [{k: html.unescape(v) for k, v in re.findall(r'<ms:([A-Za-z0-9_]+)>([^<]{0,160})</ms:\1>', m)} for m in membres], ('' if membres else t[:200])
def montrer(props):
    if not props: return
    print('       champs', list(props[0].keys())[:20])
    for c in ('NOM', 'CODEZONE', 'TYPEREG', 'LIBELLE', 'ZONE', 'ID_GASPAR', 'NOMFIC'):
        if c in props[0]: print(f'       {c} = {sorted({pp.get(c, "") for pp in props})[:25]}'[:600])
CIBLES = [
  ('41', 'Risque - Zonages réglementaires des PPRI en Loir-et-Cher', [(1.3350, 47.5850), (1.0600, 47.7900)]),
  ('2B', 'Zonage réglementaire du Plan de Prévention des Risques d\'Inondations (PPRI) de la Haute-Corse', [(9.4400, 42.6600)]),
  ('73', 'PPRI zonage réglementaire (PPR Inondation de Savoie)', [(5.9200, 45.5700), (5.9100, 45.5900)]),
  ('37', 'Zonages réglementaires du PPRi Val de Cisse approuvé le 16/05/2023', [(0.8600, 47.4200), (0.9300, 47.4300)]),
  ('45', 'Zones réglementées du PPRi de la Loire val d\'Orléans (agglomération orléanaise)', [(1.9100, 47.8950)]),
  ('27', 'Zones réglementées des PPRI de l\'Eure', [(1.1500, 49.0200)]),
  ('86', 'Zones réglementées du PPRI Vallée du Clain', [(0.3400, 46.5800)]),
  ('44', 'PPRI Loire aval dans l’agglomération nantaise : Zones réglementées en Loire-Atlantique', [(-1.5500, 47.2100)]),
  ('91', 'DDT 91 - Zones réglementées du plan de prévention du risque d\'inondation (PPRI) de l\'Yerres.', [(2.5000, 48.7000)]),
  ('91', 'DDT 91 - Zones réglementées du plan de prévention du risque d\'inondation (PPRI) de l\'Essonne', [(2.4500, 48.5300)]),
  ('91', 'DDT 91 - Zones réglementées du plan de prévention du risque d\'inondation (PPRI) de l\'Orge-Sallemouille', [(2.3700, 48.6800)]),
  ('91', 'DDT 91 - Zones réglementées du plan de prévention du risque d\'inondation (PPRI) de l\'Yvette.', [(2.2500, 48.7000)]),
  ('78', 'Zones réglementées du Plan de Prévention des Risques inondation (PPRI) dans le département des Yvelines - Réglementation', [(2.0900, 48.9300)]),
]
print('\n===== A. Couches de zonage réglementaire, au point et sans filtre')
for dep, titre, pts in CIBLES:
    ds = [d for d in jeux(titre) if d['title'].strip() == titre.strip() and wfs_de(d)] or [d for d in jeux(titre) if wfs_de(d) and re.search(r'r[ée]gl', d['title'], re.I)][:1]
    if not ds: print(f'  [{dep}] {titre[:80]} : jeu non trouvé'); continue
    d = ds[0]; base = wfs_de(d)
    try:
        s, ct, cors, b = get(base + '&SERVICE=WFS&REQUEST=GetCapabilities&VERSION=1.1.0', 90)
        noms = re.findall(r'<Name>([^<]+)</Name>', b.decode('utf-8', 'replace'))
        print(f'  [{dep}] {d["title"][:100]} | {(d.get("organization") or {}).get("name","")[:50]} | maj {str(d.get("last_modified"))[:10]} | id {d["id"]}')
        print(f'       wfs {base} | couches {noms[:3]} | CORS {cors}')
        for p in pts + [None]:
            try:
                c2, props, brut = lire(base, noms[0], p)
                print(f'     @ {p or "sans filtre"} : {len(props)} objets {brut[:120]!r}')
                montrer(props)
            except Exception as e: print(f'     @ {p} ERREUR', repr(e)[:150])
    except Exception as e: print(f'  [{dep}] ERREUR', repr(e)[:200])

print('\n===== B. Paris, PLU bioclimatique, secteurs de risque inondation (plub_pprizone)')
B = 'https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/plub_pprizone'
try:
    j, cors = jget(B + '/records?limit=0&group_by=zonage', 60); print('  valeurs de zonage', json.dumps(j, ensure_ascii=False)[:800])
except Exception as e: print('  group_by ERREUR', repr(e)[:150])
try:
    j, cors = jget(B, 60); m = j.get('metas', {}).get('default', {})
    print('  DESCRIPTION', re.sub(r'<[^>]+>', ' ', m.get('description') or '')[:3000])
    print('  MAJ', m.get('modified'), m.get('data_processed'), '| licence', m.get('license'), '| éditeur', m.get('publisher'))
except Exception as e: print('  ERREUR', repr(e)[:150])
for nom, p in (('Rapée', (2.3700, 48.8440)), ('Javel', (2.2790, 48.8440)), ('Bercy quai', (2.3800, 48.8370)), ('Grenelle quai', (2.2860, 48.8500))):
    for w in (f"intersects(geo_shape, geom'POINT({p[0]} {p[1]})')", f"in_bbox(geo_point_2d, {p[1]-0.004}, {p[0]-0.006}, {p[1]+0.004}, {p[0]+0.006})"):
        try:
            j, cors = jget(B + '/records?limit=20&select=zonage,objectid&where=' + urllib.parse.quote(w), 60)
            print(f'  {nom} {w[:30]} total {j.get("total_count")}', sorted({r.get('zonage') for r in j.get('results', [])}))
        except Exception as e: print(f'  {nom} ERREUR', repr(e)[:150])
try:
    s, ct, cors, b = get(B + '/exports/geojson?limit=3', 60); print('  export geojson CORS', cors, b[:400])
except Exception as e: print('  export ERREUR', repr(e)[:150])

print('\n===== C. DRIEAT Île-de-France : jeux PPR sur data.gouv (organisation DRIEE Île-de-France et recherches)')
try:
    for page in (1, 2, 3):
        j, _ = jget(f'https://www.data.gouv.fr/api/1/organizations/5891a9ee88ee384c909b81a4/datasets/?page_size=100&page={page}', 60)
        for d in j.get('data', []):
            if re.search(r'PPR|inond|risque|crue', d['title'], re.I): print('    ', d['title'][:120], '| maj', str(d.get('last_modified'))[:10], '| wfs', wfs_de(d))
        if not j.get('next_page'): break
except Exception as e: print('  ERREUR', repr(e)[:150])
for q in ('PPRI 92', 'PPRI 93', 'PPRI 94', 'PPRI Seine Hauts-de-Seine zonage', 'PPRI Marne Seine Val-de-Marne', 'PPRI Seine Seine-Saint-Denis', 'plan de prévention du risque inondation Seine Paris'):
    for d in jeux(q, 20):
        o = (d.get('organization') or {}).get('name', '')
        if re.search(r'Seine|Marne|Paris|DRIE|Île-de-France|Ile-de-France', d['title'] + o): print(f'  [{q}] {d["title"][:100]} | {o[:50]} | wfs {bool(wfs_de(d))}')
print('\nFIN')
