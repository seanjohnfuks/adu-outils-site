# Vérification des sources, 11/12/2026 : Mélodi (TIME_PERIOD répété, maxResult), geo.api par département, DVF Cerema (500 m, pages, types).
import json, urllib.request, datetime, math
def get(u, t=120):
    r = urllib.request.Request(u, headers={'User-Agent': 'outils-adu-verification', 'Origin': 'null', 'Accept': 'application/json'})
    with urllib.request.urlopen(r, timeout=t) as f: return f.status, f.headers.get('Access-Control-Allow-Origin'), f.read()
def essai(nom, u):
    try: s, c, b = get(u); print(f'  {nom} : HTTP {s} CORS {c} {len(b)} o'); return json.loads(b)
    except Exception as e:
        bb = ''
        try: bb = e.read()[:300].decode()
        except Exception: pass
        print(f'  {nom} ERREUR {e!r} {bb}'[:400])
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
M = 'https://api.insee.fr/melodi/data/'
ee = '93006/93008/93010/93045/93048/93053/93055/93061/93063'.split('/')
j = essai('historiques EE TIME_PERIOD répété', M + 'DS_POPULATIONS_HISTORIQUES?' + '&'.join('GEO=COM-' + c for c in ee) + '&POPREF_MEASURE=PMUN&TIME_PERIOD=2012&TIME_PERIOD=2023')
if j: o = j['observations']; print('    obs', len(o), sorted(set(x['dimensions']['TIME_PERIOD'] for x in o)), sum(x['measures']['OBS_VALUE_NIVEAU'].get('value', 0) for x in o if x['dimensions']['TIME_PERIOD'] == '2023'), 'paging', j.get('paging'))
j = essai('historiques EE sans filtre, maxResult défaut', M + 'DS_POPULATIONS_HISTORIQUES?' + '&'.join('GEO=COM-' + c for c in ee) + '&POPREF_MEASURE=PMUN')
if j: print('    obs', len(j['observations']), 'paging', j.get('paging'))
j = essai('logements EE 211 et _T', M + 'DS_RP_LOGEMENT_PRINC?' + '&'.join('GEO=COM-' + c for c in ee) + '&OCS=DW_MAIN&TSH=_T&TSH=211&CARS=_T&BUILD_END=_T&NRG_SRC=_T&TDW=_T&CARPARK=_T&NOR=_T&L_STAY=_T&TIME_PERIOD=2023&RP_MEASURE=DWELLINGS&RP_MEASURE=DWELLINGS_POPSIZE&maxResult=1000')
if j: print('    obs', len(j['observations']), 'paging', j.get('paging'))
mgp = essai('MGP membres (Admin Express)', 'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&TYPENAMES=ADMINEXPRESS-COG.LATEST:epci&CQL_FILTER=code_siren=%27200054781%27&PROPERTYNAME=code_siren,codes_insee_des_communes_membres')
if mgp:
    m = mgp['features'][0]['properties']['codes_insee_des_communes_membres'].split('/'); print('    membres', len(m))
    u = M + 'DS_POPULATIONS_REFERENCE?' + '&'.join('GEO=COM-' + c for c in m) + '&POPREF_MEASURE=PMUN'; print('    longueur URL', len(u))
    j = essai('MGP population par communes', u)
    if j: o = j['observations']; print('    obs', len(o), 'somme', sum(x['measures']['OBS_VALUE_NIVEAU'].get('value', 0) for x in o), 'paging', j.get('paging'))
    j = essai('MGP historiques 2012 et 2023', M + 'DS_POPULATIONS_HISTORIQUES?' + '&'.join('GEO=COM-' + c for c in m) + '&POPREF_MEASURE=PMUN&TIME_PERIOD=2012&TIME_PERIOD=2023&maxResult=1000')
    if j: print('    obs', len(j['observations']), 'paging', j.get('paging'))
j = essai('geo.api communes du 93', 'https://geo.api.gouv.fr/departements/93/communes?fields=code,surface,population&format=json')
if j: print('    ', len(j), j[:2])
C = 'https://apidf-preprod.cerema.fr/dvf_opendata/geomutations/'
x, y = 2.4440, 48.8600; dx, dy = 500 / (111320 * math.cos(math.radians(y))), 500 / 110574
u = C + f'?in_bbox={x-dx:.6f},{y-dy:.6f},{x+dx:.6f},{y+dy:.6f}&anneemut_min=2023&page_size=500'
n = 0; vus = {}; ex = {}
while u and n < 6:
    j = essai(f'Cerema page {n+1}', u); n += 1
    if not j: break
    if n == 1: print('    count', j['count'])
    for f in j['features']:
        p = f['properties']; k = (p['codtypbien'], p['libtypbien'], p['vefa']); vus[k] = vus.get(k, 0) + 1
        if k not in ex: ex[k] = (p['nblocmut'], p['sbati'], p['valeurfonc'], p['l_idlocmut'][:3])
    u = j.get('next'); u = u.replace('http://', 'https://') if u else None
for k, v in sorted(vus.items(), key=lambda a: -a[1]): print('    ', k, v, ex[k])
print('\nFIN')
