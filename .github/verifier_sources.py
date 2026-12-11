# Vérification des sources, 11/12/2026 (Cartes 1.37, groupe E3, Fiche du site) : geo.api, INSEE Mélodi (commune, EPT, EPCI), SRU, DVF.
import json, re, urllib.request, urllib.parse, datetime, gzip
UA = {'User-Agent': 'outils-adu-verification', 'Origin': 'null', 'Accept': 'application/json'}
def get(u, t=90, ua=UA):
    r = urllib.request.Request(u, headers=ua)
    with urllib.request.urlopen(r, timeout=t) as f:
        b = f.read()
        if f.headers.get('Content-Encoding') == 'gzip': b = gzip.decompress(b)
        return f.status, f.headers.get('Content-Type', ''), f.headers.get('Access-Control-Allow-Origin'), b
def essai(nom, u, n=1500, t=90):
    try:
        s, ct, cors, b = get(u, t); print(f'  {nom} : HTTP {s} {ct[:40]} CORS {cors} {len(b)} o'); print('    ', b[:n].decode('utf-8', 'replace').replace('\n', ' ')); return b
    except Exception as e:
        body = ''
        try: body = e.read()[:300].decode('utf-8', 'replace')
        except Exception: pass
        print(f'  {nom} ERREUR {e!r}'[:200], body)
print('Date', datetime.datetime.now(datetime.UTC).isoformat())
print('\n===== 1. geo.api.gouv.fr')
for nom, (x, y) in (('Montreuil', (2.4440, 48.8600)), ('Blois', (1.3350, 47.5850)), ('Aubagne', (5.5700, 43.2930))):
    essai(nom, f'https://geo.api.gouv.fr/communes?lat={y}&lon={x}&fields=nom,code,population,surface,codeEpci,epci,departement,codesPostaux&format=json', 800)
essai('epci 200054781 (MGP)', 'https://geo.api.gouv.fr/epcis/200054781?fields=nom,code,population', 500)
print('\n===== 2. INSEE Mélodi')
M = 'https://api.insee.fr/melodi'
essai('catalogue', M + '/catalog/all', 600, 120)
for ds in ('DS_POPULATIONS_REFERENCE', 'DS_POPULATIONS_HISTORIQUES', 'DS_RP_LOGEMENT_PRINC', 'DS_FILOSOFI_CC'):
    for geo in ('COM-93048', 'EPT-200057875', 'EPCI-200057875', 'EPT-T8', 'EPCI-200054781', 'COM-41018', 'EPCI-244100798'):
        essai(f'{ds} {geo}', f'{M}/data/{ds}?GEO={geo}&maxResult=5', 900)
for ds, q in (('DS_POPULATIONS_REFERENCE', 'GEO=COM-93048&POPREF_MEASURE=PMUN'), ('DS_POPULATIONS_HISTORIQUES', 'GEO=COM-93048&POPREF_MEASURE=PMUN'),
              ('DS_RP_LOGEMENT_PRINC', 'GEO=COM-93048&OCS=DW_MAIN&RP_MEASURE=DWELLINGS'), ('DS_RP_LOGEMENT_PRINC', 'GEO=COM-93048&OCS=DW_MAIN&RP_MEASURE=DWELLINGS_POPSIZE'),
              ('DS_FILOSOFI_CC', 'GEO=COM-93048&FILOSOFI_MEASURE=MED_SL'), ('DS_FILOSOFI_CC', 'GEO=COM-93048&FILOSOFI_MEASURE=PR_MD60')):
    essai(f'{ds} {q}', f'{M}/data/{ds}?{q}&maxResult=40', 4000)
essai('nomenclature TSH', M + '/catalog/codes/CL_TSH', 2000)
essai('catalogue DS_RP_LOGEMENT_PRINC', M + '/catalog/DS_RP_LOGEMENT_PRINC', 4000)
essai('niveaux géographiques DS_POPULATIONS_REFERENCE', M + '/range/DS_POPULATIONS_REFERENCE', 3000)
print('\n===== 3. SRU sur data.gouv.fr')
for q in ('inventaire SRU logements sociaux', 'loi SRU taux logements sociaux communes', 'SRU article 55 bilan triennal', 'inventaire des logements locatifs sociaux SRU'):
    try:
        s, ct, cors, b = get('https://www.data.gouv.fr/api/1/datasets/?page_size=8&q=' + urllib.parse.quote(q)); j = json.loads(b)
        for d in j['data']:
            print(f"  [{q}] {d['title'][:110]} | {(d.get('organization') or {}).get('name','')[:50]} | maj {str(d.get('last_modified'))[:10]} | id {d['id']}")
            for r in d.get('resources', [])[:4]: print('      ', r.get('format'), r.get('title', '')[:60], (r.get('url') or '')[:150])
    except Exception as e: print('  ERREUR', repr(e)[:150])
print('\n===== 4. DVF')
for an in (2024, 2025):
    b = essai(f'geo-dvf {an} 93048', f'https://files.data.gouv.fr/geo-dvf/latest/csv/{an}/communes/93/93048.csv', 400, 120)
    if b: print('    lignes', b.count(b'\n'))
essai('geo-dvf liste', 'https://files.data.gouv.fr/geo-dvf/latest/csv/', 800)
print('\nFIN')
