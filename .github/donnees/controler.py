# Contrôles des données téléchargées d'avance avant de remplacer la Release « donnees » (backlog H5, décisions de Sean du 02/12/2026).
# Un seul contrôle raté : sortie en erreur, le workflow « Données » s'arrête sans toucher la Release, le site garde le mois précédent
# et GitHub prévient Sean par mail (échec du workflow).
#   1. tous les départements de departements.json sont dans l'index, avec OpenStreetMap et les bus
#   2. chaque fichier existe, se lit (JSON, ou gzip puis JSON), a autant d'objets que l'index dit, et OpenStreetMap (sans bus) n'est pas vide
#   3. pas de baisse de plus de 30 % d'objets par département (OpenStreetMap et bus ensemble) par rapport à l'index précédent
#   4. date de l'extrait Geofabrik pas plus ancienne que la précédente
# Usage : python controler.py --nouveau donnees [--ancien index_precedent.json] [--departements departements.json]
# Sans index précédent (première exécution) : contrôles 3 et 4 sautés, dit au journal.
import argparse, gzip, json, os, sys

ICI = os.path.dirname(os.path.abspath(__file__))
BAISSE_MAX = 0.30


def lire_fichier(p):
    with open(p, 'rb') as f: b = f.read()
    if b[:2] == b'\x1f\x8b': b = gzip.decompress(b)
    return json.loads(b.decode('utf-8'))


def controler(nouveau, ancien=None, departements=None):
    """Liste des problèmes (vide si tout va bien)."""
    pb = []
    idx = json.load(open(os.path.join(nouveau, 'index.json'), encoding='utf-8'))
    deps = json.load(open(departements, encoding='utf-8'))
    D = idx.get('departements', {})
    manquants = [c for c in deps if c not in D]
    if manquants: pb.append('départements absents : ' + ', '.join(manquants))
    for c, d in D.items():
        for k in ('osm', 'osm_bus'):
            s = (d.get('sources') or {}).get(k)
            if not s: pb.append(f'{c} : source {k} absente'); continue
            p = os.path.join(nouveau, s['fichier'])
            if not os.path.isfile(p) or os.path.getsize(p) == 0: pb.append(f'{c} : {s["fichier"]} absent ou vide'); continue
            try: j = lire_fichier(p)
            except Exception as e: pb.append(f'{c} : {s["fichier"]} illisible ({e})'); continue
            n = len(j.get('elements') or [])
            if n != s.get('elements'): pb.append(f'{c} : {s["fichier"]} a {n} objets, l\'index en annonce {s.get("elements")}')
            if k == 'osm' and n == 0: pb.append(f'{c} : {s["fichier"]} sans aucun objet')
            if not s.get('date'): pb.append(f'{c} : date de l\'extrait absente')
    if ancien:
        A = json.load(open(ancien, encoding='utf-8')).get('departements', {})
        compte = lambda d: sum((s or {}).get('elements', 0) for s in (d.get('sources') or {}).values())
        for c, d in D.items():
            if c not in A: continue
            a, n = compte(A[c]), compte(d)
            if a and n < a * (1 - BAISSE_MAX): pb.append(f'{c} : {n} objets contre {a} le mois précédent (baisse de {100 * (1 - n / a):.0f} %, plus de {BAISSE_MAX:.0%})')
            da = max((s.get('date') or '' for s in (A[c].get('sources') or {}).values()), default='')
            dn = min((s.get('date') or '' for s in (d.get('sources') or {}).values()), default='')
            if da and dn and dn < da: pb.append(f'{c} : extrait du {dn}, plus ancien que le précédent ({da})')
    return pb


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--nouveau', required=True)
    a.add_argument('--ancien')
    a.add_argument('--departements', default=os.path.join(ICI, 'departements.json'))
    o = a.parse_args()
    ancien = o.ancien if o.ancien and os.path.isfile(o.ancien) else None
    if not ancien: print('Pas d\'index précédent : contrôles de baisse et de date sautés (première exécution).')
    pb = controler(o.nouveau, ancien, o.departements)
    if pb:
        print(f'{len(pb)} problème(s), Release non remplacée :'); [print(' - ' + x) for x in pb]; sys.exit(1)
    print('Contrôles réussis : ' + ('tous les départements, fichiers lisibles, pas de baisse de plus de 30 %, date pas plus ancienne'
                                    if ancien else 'tous les départements, fichiers lisibles'))


if __name__ == '__main__':
    main()
