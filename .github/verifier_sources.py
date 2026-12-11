# Vérification des sources, 11/12/2026 : Mélodi (filtres exacts pour la Fiche du site), Admin Express CARTO (population EPCI), Géorisques GASPAR.
import json, urllib.request, urllib.parse, datetime
def get(u, t=120):
    r = urllib.request.Request(u, headers={'User-Agent': 'outils-adu-verification', 'Origin': 'null', 'Accept': 'application/json'})
    with urllib.request.urlopen(r, timeout=t) as f: return f.status, f.headers.get('Access-Control-Allow-Origin'), f.read()
def obs(nom, u):
    try:
        s, c, b = get(u); j = json.loads(b); o = j.get('observations', [])
        print(f'  {nom} : HTTP {s} CORS {c} {len(o)} obs')
        for x in o[:12]: print('    ', json.dumps(x['dimensions'], ensure_ascii=False), json.dumps(x['measures'], ensure_ascii=False), json.dumps(x.get('attributes', {})))
    except Exception as e:
        bb = ''
        try: bb = e.read()[:200].decode()
        except Exception: pass
        print(f'  {nom} ERREUR {e!r} {bb}'[:300])
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
M = 'https://api.insee.fr/melodi/data/'
T = '&CARS=_T&BUILD_END=_T&NRG_SRC=_T&TDW=_T&CARPARK=_T&NOR=_T&L_STAY=_T'
for g in ('COM-93048', 'EPCI-200054781', 'COM-41018', 'EPCI-200030385'):
    obs(f'logements {g} TSH=_T', M + f'DS_RP_LOGEMENT_PRINC?GEO={g}&OCS=DW_MAIN&TSH=_T{T}&maxResult=50')
    obs(f'logements {g} TSH=211', M + f'DS_RP_LOGEMENT_PRINC?GEO={g}&OCS=DW_MAIN&TSH=211{T}&maxResult=50')
    obs(f'filosofi {g}', M + f'DS_FILOSOFI_CC?GEO={g}&FILOSOFI_MEASURE=MED_SL&FILOSOFI_MEASURE=PR_MD60&maxResult=20')
obs('populations COM 93048 PMUN', M + 'DS_POPULATIONS_REFERENCE?GEO=COM-93048&POPREF_MEASURE=PMUN')
obs('historiques COM 93048 PMUN', M + 'DS_POPULATIONS_HISTORIQUES?GEO=COM-93048&POPREF_MEASURE=PMUN&maxResult=30')
obs('populations deux communes (GEO répété)', M + 'DS_POPULATIONS_REFERENCE?GEO=COM-93048&GEO=COM-93006&POPREF_MEASURE=PMUN')
obs('populations petite commune 41001', M + 'DS_POPULATIONS_REFERENCE?GEO=COM-41001&POPREF_MEASURE=PMUN')
obs('filosofi petite commune 41001', M + 'DS_FILOSOFI_CC?GEO=COM-41001&FILOSOFI_MEASURE=MED_SL&FILOSOFI_MEASURE=PR_MD60')
obs('logements arrondissement ARM-75112', M + f'DS_RP_LOGEMENT_PRINC?GEO=ARM-75112&OCS=DW_MAIN&TSH=_T{T}&maxResult=50')
obs('populations COM-75056', M + 'DS_POPULATIONS_REFERENCE?GEO=COM-75056&POPREF_MEASURE=PMUN')
W = 'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&TYPENAMES='
for c in ('ADMINEXPRESS-COG-CARTO.LATEST:epci',):
    try:
        s, cc, b = get(W + c + '&BBOX=48.8595,2.4435,48.8605,2.4445,urn:ogc:def:crs:EPSG::4326'); j = json.loads(b)
        for f in j['features']: p = f['properties']; p.pop('codes_insee_des_communes_membres', None); print('  ', c, json.dumps(p, ensure_ascii=False)[:400])
    except Exception as e: print('  ', c, 'ERREUR', repr(e)[:200])
for u in ('https://geo.api.gouv.fr/communes/93006?fields=nom,population', 'https://georisques.gouv.fr/api/v1/gaspar/risques?latlon=2.444,48.86&page=1&page_size=10'):
    try: s, c, b = get(u); print('  ', u[:60], s, c, b[:900].decode('utf-8', 'replace'))
    except Exception as e: print('  ', u[:60], 'ERREUR', repr(e)[:200])
print('\nFIN')
