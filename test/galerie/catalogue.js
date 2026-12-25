/* ============================================================================
   GALERIE ADU — MISE À JOUR

   Ce fichier est le catalogue unique de la galerie « Exemples ».
   Pour changer une image, une vidéo, une légende, un texte ou une série de
   phases, modifiez uniquement ce fichier et les médias rangés à côté de lui :

       galerie/cartes/          images et diapositives de Cartes
       galerie/axonometries/    images, diapositives et vidéo d'Axonométries
       galerie/vignettes/       petites images de la bande (448 × 280 px)

   Puis lancez :  node outils/verifier-galerie.mjs
   Procédure complète : GUIDE_GALERIE.md

   Règles
   - Déposer les exports d'origine, sans retouche, recadrage ni agrandissement.
     Seule conversion admise : WebP sans perte, pour les cartes lourdes.
   - Une production contient soit « image », soit « phases » (une série).
   - Toutes les images d'une série ont les mêmes dimensions et le même cadrage.
   - « diapositive » est facultatif, pour une production comme pour chaque phase
     d'une série. Sans lui, l'option Diapositive est masquée.
   - Les dimensions sont lues dans les fichiers : rien à saisir.
   ============================================================================ */
window.GALERIE = {
  operation: "Les Ateliers Kléber, Montreuil",
  statut: "Projet fictif",

  outils: [
    {
      id: "cartes",
      nom: "Cartes",
      productions: [
        {
          titre: "Le site et ses abords",
          texte: "Le métro, trois lignes de bus choisies avec leurs couleurs, leurs numéros et leurs arrêts, les écoles, les équipements et les quartiers prioritaires (QPV, quartier prioritaire de la politique de la ville).",
          image: "galerie/cartes/Abords.webp",
          diapositive: "galerie/cartes/Abords_diapositive.webp",
          vignette: "galerie/vignettes/Abords.jpg",
          credits: "Plan IGN (Géoplateforme), Île-de-France Mobilités (tracés, gares, référentiel des lignes), © contributeurs OpenStreetMap (ODbL), extrait Geofabrik du 01/12/2026, arrêts des bus : Île-de-France Mobilités, arrêts et lignes associées (ODbL), noms des rues : IGN BD TOPO, QPV au 1er janvier 2024 (Caisse des Dépôts), consultés le 25/12/2026. Traitement ADU."
        },
        {
          titre: "Localisation",
          texte: "Le site dans sa commune, avec le métro, le tramway et le RER dans leurs couleurs officielles.",
          image: "galerie/cartes/Localisation.webp",
          diapositive: "galerie/cartes/Localisation_diapositive.webp",
          vignette: "galerie/vignettes/Localisation.jpg",
          credits: "Plan IGN (Géoplateforme), Île-de-France Mobilités (tracés, gares, référentiel des lignes), IGN Admin Express (limites administratives), consultés le 25/12/2026. Traitement ADU."
        },
        {
          titre: "Zones du PLU",
          texte: "Les zones du PLU (plan local d'urbanisme) autour du site, avec leur nom et le plan toujours lisible dessous.",
          image: "galerie/cartes/Zones.webp",
          diapositive: "galerie/cartes/Zones_diapositive.webp",
          vignette: "galerie/vignettes/Zones.jpg",
          credits: "Plan IGN (Géoplateforme), noms des rues : IGN BD TOPO, zonage : Géoportail de l'urbanisme (PLUi Est Ensemble du 23/02/2026, PLUi Paris-Est-Marne et Bois du 15/10/2026), consultés le 25/12/2026. Traitement ADU."
        },
        {
          titre: "TVA réduite",
          texte: "Les quartiers prioritaires (QPV), la bande de 300 m où l'accession est à TVA réduite, et la part du site concernée. Ici, aucune.",
          image: "galerie/cartes/TVA.webp",
          diapositive: "galerie/cartes/TVA_diapositive.webp",
          vignette: "galerie/vignettes/TVA.jpg",
          credits: "Plan IGN (Géoplateforme), noms des rues : IGN BD TOPO, QPV au 1er janvier 2024 (Caisse des Dépôts), surfaces en TVA réduite calculées par l'outil sur le contour du site et les QPV 2024, consultés le 25/12/2026. Traitement ADU."
        }
      ]
    },
    {
      id: "axonometries",
      nom: "Axonométries",
      productions: [
        {
          titre: "Le phasage de l'opération",
          vignette: "galerie/vignettes/Phasage.jpg",

          /* Rythme de la lecture automatique, en secondes. Valeurs de la vidéo exportée par l'outil. */
          pause: 3,
          fondu: 1,

          /* « rang » remplace le nom de la phase au-dessus du titre, quand l'étape n'est pas une phase de travaux. */
          phases: [
            {
              nom: "Site actuel",
              titre: "",
              rang: "Avant travaux",
              texte: "Le site avant travaux. Les commerces à conserver sont déjà repérés en orange.",
              image: "galerie/axonometries/Phase_1.jpg",
              diapositive: "galerie/axonometries/Phase_1_diapositive.jpg"
            },
            {
              nom: "Phase 1",
              titre: "À démolir",
              texte: "En rouge, ce que la phase 1 démolit : la plus grande partie du bâti existant.",
              image: "galerie/axonometries/Phase_2.jpg",
              diapositive: "galerie/axonometries/Phase_2_diapositive.jpg"
            },
            {
              nom: "Phase 1",
              titre: "Démolitions et îlot A",
              construit: "Les logements de l'îlot A",
              image: "galerie/axonometries/Phase_3.jpg",
              diapositive: "galerie/axonometries/Phase_3_diapositive.jpg"
            },
            {
              nom: "Phase 2",
              titre: "À démolir",
              texte: "En rouge, les bâtiments encore présents du côté du futur îlot C.",
              image: "galerie/axonometries/Phase_4.jpg",
              diapositive: "galerie/axonometries/Phase_4_diapositive.jpg"
            },
            {
              nom: "Phase 2",
              titre: "Parc et îlot B",
              construit: "Le parc et son plan d'eau, l'école, les bureaux et activités",
              image: "galerie/axonometries/Phase_5.jpg",
              diapositive: "galerie/axonometries/Phase_5_diapositive.jpg"
            },
            {
              nom: "Phase 3",
              titre: "Îlot C",
              construit: "Les logements de l'îlot C",
              image: "galerie/axonometries/Phase_6.jpg",
              diapositive: "galerie/axonometries/Phase_6_diapositive.jpg"
            },
            {
              nom: "Projet final",
              titre: "",
              rang: "Après travaux",
              texte: "L'opération achevée. Toutes les phases reprennent leur couleur.",
              image: "galerie/axonometries/Phase_7.jpg",
              diapositive: "galerie/axonometries/Phase_7_diapositive.jpg"
            }
          ],

          /* Légende affichée à côté de l'image. « des » : première étape où l'élément apparaît (0 = état initial).
             « seulement » : liste des étapes où il se voit, s'il disparaît ensuite. Mêmes noms, ordre et couleurs que la légende du PowerPoint exporté.
             « bord » : couleur du contour, si elle diffère. « trait » : une ligne au lieu d'un carré. */
          legende: [
            { nom: "À démolir", couleur: "#E2897B", seulement: [1, 3] },
            { nom: "Logements", couleur: "#DE689C", des: 2 },
            { nom: "Bureaux et activités", couleur: "#3C78BE", des: 4 },
            { nom: "École", couleur: "#FFCD00", des: 4 },
            { nom: "Commerces conservés", couleur: "#F8B040", des: 0 },
            { nom: "Commerce en rez-de-chaussée", couleur: "#F59600", des: 2 },
            { nom: "Activités en rez-de-chaussée", couleur: "#5B93C9", des: 4 },
            { nom: "Parc", couleur: "#3C9646", des: 4 },
            { nom: "Plan d'eau", couleur: "#468CCD", des: 4 },
            { nom: "Périmètre du site", couleur: "#4B0B61", trait: true, des: 0 },
            { nom: "Bâti existant", couleur: "#F0EEEA", bord: "#8A7F92", des: 0 }
          ],

          /* Vidéo exportée par l'outil, proposée au téléchargement. Retirer la ligne s'il n'y en a pas. */
          video: "galerie/axonometries/Phasage.mp4",

          credits: "IGN BD TOPO, Géoplateforme, téléchargées le 25/12/2026. Traitement ADU.",
          notes: [
            "Les hauteurs sont illustratives, sans validation du PLU (plan local d'urbanisme)."
          ]
        },
        {
          titre: "La page d'ouverture",
          texte: "Le projet en pleine page, avec le nom de l'opération et l'adresse, pour commencer la présentation.",
          image: "galerie/axonometries/Ouverture.jpg",
          vignette: "galerie/vignettes/Ouverture.jpg",
          credits: "IGN BD TOPO, Géoplateforme, téléchargées le 25/12/2026. Traitement ADU.",
          notes: ["Les hauteurs sont illustratives, sans validation du PLU (plan local d'urbanisme)."]
        },
        {
          titre: "La page de conclusion",
          texte: "Le projet de nuit et ses surfaces, calculées par l'outil à partir des volumes dessinés.",
          image: "galerie/axonometries/Conclusion.jpg",
          vignette: "galerie/vignettes/Conclusion.jpg",
          credits: "IGN BD TOPO, Géoplateforme, téléchargées le 25/12/2026. Traitement ADU.",
          notes: ["Projet fictif : les surfaces ne correspondent à aucune opération réelle."]
        }
      ]
    }
  ]
};
