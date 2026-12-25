# Données téléchargées d'avance pour l'outil Cartes (backlog H5). Tourne dans GitHub Actions, dépôt public adu-outils-site,
# workflow « Données » (le 1er de chaque mois et à la main). Écrit un dossier (donnees/ par défaut) :
#   index.json            départements disponibles (zone couverte simplifiée), et pour chaque source : fichier, date, taille, nombre d'objets
#   osm/<dép>.json        OpenStreetMap sans les bus (lignes ferrées, gares, mairies, équipements)
#   osm/<dép>_bus.json    OpenStreetMap, lignes de bus seulement (chargé par l'outil seulement si les bus sont demandés)
#   (.json.gz au lieu de .json si le total dépasse SEUIL_GZ, lus par l'outil avec DecompressionStream)
# Ce dossier n'est jamais commité : le workflow le contrôle (controler.py) puis le range dans la Release « donnees » du dépôt public,
# et le workflow « Déployer » le publie dans donnees/ du site.
# Mêmes objets que la requête Overpass de l'outil (requeteOsmGroupe, js/03_services.js), au même format (JSON Overpass), pour que
# l'outil les lise sans changer construireLignes ni construirePoints.
# Chaîne, un seul téléchargement par extrait Geofabrik (europe/france pour la métropole, ne couvre pas les DROM d'après son contour
# .poly, constaté le 02/12/2026 : chaque DROM a son extrait, europe/france/guadeloupe, martinique, guyane, reunion, mayotte) :
#   1. contour de l'extrait (.poly) : chaque département doit y être, sinon arrêt avant le gros téléchargement
#   2. téléchargement, osmium tags-filter une fois, osmium renumber (identifiants 1, 2, 3… : la mémoire de la découpe dépend du plus
#      grand identifiant, doc d'osmium extract), table des vrais identifiants gardée et remise à la lecture
#   3. osmium extract avec un fichier de config : tous les départements de l'extrait en une passe (stratégie smart)
# Date : en-tête de l'extrait Geofabrik (osmosis_replication_timestamp), jamais inventée.
# Contour des départements : geo.api.gouv.fr (communes réunies). Outils : osmium-tool, pyosmium, shapely, numpy.
# Usage : python extraire.py [--departements departements.json] [--sortie donnees] [--gz auto|oui|non]
#                            [--pbf fichier.osm.pbf] [--contour contour.geojson] [--seul 93]
# --pbf et --contour servent aux essais sans réseau (un seul département, --seul).
import argparse, datetime, gzip, json, os, subprocess, sys, tempfile, time, urllib.request

import numpy as np
import osmium
from shapely.geometry import shape, mapping, Polygon, MultiPolygon
from shapely.ops import unary_union

ICI = os.path.dirname(os.path.abspath(__file__))
GEOFABRIK = 'https://download.geofabrik.de/{}-latest.osm.pbf'
POLY = 'https://download.geofabrik.de/{}.poly'
CONTOUR = 'https://geo.api.gouv.fr/departements/{}/communes?format=geojson&geometry=contour'
UA = {'User-Agent': 'adu-outils-site (GitHub Actions, extrait mensuel)'}
MARGE_DEG = 0.015        # découpe un peu plus large que le département (environ 1,1 à 1,7 km) : un cadre au bord reste complet
SIMPLIF_DEG = 0.002      # zone couverte gardée dans index.json (environ 200 m), sert à l'outil pour savoir si le cadre est couvert
COUV_DEG = MARGE_DEG - 0.004   # zone couverte annoncée : découpe réduite de 0,004°, la simplification (0,002°) reste dedans
SEUIL_GZ = 800e6         # au-delà (total des fichiers), fichiers .json.gz (limite de GitHub Pages : 1 Go pour tout le site)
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


def ouvrir_url(url, timeout):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout)


def essayer(f, quoi, essais=4):
    for k in range(essais):
        try: return f()
        except Exception as e:
            if k == essais - 1: raise
            journal(f'{quoi} : {e}, nouvel essai'); time.sleep(10 * 2 ** k)


def telecharger(url, chemin):
    def f():
        with ouvrir_url(url, 600) as r, open(chemin, 'wb') as fo:
            while True:
                b = r.read(1 << 20)
                if not b: break
                fo.write(b)
        return chemin
    return essayer(f, url)


def osmium_cli(*args):
    subprocess.run(['osmium', *args], check=True)


def date_extrait(pbf):
    r = subprocess.run(['osmium', 'fileinfo', '-g', 'header.option.osmosis_replication_timestamp', pbf], capture_output=True, text=True)
    t = r.stdout.strip()
    return t or None   # jamais inventée : sans date dans l'en-tête, l'outil dira « date non fournie »


def lire_poly(texte):
    """Format .poly d'Osmosis (contour des extraits Geofabrik) : sections de points, « !nom » pour un trou."""
    exterieurs, trous, cur, trou = [], [], None, False
    for ligne in texte.splitlines()[1:]:
        l = ligne.strip()
        if not l: continue
        if l == 'END':
            if cur is None: break
            (trous if trou else exterieurs).append(Polygon(cur)); cur = None
        elif cur is None: cur, trou = [], l.startswith('!')
        else: x, y = l.split()[:2]; cur.append((float(x), float(y)))
    return unary_union(exterieurs).difference(unary_union(trous)) if trous else unary_union(exterieurs)


def contour_departement(code, chemin=None):
    if chemin:
        g = json.load(open(chemin, encoding='utf-8'))
    else:
        def f():
            with ouvrir_url(CONTOUR.format(code), 180) as r: return json.load(r)
        g = essayer(f, f'contour {code}')
    feats = g.get('features') or [g]
    return unary_union([shape(f['geometry']) for f in feats if f.get('geometry')]).buffer(0)


def garder_tags(t):
    return {k: v for k, v in t if not k.startswith(INUTILES)}


class VraisIds:
    """Table d'osmium renumber (-i) : vrai identifiant = table[nouvel identifiant - premier]. Sans table : identifiants tels quels."""
    def __init__(self, dossier=None):
        self.t = {}
        if dossier:
            debut = [int(x) for x in open(os.path.join(dossier, 'start_ids')).read().strip().split(',')]
            for k, (nom, d0) in enumerate(zip(('node', 'way', 'relation'), debut)):
                self.t['nwr'[k]] = (np.fromfile(os.path.join(dossier, nom + '.idx'), dtype='<u8'), d0)

    def __call__(self, typ, i):
        if typ not in self.t: return i
        a, d0 = self.t[typ]; j = i - d0
        return int(a[j]) if 0 <= j < len(a) else i


def lire(pbf, vrai):
    """Tout le fichier découpé (un département) en mémoire : nœuds, voies, relations, avec les vrais identifiants OSM."""
    noeuds, voies, rels = {}, {}, []
    for o in osmium.FileProcessor(pbf):
        if o.is_node():
            if o.location.valid(): noeuds[vrai('n', o.id)] = (round(o.location.lon, DEC), round(o.location.lat, DEC), garder_tags(o.tags) if len(o.tags) else None)
        elif o.is_way():
            voies[vrai('w', o.id)] = ([vrai('n', n.ref) for n in o.nodes], garder_tags(o.tags))
        elif o.is_relation():
            rels.append((vrai('r', o.id), [(m.type, vrai(m.type, m.ref), m.role) for m in o.members], garder_tags(o.tags)))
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
                # v1.22 (règle des 150 m) : arrêts de la ligne, nœuds « stop » ou « platform » avec leur position (comme « out geom » d'Overpass)
                if typ == 'n' and ('platform' in role or 'stop' in role) and ref in noeuds:
                    # 2.2 : le nom de l'arrêt quand OpenStreetMap le donne (« nom », lu par construireLignes)
                    m = {'type': 'node', 'ref': ref, 'role': role, 'lat': noeuds[ref][1], 'lon': noeuds[ref][0]}
                    if noeuds[ref][2] and noeuds[ref][2].get('name'): m['nom'] = noeuds[ref][2]['name']
                    ms.append(m); continue
                if typ != 'w' or 'platform' in role or 'stop' in role: continue   # l'outil ne lit que les voies (construireLignes)
                g = geometrie(voies, noeuds, ref)
                if g: ms.append({'type': 'way', 'ref': ref, 'role': role, 'geometry': g})
            if any(m['type'] == 'way' for m in ms):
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
    os.makedirs(os.path.dirname(chemin) or '.', exist_ok=True)
    with open(chemin, 'w', encoding='utf-8') as f: json.dump(contenu, f, ensure_ascii=False, separators=(',', ':'))
    return os.path.getsize(chemin)


def geo_simple(forme):
    arrondir = lambda c: [arrondir(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 4), round(c[1], 4)]
    g = mapping(forme.simplify(SIMPLIF_DEG, preserve_topology=True))
    return {'type': g['type'], 'coordinates': arrondir(g['coordinates'])}


def traiter_departement(code, conf, sortie, index, decoupe, region, dep, vrai):
    t0 = time.time()
    noeuds, voies, rels = lire(decoupe, vrai)
    sans_bus, avec_bus = construire(noeuds, voies, rels)
    del noeuds, voies, rels
    date = region['date']
    entete = {'format': 'adu-osm', 'version': 1, 'departement': code, 'nom': conf.get('nom', ''), 'source': 'Geofabrik ' + conf['geofabrik'],
              'osm3s': {'timestamp_osm_base': date} if date else {}}
    sources = {}
    for cle, els, nom in (('osm', sans_bus, f'osm/{code}.json'), ('osm_bus', avec_bus, f'osm/{code}_bus.json')):
        octets = ecrire(os.path.join(sortie, nom), {**entete, 'contenu': 'bus' if cle == 'osm_bus' else 'sans bus', 'elements': els})
        sources[cle] = {'fichier': nom, 'date': date, 'octets': octets, 'elements': len(els)}
    journal(f'{code} {conf.get("nom", "")} : {sources["osm"]["elements"]} objets ({sources["osm"]["octets"] / 1e6:.1f} Mo), '
            f'bus {sources["osm_bus"]["elements"]} ({sources["osm_bus"]["octets"] / 1e6:.1f} Mo)')
    # couverture : zone réellement découpée, un peu réduite (la simplification reste dedans)
    index['departements'][code] = {'nom': conf.get('nom', ''), 'couverture': geo_simple(dep.buffer(COUV_DEG)), 'sources': sources,
                                   'duree_s': round(time.time() - t0, 1)}


def compresser(sortie, index):
    """Fichiers des départements en .json.gz (gzip, niveau 9). index.json reste en clair (petit, compressé par Pages au transfert)."""
    for d in index['departements'].values():
        for s in d['sources'].values():
            p = os.path.join(sortie, s['fichier'])
            with open(p, 'rb') as fi, gzip.open(p + '.gz', 'wb', 9) as fo: fo.write(fi.read())
            os.remove(p); s['octets_json'] = s['octets']; s['fichier'] += '.gz'; s['octets'] = os.path.getsize(p + '.gz')


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--departements', default=os.path.join(ICI, 'departements.json'))
    a.add_argument('--sortie', default='donnees')
    a.add_argument('--gz', choices=('auto', 'oui', 'non'), default='auto')
    a.add_argument('--pbf'); a.add_argument('--contour'); a.add_argument('--seul')
    o = a.parse_args()
    debut = time.time()
    deps = json.load(open(o.departements, encoding='utf-8'))
    if o.seul: deps = {o.seul: deps.get(o.seul, {'nom': o.seul, 'geofabrik': 'essai'})}
    index = {'format': 'adu-donnees', 'version': 2, 'departements': {}, 'extraits': {}}
    par_region = {}
    for code, conf in deps.items(): par_region.setdefault(conf['geofabrik'], []).append(code)
    with tempfile.TemporaryDirectory() as tmp:
        for r, codes in par_region.items():
            t0 = time.time(); nom_r = r.replace('/', '_')
            # 1. contours des départements, et contrôle qu'ils sont dans l'extrait (avant le gros téléchargement)
            contours = {c: contour_departement(c, o.contour) for c in codes}
            journal(f'{r} : {len(codes)} contours de départements lus en {time.time() - t0:.0f} s')
            if not o.pbf:
                with ouvrir_url(POLY.format(r), 120) as f: zone = lire_poly(f.read().decode('utf-8'))
                hors = [c for c in codes if not zone.contains(contours[c].representative_point())]
                if hors: raise SystemExit(f'{r} ne couvre pas : ' + ', '.join(f'{c} {deps[c]["nom"]}' for c in hors))
                journal(f'{r} : contour Geofabrik ({POLY.format(r)}) lu, couvre les {len(codes)} départements')
            # 2. téléchargement, filtre, renumérotation
            t1 = time.time()
            brut = o.pbf or telecharger(GEOFABRIK.format(r), os.path.join(tmp, nom_r + '.osm.pbf'))
            taille_brut = os.path.getsize(brut); date = date_extrait(brut); t2 = time.time()
            filtre = os.path.join(tmp, nom_r + '_filtre.osm.pbf')
            osmium_cli('tags-filter', '--overwrite', '-o', filtre, brut, *FILTRE)
            if not o.pbf: os.remove(brut)
            num, idx = os.path.join(tmp, nom_r + '_num.osm.pbf'), os.path.join(tmp, nom_r + '_ids')
            os.makedirs(idx, exist_ok=True)
            osmium_cli('renumber', '--overwrite', '-i', idx, '-o', num, filtre); os.remove(filtre)
            t3 = time.time()
            journal(f'{r} : {taille_brut / 1e6:.0f} Mo téléchargés en {t2 - t1:.0f} s, filtrés et renumérotés en {t3 - t2:.0f} s '
                    f'({os.path.getsize(num) / 1e6:.0f} Mo), extrait du {date}')
            # 3. découpe de tous les départements en une passe
            conf_ext = {'directory': os.path.join(tmp, 'dep'), 'extracts': []}; os.makedirs(conf_ext['directory'], exist_ok=True)
            for c in codes:
                poly = os.path.join(tmp, f'poly_{c}.geojson')
                json.dump({'type': 'Feature', 'properties': {}, 'geometry': mapping(contours[c].buffer(MARGE_DEG))}, open(poly, 'w'))
                conf_ext['extracts'].append({'output': f'{c}.osm.pbf', 'polygon': {'file_name': poly, 'file_type': 'geojson'}})
            chemin_conf = os.path.join(tmp, nom_r + '_extraits.json'); json.dump(conf_ext, open(chemin_conf, 'w'))
            osmium_cli('extract', '-c', chemin_conf, '-s', 'smart', '--overwrite', num)
            t4 = time.time(); journal(f'{r} : {len(codes)} départements découpés en une passe en {t4 - t3:.0f} s')
            os.remove(num)
            vrai = VraisIds(idx); region = {'date': date}
            for c in codes:
                d = os.path.join(conf_ext['directory'], f'{c}.osm.pbf')
                traiter_departement(c, deps[c], o.sortie, index, d, region, contours[c], vrai)
                os.remove(d)
            index['extraits'][r] = {'date': date, 'octets': taille_brut, 'telechargement_s': round(t2 - t1), 'filtre_s': round(t3 - t2),
                                    'decoupe_s': round(t4 - t3), 'lecture_s': round(time.time() - t4), 'departements': len(codes)}
    total = sum(s['octets'] for d in index['departements'].values() for s in d['sources'].values())
    if o.gz == 'oui' or (o.gz == 'auto' and total > SEUIL_GZ):
        journal(f'total {total / 1e6:.0f} Mo, au-delà de {SEUIL_GZ / 1e6:.0f} Mo : fichiers compressés (.json.gz)')
        compresser(o.sortie, index)
    index['octets'] = sum(s['octets'] for d in index['departements'].values() for s in d['sources'].values())
    index['duree_s'] = round(time.time() - debut)
    index['maj'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    taille_index = ecrire(os.path.join(o.sortie, 'index.json'), index)
    journal(f'{len(index["departements"])} départements, {index["octets"] / 1e6:.0f} Mo de fichiers, index {taille_index / 1e3:.0f} ko, {index["duree_s"]} s en tout')


if __name__ == '__main__':
    main()
