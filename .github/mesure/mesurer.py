# Mesure temporaire (partie 2 de H5) : taille France entière des sources IGN, IDFM, QPV. Retiré après usage.
import gzip, json, re, time, urllib.parse, urllib.request
UA = {'User-Agent': 'adu-outils-site (GitHub Actions, mesure)'}
def get(u, t=300):
    t0 = time.time(); b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read(); return b, time.time() - t0
W = 'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES='
couches = [('BDTOPO_V3:troncon_de_voie_ferree', None), ('BDTOPO_V3:equipement_de_transport', None),
           ('BDTOPO_V3:zone_d_activite_ou_d_interet', None), ('BDTOPO_V3:troncon_de_route', "importance IN ('1','2','3')"),
           ('BDTOPO_V3:troncon_de_route', "importance IN ('1','2')")]
print('| Source | Objets France | Octets par objet (échantillon 2000, JSON) | Estimation JSON | Estimation gzip |')
print('|---|---|---|---|---|')
for c, cql in couches:
    f = '&CQL_FILTER=' + urllib.parse.quote(cql) if cql else ''
    try:
        b, _ = get(W + c + '&RESULTTYPE=hits' + f, 600); n = int(re.search(rb'numberMatched="(\d+)"', b).group(1))
        s, dt = get(W + c + '&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&COUNT=2000' + f, 600)
        k = len(json.loads(s)['features']); o = len(s) / k; z = len(gzip.compress(s)) / len(s)
        print(f'| {c.split(":")[1]}{" (" + cql + ")" if cql else ""} | {n} | {o:.0f} | {n * o / 1e6:.0f} Mo | {n * o * z / 1e6:.0f} Mo |')
    except Exception as e: print(f'| {c} | erreur {e} | | | |')
for nom, u in [('IDFM traces-du-reseau-ferre-idf', 'https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/traces-du-reseau-ferre-idf/exports/geojson'),
               ('IDFM emplacement-des-gares-idf', 'https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/emplacement-des-gares-idf/exports/geojson'),
               ('IDFM referentiel-des-lignes', 'https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/referentiel-des-lignes/exports/json'),
               ('QPV ANCT (zip, data.gouv.fr)', 'https://www.data.gouv.fr/api/1/datasets/r/942d4ee8-8142-4556-8ea1-335537ce1119'),
               ('QPV Caisse des Dépôts (geojson)', 'https://opendata.caissedesdepots.fr/api/explore/v2.1/catalog/datasets/quartiers-prioritaires-de-la-politique-de-la-ville-au-1er-janvier-2024/exports/geojson')]:
    try: b, dt = get(u, 600); print(f'| {nom} | fichier entier | | {len(b) / 1e6:.1f} Mo ({dt:.0f} s) | {len(gzip.compress(b)) / 1e6:.1f} Mo |')
    except Exception as e: print(f'| {nom} | erreur {e} | | | |')
