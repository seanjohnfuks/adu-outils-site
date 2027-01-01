/* Écrit par portail/construire.py : ne pas modifier ici. */
window.CONTENU = {
 "outils": [
  {
   "id": "cartes",
   "nom": "Cartes",
   "version": "2.9",
   "date": "31/12/2026",
   "journal": [
    {
     "date": "31 décembre 2026",
     "versions": [
      {
       "v": "2.9",
       "resume": "« Avant d'acheter » dit quand le logement est interdit ou n'est admis que sous condition.",
       "detail": "« Avant d'acheter » dit plus souvent quand le logement semble interdit dans une zone, et dit maintenant « sous condition, à vérifier » quand le règlement ne l'admet que pour un gardien ou sous réserve. La phrase du règlement est dans le détail."
      },
      {
       "v": "2.8",
       "resume": "« Règles du PLU » lit plus de règles : largeur de la rue, bandes et indices du plan.",
       "detail": "« Règles du PLU » (plan local d'urbanisme) lit aussi la hauteur donnée par la largeur de la rue plus quelques mètres, et la pleine terre et l'emprise au sol écrites par bande et par indice du plan. Un nombre qui n'est pas sûr reste « à lire »."
      },
      {
       "v": "2.7",
       "resume": "Les règles du plan local d'urbanisme (PLU) se lisent d'un coup d'œil, avec une petite coupe du terrain.",
       "detail": "« Règles du PLU » (plan local d'urbanisme) montre une petite coupe du terrain, de la rue au voisin, avec la hauteur et les reculs. Ce que l'outil n'a pas lu y est marqué « à lire ». Dessous, une valeur courte par règle. Les conditions, la phrase officielle et la source s'ouvrent d'un clic. La zone choisie est foncée sur la carte."
      },
      {
       "v": "2.6",
       "resume": "« Avant d'acheter » lit aussi les secteurs à construction limitée, les terrains à protéger et les orientations d'aménagement.",
       "detail": "« Protections du PLU » devient « Contraintes du PLU » (plan local d'urbanisme) dans « Avant d'acheter » : l'outil lit aussi les secteurs où la construction est limitée, les terrains à protéger et les orientations d'aménagement et de programmation (OAP) du site. Les trois contraintes les plus fortes sont dans la phrase, le reste dans le détail. Une hauteur écrite sur un trait du plan renvoie au règlement pour sa portée."
      }
     ]
    },
    {
     "date": "30 décembre 2026",
     "versions": [
      {
       "v": "2.5",
       "resume": "Les règles du PLU se lisent dans l'outil : hauteur, reculs, emprise au sol et pleine terre de chaque zone.",
       "detail": "Nouveau, « Règles du PLU » (plan local d'urbanisme), à droite de l'écran Site : hauteur maximale, recul sur la rue, recul des voisins, emprise au sol et pleine terre de chaque zone, avec la phrase officielle, la source et le lien. Quand le plan et le texte ne disent pas la même chose, les deux valeurs sont montrées. « Avant d'acheter » dit quand le logement semble interdit, à confirmer dans le règlement."
      },
      {
       "v": "2.4",
       "resume": "« Avant d'acheter » lit aussi le patrimoine et le paysage protégés, et la barre des fonds de carte est refaite.",
       "detail": "« Avant d'acheter » lit aussi les protections du patrimoine et du paysage du PLU (plan local d'urbanisme) : bâti protégé, espace paysager protégé, avec la part du site. Géorisques est redemandé une fois quand il ne répond pas. Un service muet n'est plus compté comme un point. Nouvelle barre des fonds de carte sur l'écran Site : une seule ligne, quatre images du même endroit, et « Superposer le cadastre »."
      },
      {
       "v": "2.3.1",
       "resume": "« Avant d'acheter » est plus court : une ligne sous la commune, qui s'ouvre d'un clic.",
       "detail": "« Avant d'acheter » est fermé au départ : une seule ligne sous la commune dit combien de points sont à vérifier et l'ouvre au même endroit. Chaque thème tient en une phrase, le reste est dans son détail. Les thèmes sans résultat partagent une ligne. La voie des 500 m de la TVA (taxe sur la valeur ajoutée) réduite est retirée."
      }
     ]
    },
    {
     "date": "29 décembre 2026",
     "versions": [
      {
       "v": "2.3",
       "resume": "Avant d'acheter : logement, protections, servitudes, risques et TVA réduite du site, avec le texte officiel.",
       "detail": "Nouveau, « Avant d'acheter », à droite de l'écran Site : logement, zones, protections du PLU (plan local d'urbanisme), servitudes, risques, sols pollués et TVA (taxe sur la valeur ajoutée) réduite, avec le texte officiel et son lien. Vous pouvez y noter ce que dit le règlement et la page. Sur les cartes, un site sur deux zones montre les deux."
      }
     ]
    },
    {
     "date": "28 décembre 2026",
     "versions": [
      {
       "v": "2.2.3",
       "resume": "La commune est celle qui contient le site, les distances de 300 et 500 m sont justes, et la légende dit d'où vient la surface.",
       "detail": "La commune du site est celle qui le contient, jamais celle de l'adresse la plus proche. À Paris, Lyon et Marseille, c'est la ville, avec l'arrondissement à côté à l'écran. Les 300 m et les 500 m autour des quartiers prioritaires sont justes du nord au sud et d'est en ouest. La légende dit si la surface du site vient du cadastre ou si elle est mesurée, et la source du PLU (plan local d'urbanisme) donne la version du document. Un écart entre les deux surfaces est signalé au-delà de 2 % et de 20 m². Quand OpenStreetMap ne répond pas, chaque diapositive garde la liste de ses sources de secours."
      }
     ]
    },
    {
     "date": "27 décembre 2026",
     "versions": [
      {
       "v": "2.2.2",
       "resume": "La surface, la zone et la version du PLU (plan local d'urbanisme) du site sont justes, et les mêmes que dans Axonométries.",
       "detail": "La surface du site est juste et la même que dans Axonométries : la contenance du cadastre pour un site fait de parcelles, avec la surface mesurée à côté, ou la surface mesurée seule pour un site dessiné. Un écart de plus de 2 % entre les deux est signalé. La zone du PLU (plan local d'urbanisme) du site est celle qui en couvre la plus grande part, et la version du document est écrite à l'écran."
      }
     ]
    },
    {
     "date": "25 décembre 2026",
     "versions": [
      {
       "v": "2.2.1",
       "resume": "Le modèle « Altarea » n'affiche plus le logo COGEDIM.",
       "detail": "Dans le modèle « Altarea », la diapositive « Interlocuteurs et chiffres clés » n'a plus le logo COGEDIM. Le modèle « Altarea + Cogedim » ne change pas."
      },
      {
       "v": "2.2",
       "resume": "Une nouvelle interface, vos lignes de bus au choix, le style de chaque ligne, et la mise à jour d'un PowerPoint déjà travaillé.",
       "detail": "« Sur la carte », à droite, est la légende de la diapositive : survolez une rangée pour voir où elle est, cliquez-la pour la régler, fermez son œil pour la cacher. Dans Bus, « Mes lignes » permet de choisir vos lignes sur la carte ou dans une liste. Elles gardent leur couleur, leur numéro et leurs arrêts à toutes les largeurs. Chaque mode, et chaque ligne, a son épaisseur, son atténuation, son bord blanc et sa couleur. Après un réglage, la barre du bas propose de le faire aussi sur les autres cartes. « Mettre à jour un PowerPoint » remplace les cartes d'un fichier que vous avez déjà complété et garde vos textes, vos diapositives et vos retouches, dans une copie. Dans le PowerPoint, une ligne et son bord blanc sont maintenant une seule forme. La carte se tire directement sur la diapositive, et « Nouvelle opération » se trouve dans le menu du nom, en haut à gauche."
      }
     ]
    },
    {
     "date": "23 décembre 2026",
     "versions": [
      {
       "v": "2.1",
       "resume": "Tous les réglages se trouvent en deux ou trois clics, les équipements se choisissent sur la carte, et le plan reste lisible sous les zones du PLU (plan local d'urbanisme).",
       "detail": "« Tous les réglages » s'ouvre sur un sommaire qui montre les valeurs en cours. Une seule rubrique est ouverte à la fois, on passe directement à la suivante et la carte ne bouge plus. La recherche comprend les mots courants, comme « autoroute », « photo » ou « inondation », et un réglage sans effet dit pourquoi. « Choisir », à côté d'Équipements, permet de cliquer sur la carte les lieux à garder, pour cette diapositive seulement. « Masquer » un lieu ne vaut plus que pour sa diapositive. Les zones du PLU laissent voir les rues et les bâtiments, avec des couleurs distinctes des quartiers prioritaires. Le panneau Télécharger peut sortir une seule diapositive sans changer la liste, il annonce la taille de l'image, et l'image pour Word est plus grande et plus légère. Un nouveau site prend toujours le plan sans texte, et une légende placée dans un coin ne cache plus le site."
      },
      {
       "v": "2.0",
       "resume": "Deux écrans au lieu de quatre, un nouveau dessin des cartes avec la légende dessous, et un outil plus rapide.",
       "detail": "Choisissez le site par commune, code postal ou code INSEE (Institut national de la statistique et des études économiques), puis adresse. Les parcelles répondent au clic et les diapositives se préparent pendant ce temps. L'écran Diapositives réunit la liste, la carte et ses réglages : fond, largeur, repère du site, noms, légende, stations, équipements, transports. La liste signale les points à voir, et « Montrer » mène au réglage. Un clic sur un nom, une rue ou un quartier corrige la carte, avec Annuler et « Toujours faire comme ça ». « Bouger la carte » sert au cadrage. Le fond n'a plus de voile, la légende est sous la carte, les stations portent leur symbole officiel ou un point simple, et les noms des rues se choisissent. Les opérations et les réglages déjà enregistrés s'ouvrent toujours."
      }
     ]
    },
    {
     "date": "22 décembre 2026",
     "versions": [
      {
       "v": "1.45",
       "resume": "L'étape Vérifier signale les noms trop longs et les fonds de plan incomplets.",
       "detail": "Un nom très long qui n'est pas écrit sur la carte est maintenant signalé à l'étape Vérifier, comme les parties du fond « Plan sans texte » qui n'ont pas répondu. La barre au-dessus de la carte ne déborde plus sur un écran étroit quand les réglages sont ouverts."
      }
     ]
    },
    {
     "date": "19 décembre 2026",
     "versions": [
      {
       "v": "1.44",
       "resume": "L'outil a de nouveaux écrans et les cartes un nouveau dessin, plus lisible, avec l'échelle et le nord dans la légende.",
       "detail": "Les écrans suivent quatre étapes, Site, Cartes, Vérifier et PowerPoint, avec un seul bouton d'action dans l'en-tête et un menu Aide. Au-dessus de la carte, une barre regroupe la case PowerPoint, le passage de la carte à l'aperçu, un menu Plus (actualiser, fonds, deuxième fenêtre) et les réglages, rangés en rubriques avec une recherche. Un clic sur un nom de l'aperçu permet de le raccourcir, le masquer ou le renommer, et Annuler défait la dernière action. Les parcelles se choisissent sur un écran à part, avec le total en hectares. Les cartes habituelles sont cochées d'office sur un nouveau site, l'étape Vérifier donne un seul compte de points pour toutes les cartes, et l'étape PowerPoint montre la planche des diapositives. Les cartes prédéfinies prennent un plan de l'IGN (Institut national de l'information géographique et forestière) sans aucun texte, redessiné par l'outil. La légende, en bas à gauche, contient l'échelle et le nord, et l'échelle correspond exactement à sa barre. Les noms des stations ne sont écrits qu'à 500 m du site ou moins. Chaque carte suit ses propres règles de dessin : couleurs du PLU (plan local d'urbanisme), bande de 300 m de la TVA (taxe sur la valeur ajoutée) réduite, parcellaire sur plusieurs diapositives au-delà de 20 parcelles, ZNIEFF (zones naturelles d'intérêt écologique, faunistique et floristique) hachurées, limite d'intercommunalité, anciens usages, prix exact par quartier. Deux réglages s'ajoutent : la ville principale de la carte de localisation, calculée par l'outil et modifiable pour chaque opération, et le contour de la commune du site, désactivé par défaut."
      }
     ]
    },
    {
     "date": "17 décembre 2026",
     "versions": [
      {
       "v": "1.43",
       "resume": "L'outil a une nouvelle apparence et charge ses données plus vite, y compris quand le fichier est ouvert par double-clic.",
       "detail": "L'interface reprend le style du portail (polices Sora et Lexend, icônes au trait). Le chargement est plus rapide : même ouvert en fichier ou depuis un autre site, l'outil lit les données OpenStreetMap préparées d'avance pour chaque département, au lieu d'interroger les serveurs OpenStreetMap, plus lents. Les couches qui ne dépendent pas les unes des autres (voies ferrées, grands axes, QPV, zonage PLU, risques, limites) se chargent quatre à la fois, et une couche lente ne retient plus les autres. Le journal indique la durée de chaque étape et la durée totale. Si les données d'avance sont inaccessibles, l'outil revient aux serveurs OpenStreetMap et le journal en donne la raison. La légende se place en bas à gauche et passe ailleurs si elle cache le site. Une opération enregistrée est reconnue par son nom et par son site : deux sites sous le même nom sont conservés. La carte des prix de vente (DVF, demandes de valeurs foncières, le registre public des ventes) s'arrête après 120 secondes avec un message clair, et un PowerPoint de plusieurs cartes signale la carte manquante dans le nom du fichier."
      }
     ]
    },
    {
     "date": "12 décembre 2026",
     "versions": [
      {
       "v": "1.42",
       "resume": "La diapositive des interlocuteurs est allégée : plus aucun texte propre à une opération.",
       "detail": "Dans la diapositive « Nos interlocuteurs et les chiffres clés », les cinq repères du haut sont retirés. Plus aucun texte n'y provient d'une opération précise. Le tableau et la source descendent de 0,6 cm. Le pied de page reprend uniquement le texte saisi dans le champ « Pied de page »."
      },
      {
       "v": "1.41",
       "resume": "Une diapositive présente les élus et compare la commune à son intercommunalité. Les réglages d'une carte peuvent aussi se demander par écrit.",
       "detail": "La diapositive « Nos interlocuteurs et les chiffres clés » se coche à l'étape PowerPoint et remplace la Fiche du site. Elle présente le maire, le président et le vice-président de l'intercommunalité, avec des photos à remplacer. Elle compare ensuite la commune à l'intercommunalité et indique l'écart : habitants, niveau de vie, pauvreté, chômage, HLM, logements sociaux au sens de la loi SRU (solidarité et renouvellement urbains) et logements à produire. Chaque valeur est accompagnée de son année et de sa source. À défaut, la diapositive indique « non disponible » ou « à saisir ». Un aperçu dans l'outil permet de modifier chaque texte d'un clic. En haut des réglages d'une carte, une demande peut aussi s'écrire en une phrase, par exemple « carte de 2 km, fond photo, seulement métro et RER ». L'outil indique ce qu'il a compris, puis vous choisissez « Appliquer » ou « Annuler ». Lorsqu'un nom est raccourci, le nom complet s'affiche dans l'aperçu au passage de la souris."
      },
      {
       "v": "1.40",
       "resume": "Les cartes sont centrées sur la diapositive et alignées sur le titre.",
       "detail": "Toutes les cartes prédéfinies, sauf la carte 5 (parcellaire), sont centrées sur la diapositive. Leur bord gauche est aligné sur celui du titre et la marge de droite est identique. Elles mesurent 21,8 cm de large au lieu de 23,3 cm. L'échelle ne change pas, la zone montrée est donc un peu moins large qu'en version 1.39."
      }
     ]
    },
    {
     "date": "11 décembre 2026",
     "versions": [
      {
       "v": "1.39",
       "resume": "Les cartes occupent toute la largeur de la diapositive et s'affichent plus vite.",
       "detail": "Toutes les cartes prédéfinies, sauf la carte 5 (parcellaire), occupent la largeur de la diapositive (23,27 cm). L'échelle ne change pas, la zone montrée est donc 1,48 fois plus large. Les noms des cartes gardent leur valeur d'origine (6 km, 1 km) et la description indique la largeur réelle. Le choix d'une carte est plus rapide, car son fond n'est plus demandé plusieurs fois. L'aperçu ne revient plus à la carte précédente pendant la préparation des vignettes ou du PowerPoint. La barre de progression reste visible jusqu'à l'affichage de l'aperçu."
      },
      {
       "v": "1.38",
       "resume": "Nouvelle carte d'étude de marché : les prix de vente quartier par quartier.",
       "detail": "La carte prédéfinie 10 présente les prix de vente par quartier, à partir des DVF (demandes de valeurs foncières, le registre public des ventes). Les quartiers sont les IRIS, le découpage statistique de l'INSEE. Leur couleur dépend du prix médian au m² des logements anciens. Chaque quartier indique séparément les prix médians de l'ancien, du neuf (VEFA, vente en l'état futur d'achèvement) et des locaux d'activité, ainsi que le nombre de ventes. En dessous de 5 ventes, la carte affiche « pas assez de ventes ». Ces données n'existent pas en Alsace-Moselle ni à Mayotte."
      },
      {
       "v": "1.37",
       "resume": "Nouvelle fiche du site : commune, accès, prix, urbanisme et risques sur une seule diapositive.",
       "detail": "Cette diapositive sans carte se coche à l'étape PowerPoint. Elle présente côte à côte la commune et son intercommunalité (l'établissement public territorial, EPT, en Île-de-France). Elle décrit ensuite le site et ses accès, les prix des appartements vendus à moins de 500 m selon les DVF (demandes de valeurs foncières, le registre public des ventes), l'urbanisme et les risques. Chaque chiffre est accompagné de sa source et de son année, ou de la mention « non trouvé ». Les valeurs se consultent dans l'outil avant l'export."
      },
      {
       "v": "1.36.1",
       "resume": "Les cartes prédéfinies sont centrées, sans colonne vide.",
       "detail": "Toutes les cartes prédéfinies, sauf la carte 5 (parcellaire), sont centrées sur la diapositive. Elles reprennent leur taille d'avant la version 1.31, soit 62 % de la largeur. Le format « Carte centrée » est ajouté dans « Mise en page »."
      },
      {
       "v": "1.36",
       "resume": "La carte des risques montre les zones inondables réglementées, là où elles sont publiées.",
       "detail": "La carte affiche les zones rouges et bleues des PPR (plans de prévention des risques) inondation, là où l'État ou la Ville les publient : Paris, Seine-et-Marne, Yvelines, Essonne et sept départements hors Île-de-France. La source et sa date sont indiquées. Ailleurs, la ligne des sources précise « zonage non disponible pour ce département »."
      },
      {
       "v": "1.35",
       "resume": "Une référence cadastrale ambiguë affiche la liste des parcelles possibles.",
       "detail": "Lorsqu'une référence cadastrale existe dans plusieurs arrondissements (par exemple 75056 AB 12), l'outil affiche les parcelles trouvées avec leur arrondissement et vous choisissez la bonne. La plus proche de l'adresse cherchée est déjà cochée. L'outil vouvoie désormais l'utilisateur partout. Les ZAC (zones d'aménagement concerté) ne sont plus cochées par défaut sur les cartes."
      },
      {
       "v": "1.34.1",
       "resume": "Chaque carte retrouve la mise en page prévue pour le dossier d'ouverture.",
       "detail": "Chaque carte prédéfinie retrouve la mise en page de son usage dans le dossier d'ouverture. Les cartes 1, 6, 7 (30 km) et 9 sont en pleine largeur. Les cartes 2, 3, 4 et les trois cartes de la version 1.11 placent la carte à gauche et le texte à droite. La carte 5 associe une carte et un tableau. Ce choix reste modifiable dans « Mise en page »."
      },
      {
       "v": "1.34",
       "resume": "Nouvelle disposition de l'écran : les étapes en haut, les réglages dans un volet à droite.",
       "detail": "Les étapes sont en haut de l'écran, le panneau est à gauche et les réglages de la carte sont dans un volet à droite. Le panneau et le volet se replient avec un bouton placé sur leur bord. Chaque partie est présentée dans un bloc blanc. Les cartes occupent de nouveau toute la diapositive. Le format avec tableau à droite reste en place pour la carte 5 et se choisit dans les réglages. La pastille « Exemple » est plus discrète."
      },
      {
       "v": "1.33",
       "resume": "De vraies miniatures illustrent chaque carte avant même de charger un site.",
       "detail": "Dans l'onglet « Cartes », les miniatures de chaque carte sont réalisées sur un projet fictif à Montreuil et portent la mention « Exemple » tant que votre site n'est pas chargé. Le bouton « Faire les vignettes sur ce site » les refait ensuite sur votre site. Le portail présente de vraies captures des deux outils."
      },
      {
       "v": "1.32",
       "resume": "Les zones d'aménagement concerté (ZAC) peuvent figurer sur les cartes.",
       "detail": "En Île-de-France, les ZAC (zones d'aménagement concerté) proviennent des données publiques des DDT (directions départementales des territoires) de Seine-et-Marne, de l'Essonne et du Val-d'Oise, de la Ville de Paris et de Grand-Orly Seine Bièvre. Ailleurs, elles proviennent du Géoportail de l'urbanisme, dont la liste est incomplète. Partout, une ZAC peut être ajoutée à la main, par un fichier ou un dessin, avec son nom et sa source."
      },
      {
       "v": "1.31.1",
       "resume": "Le tableau des parcelles apparaît aussi dans l'aperçu.",
       "detail": "Sur la carte 5, le tableau des parcelles apparaît dans l'aperçu à droite de la carte, comme dans le PowerPoint. Le total et le nombre de parcelles tiennent sur une ligne."
      },
      {
       "v": "1.31",
       "resume": "Les cartes suivent l'ordre du dossier d'ouverture, au modèle Altarea ou Altarea + Cogedim.",
       "detail": "Les cartes suivent l'ordre du dossier d'ouverture. La carte 4 signale par des hachures la partie du site située en QPV (quartier prioritaire de la politique de la ville) ou dans la bande qui l'entoure. La carte 8 est retirée. Vous choisissez le modèle Altarea ou Altarea + Cogedim, et un affichage Simple ou Personnalisé. Les fonctions de dépannage sont placées à part. Les noms longs peuvent être raccourcis avec une case à cocher, ou remplacés avec « Nom affiché ». Le tableau de la carte 5 est un véritable tableau PowerPoint, placé à droite."
      },
      {
       "v": "1.30",
       "resume": "Cocher une carte l'affiche aussitôt. Une seule barre cherche une adresse ou une parcelle.",
       "detail": "Une même barre permet de chercher une adresse ou une référence cadastrale. La distance maximale des équipements se lit en entier. Le logo ramène au portail. Le guide ne s'ouvre plus au démarrage, seule la « Visite complète » est proposée. Lorsque le service des friches ou des installations classées ne répond pas, la couche n'est pas dessinée et la ligne des sources l'indique."
      }
     ]
    },
    {
     "date": "10 décembre 2026",
     "versions": [
      {
       "v": "1.29",
       "resume": "Nouvelle carte des anciens usages : friches, installations classées et sites pollués.",
       "detail": "La carte 9, « Anciens usages », réunit les friches recensées par le Cerema, les installations classées et l'industrie chimique recensées par Géorisques, les sites pollués et les anciens sites industriels."
      },
      {
       "v": "1.28",
       "resume": "Deux nouvelles cartes et une distance réglable pour les équipements.",
       "detail": "La distance maximale des équipements se règle sur la carte. La carte 7 présente les communes et les intercommunalités sur 30 km. La carte 8 montre par des hachures les QPV (quartier prioritaire de la politique de la ville) et la bande de 300 m qui les entoure. Les vignettes présentent un exemple avant le choix du site."
      },
      {
       "v": "1.27",
       "resume": "Le tri des équipements est amélioré et les navettes sont tracées comme le métro.",
       "detail": "Les cliniques privées ne figurent plus sur la carte. Les supérettes ne sont plus listées dans « Lieux à vérifier ». Les navettes automatiques CDGVAL et ORLYVAL sont tracées comme le métro."
      },
      {
       "v": "1.26.1",
       "resume": "Une sélection de parcelles peut être reprise sans repartir de zéro.",
       "detail": "Lorsque vous rouvrez « Par parcelles » après avoir cliqué sur « Terminer », les parcelles déjà choisies sont conservées. Vous pouvez en ajouter ou en retirer."
      }
     ]
    },
    {
     "date": "9 décembre 2026",
     "versions": [
      {
       "v": "1.26",
       "resume": "Le parcours passe à quatre onglets : Site, Cartes, Vérifier, PowerPoint.",
       "detail": "Les vignettes des cartes sont réalisées sur votre site. Une liste « À compléter ou corriger » et une fonction « Reprendre une opération » sont disponibles. Tous les réglages restent accessibles dans « Personnaliser cette carte »."
      },
      {
       "v": "1.25",
       "resume": "Les données se chargent toutes seules une fois le site posé.",
       "detail": "Les données se chargent une seconde après le choix du site ou la modification du cadre. Une barre de progression indique l'avancement. Le menu « Dépannage » est replié. Les boutons et les couleurs sont harmonisés."
      },
      {
       "v": "1.24",
       "resume": "Six cartes prédéfinies couvrent les besoins courants.",
       "detail": "Les cartes 1 à 6 couvrent la localisation, les abords, les zones du PLU (plan local d'urbanisme), la TVA réduite, le parcellaire et l'intérêt écologique. L'outil indique la partie du site en TVA réduite avec ses surfaces, ainsi que les parcelles du site et leur tableau. La carte écologique montre les ZNIEFF (zones naturelles d'intérêt écologique, faunistique et floristique), les bois et les espaces boisés classés."
      },
      {
       "v": "1.23",
       "resume": "La sélection des parcelles est plus souple. Un bouton permet de signaler un problème.",
       "detail": "Les parcelles voisines sont réunies même si un très léger écart les sépare. Une référence cadastrale peut être ajoutée à la sélection avant de cliquer sur « Terminer ». Les noms des arrêts se règlent par mode de transport. Les boutons « Signaler un problème » et « Nouveautés » sont ajoutés."
      }
     ]
    },
    {
     "date": "4 décembre 2026",
     "versions": [
      {
       "v": "1.22",
       "resume": "La carte arrive dans PowerPoint en plusieurs calques, avec une légende en un seul bloc.",
       "detail": "Les calques sont posés directement sur la diapositive. Les bus affichés sont limités aux lignes ayant un arrêt à 150 m du site. Les grands axes peuvent être tracés à partir de 0,05 pt d'épaisseur."
      }
     ]
    },
    {
     "date": "3 décembre 2026",
     "versions": [
      {
       "v": "1.21",
       "resume": "Dans PowerPoint, les textes passent toujours au-dessus des tracés.",
       "detail": "Dans le PowerPoint, tous les tracés sont placés sous les textes et les pictogrammes."
      },
      {
       "v": "1.20",
       "resume": "Le repère du site passe au-dessus de tout et les grands axes sont mieux dessinés.",
       "detail": "La mer est représentée en blanc. Les axes isolés sont retirés, les échangeurs sont dessinés et l'épaisseur des axes est libre."
      },
      {
       "v": "1.19",
       "resume": "Le repère du site est au choix et les icônes sont revues.",
       "detail": "Le journal de l'outil est en couleurs. Les zones situées en mer ou dans un pays voisin sont ignorées lors du chargement des données OpenStreetMap."
      },
      {
       "v": "1.18",
       "resume": "Les données OpenStreetMap sont préparées d'avance pour toute la France.",
       "detail": "Les données OpenStreetMap de toute la France sont téléchargées d'avance chaque mois. Les serveurs utilisés ont été revus."
      }
     ]
    },
    {
     "date": "2 décembre 2026",
     "versions": [
      {
       "v": "1.17",
       "resume": "Le cadre de la carte se déplace par rapport au site."
      }
     ]
    }
   ]
  },
  {
   "id": "axonometries",
   "nom": "Axonométries",
   "version": "2.5",
   "date": "31/12/2026",
   "journal": [
    {
     "date": "31 décembre 2026",
     "versions": [
      {
       "v": "2.5",
       "resume": "L'étude de capacité dit quand le logement n'est admis que sous condition.",
       "detail": "Le volume maximal et l'étude de capacité disent quand le plan local d'urbanisme (PLU) n'admet le logement que sous condition, par exemple pour un gardien, avec la zone et la phrase du règlement. Dans ce cas, l'étude n'annonce plus de nombre de logements."
      },
      {
       "v": "2.4",
       "resume": "Le volume maximal devient une image de présentation, et l'étude de capacité propose trois façons de l'occuper.",
       "detail": "Volume maximal : un volume en verre violet, posé ou soulevé. Soulevé, il montre la part à bâtir, la pleine terre et les toits plantés demandés par le plan local d'urbanisme (PLU). Nouveau, « Étude de capacité » : trois propositions d'immeubles, îlot ouvert, cour jardin et plots, contrôlées avec vos règles, avec la surface de plancher et le nombre de logements estimés. Comparez-les, créez une variante du projet, ajoutez-les à l'export."
      },
      {
       "v": "2.3",
       "resume": "Le volume maximal est dessiné en faces planes, et l'exemple s'ouvre dans son quartier.",
       "detail": "Volume maximal : des faces planes et des coins droits, à la place des marches. Un clic sur une face donne la règle du plan local d'urbanisme (PLU) qui lui donne cette forme. Le pied du volume se voit derrière les immeubles, et les bâtiments existants ne le traversent plus. Le volume annoncé est celui de la forme dessinée. L'exemple « Les Ateliers Kléber », projet fictif, s'ouvre en 3D avec les bâtiments du quartier, même sans réseau."
      },
      {
       "v": "2.2",
       "resume": "Dans le volume maximal, les parcs et jardins protégés sont retirés d'office.",
       "detail": "Volume maximal : le patrimoine paysager (parcs et jardins protégés par le plan local d'urbanisme, PLU) est retiré par défaut. Vous pouvez le remettre si le règlement permet de construire. Une hauteur écrite sur un trait du plan renvoie au règlement pour sa portée."
      }
     ]
    },
    {
     "date": "30 décembre 2026",
     "versions": [
      {
       "v": "2.1",
       "resume": "Le volume maximal d'un terrain se dessine en 3D, d'après les règles du PLU que vous confirmez.",
       "detail": "Nouveau, « Volume maximal d'après le PLU » (plan local d'urbanisme), dans la « Fiche PLU » : l'outil propose les règles de chaque zone avec leur source, vous les corrigez et vous les confirmez, puis il dessine l'enveloppe. Les espaces boisés classés et paysagers protégés sont retirés. Le volume n'entre dans vos images que si vous choisissez « Garder dans la scène ». Ce n'est ni un projet, ni une surface constructible."
      }
     ]
    },
    {
     "date": "28 décembre 2026",
     "versions": [
      {
       "v": "2.0.2",
       "resume": "La commune est celle qui contient le site, la population vient de l'INSEE avec son année, et le PowerPoint dit d'où vient la surface du terrain.",
       "detail": "La commune du site est celle qui le contient, la même que dans Cartes. À Paris, Lyon et Marseille, c'est la ville, avec l'arrondissement à côté à l'écran. La population est celle de l'INSEE (Institut national de la statistique et des études économiques), avec son année. Le PowerPoint donne la contenance du cadastre, ou la surface mesurée pour un périmètre dessiné, et dit laquelle. Un écart entre les deux surfaces est signalé au-delà de 2 % et de 20 m². Le modèle « Altarea » n'a plus le logo COGEDIM."
      }
     ]
    },
    {
     "date": "27 décembre 2026",
     "versions": [
      {
       "v": "2.0.1",
       "resume": "La surface, les zones et la version du PLU (plan local d'urbanisme) du site sont justes, et les mêmes que dans Cartes.",
       "detail": "La surface du site est juste et la même que dans Cartes : la contenance du cadastre, retrouvée pour un périmètre repris de Cartes, avec la surface mesurée à côté. La fiche PLU (plan local d'urbanisme) donne la version du document et des parts de zones justes, même quand une zone a plusieurs morceaux. Elle dit les zones seulement touchées et la part sans zone connue."
      }
     ]
    },
    {
     "date": "24 décembre 2026",
     "versions": [
      {
       "v": "2.0",
       "resume": "Un nouveau moteur 3D et quatre espaces à la place des dix étapes : Site, Projet, Phases et Exporter.",
       "detail": "Vous donnez un contour, un nombre de niveaux et un usage : les façades, les balcons et les vitrines se dessinent seuls. Quatre styles de dessin au choix, sans rien redessiner. Changer un niveau, une emprise ou un usage ouvre un essai, avec l'avant, l'après et l'écart : vous l'annulez, vous l'appliquez ou vous en faites une variante, à comparer côte à côte. Les phases montrent d'abord ce qui est à démolir, puis ce qui se construit, avec la même vue. Vous gardez vos vues, et chacune dit si elle est à jour. De nouvelles images s'ajoutent : vue éclatée, maquette isolée, hauteur étudiée. L'écran, les images, le PowerPoint et la vidéo ont le même dessin, et le fichier PowerPoint est plus léger. Vos scènes enregistrées s'ouvrent avec leurs surfaces, leurs couleurs et leurs phases."
      }
     ]
    },
    {
     "date": "22 décembre 2026",
     "versions": [
      {
       "v": "1.24",
       "resume": "L'outil a une nouvelle interface, plus claire, dans le style de Cartes et du portail.",
       "detail": "Les dix étapes sont en haut et un seul bouton mène à la suivante. Le dessin prend plus de place. À gauche, vous voyez les commandes de l'étape, puis le scénario phase par phase. Les commandes rares sont repliées : un clic sur leur titre les ouvre. Pour un bâtiment, la fiche montre d'abord la hauteur, la phase et l'usage, avec l'alerte si la hauteur du PLU (plan local d'urbanisme) est dépassée. Corriger, effacer, annuler et rétablir sont au-dessus du dessin à toutes les étapes. Aucune commande n'a été retirée, et les images exportées ne changent pas."
      },
      {
       "v": "1.23",
       "resume": "Les images sont plus nettes et le PowerPoint a le même format que celui de Cartes, avec une légende modifiable.",
       "detail": "La largeur des images se choisit, 1920, 2560 ou 3840 pixels, et les textes, les traits et la légende gardent la même proportion. Les noms d'îlots ne sont plus écrits sur les bâtiments. Les étiquettes et les flèches sont masquées au départ : une case les montre, et chaque texte se déplace en le glissant sur l'image. Le PowerPoint prend les deux modèles de l'outil Cartes, Altarea et Altarea + Cogedim, avec le titre, la commune, les sources utilisées, et une légende faite de textes et de formes modifiables. La vidéo sort à la largeur choisie et montre la dernière phase en entier."
      }
     ]
    },
    {
     "date": "11 décembre 2026",
     "versions": [
      {
       "v": "1.22",
       "resume": "L'interface et le manuel vouvoient l'utilisateur."
      },
      {
       "v": "1.21.1",
       "resume": "Le manuel est retouché."
      },
      {
       "v": "1.21",
       "resume": "Le logo ramène au portail."
      }
     ]
    },
    {
     "date": "9 décembre 2026",
     "versions": [
      {
       "v": "1.20",
       "resume": "Un bouton permet de signaler un problème."
      }
     ]
    },
    {
     "date": "8 décembre 2026",
     "versions": [
      {
       "v": "1.19",
       "resume": "Le sol et le stationnement sont suivis phase par phase."
      }
     ]
    },
    {
     "date": "2 décembre 2026",
     "versions": [
      {
       "v": "1.18",
       "resume": "Un projet fictif complet, « Les Ateliers Kléber », sert d'exemple pour apprendre.",
       "detail": "Le plan de faisabilité peut être fixé."
      }
     ]
    },
    {
     "date": "Avant le 2 décembre 2026",
     "versions": [
      {
       "v": "1.17",
       "resume": "L'outil résiste mieux aux situations inhabituelles.",
       "detail": "Trois situations sont concernées : une panne du service de l'IGN, une scène vide et un périmètre de seulement 10 m."
      },
      {
       "v": "1.16",
       "resume": "Les grands sites s'exportent sans dépasser les limites du navigateur."
      },
      {
       "v": "1.15",
       "resume": "Plan de faisabilité en PDF, rotation fluide et périmètre partagé avec Cartes.",
       "detail": "Le plan de faisabilité est pris en charge au format PDF. La vue tourne de façon fluide à la souris. Le plan au sol peut apparaître à partir d'une phase choisie. Le périmètre est partagé avec l'outil Cartes."
      },
      {
       "v": "1.13",
       "resume": "Le tracé gagne en précision."
      },
      {
       "v": "1.11",
       "resume": "La fiche PLU (plan local d'urbanisme) et les prix de vente sont intégrés."
      },
      {
       "v": "1.7",
       "resume": "Le dessin à main levée est disponible."
      }
     ]
    }
   ]
  }
 ],
 "sources": [
  {
   "id": "auteur",
   "titre": "Conception et développement",
   "court": "Auteur",
   "note": "Outils développés à partir de données publiques.",
   "lignes": [
    {
     "nom": "Sean John Fuks",
     "role": "Conception et développement des outils, pour l'équipe Altarea Développement Urbain"
    }
   ]
  },
  {
   "id": "base",
   "titre": "Fournisseurs de données",
   "court": "Données",
   "note": "Organismes qui produisent les données affichées.",
   "lignes": [
    {
     "nom": "Contributeurs OpenStreetMap",
     "role": "Lignes, gares, équipements",
     "plus": "Cartes"
    },
    {
     "nom": "IGN",
     "role": "Fonds de carte, photos aériennes, bâtiments, limites (BD TOPO, BD ORTHO, Plan IGN, Admin Express)",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "IGN Parcellaire Express",
     "role": "Parcelles cadastrales",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "Base Adresse Nationale",
     "role": "Adresses",
     "plus": "Cartes"
    },
    {
     "nom": "Île-de-France Mobilités",
     "role": "Lignes, arrêts et couleurs officielles",
     "plus": "Cartes"
    },
    {
     "nom": "Géoportail de l'urbanisme",
     "role": "Zones et prescriptions du PLU (plan local d'urbanisme)",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "Géorisques",
     "role": "Inondation, bruit, sols pollués, installations classées",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "INPN, PatriNat",
     "role": "ZNIEFF (zones naturelles d'intérêt écologique, faunistique et floristique)",
     "plus": "Cartes"
    },
    {
     "nom": "ANCT, par la Caisse des Dépôts",
     "role": "Quartiers prioritaires de la politique de la ville",
     "plus": "Cartes"
    },
    {
     "nom": "DVF",
     "role": "Demandes de valeurs foncières : prix des ventes immobilières",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "INSEE",
     "role": "Population et chiffres clés des communes",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "Cerema",
     "role": "Friches",
     "plus": "Cartes"
    },
    {
     "nom": "Ville de Paris",
     "role": "PLU et données ouvertes de Paris",
     "plus": "Cartes"
    },
    {
     "nom": "DDT",
     "role": "Directions départementales des territoires : risques et zones d'aménagement",
     "plus": "Cartes"
    }
   ]
  },
  {
   "id": "prise",
   "titre": "Services et API",
   "court": "Services",
   "note": "API : interface qu'un outil interroge pour obtenir une donnée.",
   "lignes": [
    {
     "nom": "Géoplateforme IGN",
     "role": "Cartes, données et géocodage",
     "plus": "data.geopf.fr"
    },
    {
     "nom": "API Carto IGN",
     "role": "Zonage d'urbanisme",
     "plus": "apicarto.ign.fr"
    },
    {
     "nom": "Edifiable",
     "role": "Règles des PLU, service privé",
     "plus": "edifiable.fr"
    },
    {
     "nom": "Overpass",
     "role": "Interrogation d'OpenStreetMap",
     "plus": "overpass-api.de"
    },
    {
     "nom": "Nominatim",
     "role": "Recherche d'adresse, en secours",
     "plus": "nominatim.openstreetmap.org"
    },
    {
     "nom": "API Adresse",
     "role": "Recherche d'adresse, en secours",
     "plus": "api-adresse.data.gouv.fr"
    },
    {
     "nom": "API Découpage administratif",
     "role": "Communes et intercommunalités",
     "plus": "geo.api.gouv.fr"
    },
    {
     "nom": "Île-de-France Mobilités",
     "role": "Données ouvertes des transports",
     "plus": "data.iledefrance-mobilites.fr"
    },
    {
     "nom": "Géorisques",
     "role": "Risques naturels et technologiques",
     "plus": "georisques.gouv.fr"
    },
    {
     "nom": "API du Cerema",
     "role": "Ventes immobilières",
     "plus": "apidf-preprod.cerema.fr"
    },
    {
     "nom": "API INSEE Mélodi",
     "role": "Statistiques communales",
     "plus": "api.insee.fr"
    },
    {
     "nom": "Paris Data",
     "role": "PLU de Paris",
     "plus": "opendata.paris.fr"
    },
    {
     "nom": "Géo-IDE",
     "role": "Données des DDT",
     "plus": "ogc.geo-ide.developpement-durable.gouv.fr"
    },
    {
     "nom": "Geofabrik",
     "role": "Extraits OpenStreetMap téléchargés d'avance"
    }
   ]
  },
  {
   "id": "code",
   "titre": "Technologies et bibliothèques",
   "court": "Technologies",
   "note": "Composants intégrés aux outils.",
   "lignes": [
    {
     "nom": "Leaflet 1.9.4",
     "role": "Affichage des cartes",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "Leaflet-Geoman",
     "role": "Dessin des périmètres",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "JSZip 3.10.1",
     "role": "Assemblage des fichiers PowerPoint",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "polygon-clipping 0.15.7",
     "role": "Calcul des surfaces",
     "plus": "Cartes et Axonométries"
    },
    {
     "nom": "Proj4js 2.12.1",
     "role": "Projections cartographiques",
     "plus": "Axonométries"
    },
    {
     "nom": "PDF.js",
     "role": "Lecture des plans en PDF",
     "plus": "Axonométries"
    },
    {
     "nom": "Sora et Lexend",
     "role": "Polices du portail, licence SIL Open Font License",
     "plus": "Portail"
    }
   ]
  },
  {
   "id": "serveur",
   "titre": "Hébergement",
   "court": "Hébergement",
   "note": "",
   "lignes": [
    {
     "nom": "GitHub Pages",
     "role": "Publication du portail et des outils"
    },
    {
     "nom": "GitHub Releases",
     "role": "Stockage des données téléchargées d'avance",
     "donnees": true
    }
   ]
  },
  {
   "id": "licence",
   "titre": "Licences et mentions légales",
   "court": "Licences",
   "note": "",
   "lignes": [
    {
     "nom": "ODbL",
     "role": "Open Database License : données OpenStreetMap"
    },
    {
     "nom": "Licence Ouverte Etalab 2.0",
     "role": "Données IGN et Base Adresse Nationale"
    },
    {
     "nom": "Autres sources",
     "role": "Les conditions de chaque source s'appliquent aux cartes et aux PowerPoint produits. La ligne de sources de chaque carte les rappelle."
    },
    {
     "nom": "Bibliothèques",
     "role": "Licences libres, rappelées dans l'en-tête de chaque composant."
    }
   ]
  }
 ],
 "archives": [
  {
   "nom": "Cartes 1.42",
   "lien": "archives/cartes-1.42/index.html"
  },
  {
   "nom": "Axonométries 1.22",
   "lien": "archives/axonometries-1.22/index.html"
  }
 ]
};
