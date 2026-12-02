# Données téléchargées d'avance pour l'outil Cartes (backlog H5). Tourne dans GitHub Actions, dépôt public adu-outils-site,
# une fois par semaine et à la main (« Run workflow »). Écrit donnees/ à la racine du dépôt public :
#   donnees/index.json            départements disponibles (contour et zone couverte, simplifiés), et pour chaque source : fichier, date, taille
#   donnees/osm/<dép>.json        OpenStreetMap sans les bus (lignes ferrées, gares, mairies, équipements)
#   donnees/osm/<dép>_bus.json    OpenStreetMap, lignes de bus seulement (chargé par l'outil seulement si les bus sont demandés)
# Mêmes objets que la requête Overpass de l'outil (requeteOsmGroupe, js/03_services.js), au même format (JSON Overpass), pour que
# l'outil les lise sans changer construireLignes ni construirePoints.
# Source : extraits régionaux Geofabrik (.osm.pbf), date de l'extrait lue dans son en-tête (osmosis_replication_timestamp).
# Contour des départements : geo.api.gouv.fr. Outils : osmium-tool (filtre, découpe) et pyosmium (lecture).
# Usage : python extraire.py [--departements departements.json] [--sortie donnees] [--pbf fichier.osm.pbf] [--contour contour.geojson] [--seul 93]
# --pbf et --contour servent aux essais sans réseau (un seul département).
import argparse, datetime, json, os, subprocess, sys, tempfile, time, urllib.request

import osmium
from shapely.geometry import shape, mapping
from shapely.ops import unary_union

ICI = os.path.dirname(os.path.abspath(__file__))
GEOFABRIK = 'https://download.geofabrik.de/{}-latest.osm.pbf'
CONTOUR = 'https://geo.api.gouv.fr/departements/{}/communes?format=geojson&geometry=contour'
MARGE_DEG = 0.015        # découpe un peu plus large que le département (environ 1,1 à 1,7 km) : un cadre au bord reste complet
SIMPLIF_DEG = 0.0005     # contour gardé dans index.json (environ 50 m), sert à l'outil pour savoir si le cadre est couvert
DEC = 6                  # décimales des coordonnées (environ 10 cm)
MODES_FERRES = {'subway', 'tram', 'light_rail', 'monorail', 'train'}
MODES_BUS = {'bus', 'trolleybus'}
# Clés retirées des étiquettes (jamais lues par l'outil, seulement du poids)
INUTILES = ('name:', 'old_name', 'alt_name:', 'wikipedia', 'wikidata', 'source', 'note', 'fixme', 'FIXME', 'description', 'website', 'url',
            'contact:', 'phone', 'email', 'opening_hours', 'check_date', 'survey:', 'ref:FR:', 'image', 'mapillary', 'addr:')
FILTRE = ['r/route=' + ','.join(sorted(MODES_FERRES | MODES_BUS)), 'r/type=route_master',
          'n/railway=station,halt,tram_stop', 'n/station=subway,light_rail,train,tram', 'n/construction:railway=station,halt,tram_stop',
          'n/railway=construction', 'n/proposed:railway=station,halt',
          'nwr/amenity=townhall,school,hospital,university,college', 'nwr/leisure=sports_centre,sports_hall,park',
          'nwr/building=sports_hall', 'nwr/shop=supermarket,mall']


def journal(t): print(time.strftime('%H:%M:%S'), t, flush=True)


def telecharger(url, chemin, essais=4):
    for k in range(essais):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'adu-outils-site (GitHub Actions, extrait hebdomadaire)'})
            with urllib.request.urlopen(req, timeout=600) as r, open(chemin, 'wb') as f:
                while True:
                    b = r.read(1 << 20)
                    if not b: break
                    f.write(b)
            return chemin
        except Exception as e:
            if k == essais - 1: raise
            journal(f'{url} : {e}, nouvel essai'); time.sleep(10 * 2 ** k)


def osmium_cli(*args):
    subprocess.run(['osmium', *args], check=True)


def date_extrait(pbf):
    r = subprocess.run(['osmium', 'fileinfo', '-g', 'header.option.osmosis_replication_timestamp', pbf], capture_output=True, text=True)
    t = r.stdout.strip()
    return t or None   # jamais inventée : sans date dans l'en-tête, l'outil dira « date non fournie »


def contour_departement(code, chemin=None):
    if chemin:
        g = json.load(open(chemin, encoding='utf-8'))
    else:
        with urllib.request.urlopen(CONTOUR.format(code), timeout=120) as r: g = json.load(r)
    feats = g.get('features') or [g]
    return unary_union([shape(f['geometry']) for f in feats if f.get('geometry')]).buffer(0)


def garder_tags(t):
    return {k: v for k, v in t if not k.startswith(INUTILES)}


def lire(pbf):
    """Tout le fichier découpé (petit) en mémoire : nœuds, voies, relations."""
    noeuds, voies, rels = {}, {}, []
    for o in osmium.FileProcessor(pbf):
        if o.is_node():
            if o.location.valid(): noeuds[o.id] = (round(o.location.lon, DEC), round(o.location.lat, DEC), garder_tags(o.tags) if len(o.tags) else None)
        elif o.is_way():
            voies[o.id] = ([n.ref for n in o.nodes], garder_tags(o.tags))
        elif o.is_relation():
            rels.append((o.id, [(m.type, m.ref, m.role) for m in o.members], garder_tags(o.tags)))
    return noeuds, voies, rels


def est_point(t, noeud):
    """Même choix que requeteOsmGroupe (gares seulement en nœuds, le reste en nœuds, voies ou relations)."""
    g = t.get
    if noeud and (g('railway') in ('station', 'halt', 'tram_stop') or g('station') in ('subway', 'light_rail', 'train', 'tram')
                  or g('construction:railway') in ('station', 'halt', 'tram_stop')
                  or (g('railway') == 'construction' and g('construction') in ('station', 'halt', 'tram_stop'))
                  or g('proposed:railway') in ('station', 'halt')): return True
    return (g('amenity') in ('townhall', 'school', 'hospital', 'university') or (g('amenity') == 'college' and 'name' in t)
            or g('leisure') in ('sports_centre', 'sports_hall') or g('building') == 'sports_hall'
            or (g('leisure') == 'park' and 'name' in t) or g('shop') in ('supermarket', 'mall'))


def centre(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return {'lat': round((min(ys) + max(ys)) / 2, DEC), 'lon': round((min(xs) + max(xs)) / 2, DEC)}


def geometrie(voies, noeuds, wid):
    v = voies.get(wid)
    if not v: return None
    g = [{'lat': noeuds[n][1], 'lon': noeuds[n][0]} for n in v[0] if n in noeuds]
    return g if len(g) > 1 else None


def construire(noeuds, voies, rels):
    """Éléments au format de la réponse Overpass de l'outil : (sans bus, bus)."""
    ferres, bus, points = [], [], []
    routes = {}
    for rid, membres, t in rels:
        if t.get('type') == 'route' and t.get('route') in (MODES_FERRES | MODES_BUS):
            ms = []
            for typ, ref, role in membres:
                if typ != 'w' or 'platform' in role or 'stop' in role: continue   # l'outil ne lit que les voies (construireLignes)
                g = geometrie(voies, noeuds, ref)
                if g: ms.append({'type': 'way', 'ref': ref, 'role': role, 'geometry': g})
            if ms:
                el = {'type': 'relation', 'id': rid, 'members': ms, 'tags': t}
                (bus if t['route'] in MODES_BUS else ferres).append(el); routes[rid] = t['route'] in MODES_BUS
    for rid, membres, t in rels:
        if t.get('type') == 'route_master':
            ms = [{'type': 'relation', 'ref': ref, 'role': role} for typ, ref, role in membres if typ == 'r' and ref in routes]
            if not ms: continue
            el = {'type': 'relation', 'id': rid, 'members': ms, 'tags': t}
            (bus if all(routes[m['ref']] for m in ms) else ferres).append(el)
    for nid, (lon, lat, t) in noeuds.items():
        if t and est_point(t, True): points.append({'type': 'node', 'id': nid, 'lat': lat, 'lon': lon, 'tags': t})
    for wid, (refs, t) in voies.items():
        if t and est_point(t, False):
            pts = [noeuds[n] for n in refs if n in noeuds]
            if pts: points.append({'type': 'way', 'id': wid, 'center': centre(pts), 'tags': t})
    for rid, membres, t in rels:
        if t.get('type') in ('route', 'route_master') or not est_point(t, False): continue
        pts = [noeuds[n] for typ, ref, _ in membres if typ == 'w' and ref in voies for n in voies[ref][0] if n in noeuds]
        pts += [noeuds[ref] for typ, ref, _ in membres if typ == 'n' and ref in noeuds]
        if pts: points.append({'type': 'relation', 'id': rid, 'center': centre(pts), 'tags': t})
    return ferres + points, bus


def ecrire(chemin, contenu):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    with open(chemin, 'w', encoding='utf-8') as f: json.dump(contenu, f, ensure_ascii=False, separators=(',', ':'))
    return os.path.getsize(chemin)


def traiter_departement(code, conf, sortie, index, tmp, pbf_region, contour_fichier=None):
    t0 = time.time()
    dep = contour_departement(code, contour_fichier)
    poly = os.path.join(tmp, f'poly_{code}.geojson')
    json.dump({'type': 'Feature', 'properties': {}, 'geometry': mapping(dep.buffer(MARGE_DEG))}, open(poly, 'w'))
    decoupe = os.path.join(tmp, f'dep_{code}.osm.pbf')
    osmium_cli('extract', '-p', poly, '-s', 'smart', '--overwrite', '-o', decoupe, pbf_region['filtre'])
    noeuds, voies, rels = lire(decoupe)
    sans_bus, avec_bus = construire(noeuds, voies, rels)
    date = pbf_region['date']
    entete = {'format': 'adu-osm', 'version': 1, 'departement': code, 'nom': conf.get('nom', ''), 'source': 'Geofabrik ' + conf['geofabrik'],
              'osm3s': {'timestamp_osm_base': date} if date else {}}
    sources = {}
    for cle, els, nom in (('osm', sans_bus, f'osm/{code}.json'), ('osm_bus', avec_bus, f'osm/{code}_bus.json')):
        octets = ecrire(os.path.join(sortie, nom), {**entete, 'contenu': 'bus' if cle == 'osm_bus' else 'sans bus', 'elements': els})
        sources[cle] = {'fichier': nom, 'date': date, 'octets': octets, 'elements': len(els)}
        journal(f'{code} {cle} : {len(els)} éléments, {octets / 1e6:.2f} Mo')
    arrondir = lambda c: [arrondir(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 5), round(c[1], 5)]
    geo = lambda forme: (lambda g: {'type': g['type'], 'coordinates': arrondir(g['coordinates'])})(mapping(forme.simplify(SIMPLIF_DEG, preserve_topology=True)))
    # couverture : zone réellement découpée, un peu moins large que la découpe (marge de 0,002° pour la simplification)
    index['departements'][code] = {'nom': conf.get('nom', ''), 'contour': geo(dep), 'couverture': geo(dep.buffer(MARGE_DEG - 0.002)),
                                   'sources': {**index['departements'].get(code, {}).get('sources', {}), **sources},
                                   'duree_s': round(time.time() - t0, 1)}


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--departements', default=os.path.join(ICI, 'departements.json'))
    a.add_argument('--sortie', default='donnees')
    a.add_argument('--pbf'); a.add_argument('--contour'); a.add_argument('--seul')
    o = a.parse_args()
    deps = json.load(open(o.departements, encoding='utf-8'))
    if o.seul: deps = {o.seul: deps.get(o.seul, {'nom': o.seul, 'geofabrik': 'essai'})}
    chemin_index = os.path.join(o.sortie, 'index.json')
    index = json.load(open(chemin_index, encoding='utf-8')) if os.path.exists(chemin_index) else {'format': 'adu-donnees', 'version': 1, 'departements': {}}
    echecs = []
    with tempfile.TemporaryDirectory() as tmp:
        regions = {}
        for code, conf in deps.items():
            try:
                r = conf['geofabrik']
                if r not in regions:
                    t0 = time.time()
                    brut = o.pbf or telecharger(GEOFABRIK.format(r), os.path.join(tmp, r.replace('/', '_') + '.osm.pbf'))
                    filtre = os.path.join(tmp, r.replace('/', '_') + '_filtre.osm.pbf')
                    osmium_cli('tags-filter', '--overwrite', '-o', filtre, brut, *FILTRE)
                    regions[r] = {'filtre': filtre, 'date': date_extrait(brut)}
                    journal(f'{r} : {os.path.getsize(brut) / 1e6:.0f} Mo téléchargés, filtrés en {time.time() - t0:.0f} s, extrait du {regions[r]["date"]}')
                    if not o.pbf: os.remove(brut)
                traiter_departement(code, conf, o.sortie, index, tmp, regions[r], o.contour)
            except Exception as e:
                echecs.append(code); journal(f'{code} : ÉCHEC {e}')   # l'ancien fichier du département reste (l'outil le lit tant qu'il a moins de 14 jours)
    index['maj'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    ecrire(chemin_index, index)
    if echecs: journal('Départements en échec : ' + ', '.join(echecs)); sys.exit(1)


if __name__ == '__main__':
    main()
