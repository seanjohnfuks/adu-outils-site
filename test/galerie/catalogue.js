/* ============================================================================
   GALERIE ADU — MISE À JOUR

   Ce fichier est le catalogue unique de la galerie « Voir un exemple ».
   Pour changer une image, une vidéo, une légende, un texte ou une série de
   phases, modifiez uniquement ce fichier et les médias rangés à côté de lui :

       galerie/cartes/          images exportées par Cartes
       galerie/axonometries/    images et vidéo exportées par Axonométries

   Puis lancez :  node outils/verifier-galerie.mjs
   Procédure complète : GUIDE_GALERIE.md

   Règles
   - Déposer les exports d'origine, sans retouche, recadrage ni agrandissement.
     Seule conversion admise : WebP sans perte, pour les cartes lourdes.
   - Une production contient soit « image », soit « phases » (une série).
   - Toutes les images d'une série ont les mêmes dimensions et le même cadrage.
   - « diapositive » est facultatif. Sans lui, l'option Diapositive est masquée.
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
          texte: "Le site sur photographie aérienne, avec la ligne 9 du métro, les bus, les écoles, les équipements et les quartiers prioritaires (QPV, quartier prioritaire de la politique de la ville).",
          image: "galerie/cartes/Quartier.jpg",
          credits: "IGN BD ORTHO (Géoplateforme), Île-de-France Mobilités (tracés, gares, référentiel des lignes), © contributeurs OpenStreetMap (ODbL), extrait Geofabrik du 01/12/2026, QPV au 1er janvier 2024 (Caisse des Dépôts), consultés le 23/12/2026. Traitement ADU."
        },
        {
          titre: "Les réseaux de transport",
          texte: "Métro, tramway et RER dans leurs couleurs officielles, sur un fond de plan sans texte qui laisse ressortir les lignes et la commune du site.",
          image: "galerie/cartes/Reseau.png",
          credits: "Plan IGN (Géoplateforme), Île-de-France Mobilités (tracés, gares, référentiel des lignes), IGN Admin Express (limites administratives), consultés le 23/12/2026. Traitement ADU."
        }
      ]
    },
    {
      id: "axonometries",
      nom: "Axonométries",
      productions: [
        {
          titre: "Le phasage de l'opération",

          /* Rythme de la lecture automatique, en secondes. Valeurs de la vidéo exportée par l'outil. */
          pause: 3,
          fondu: 1,

          phases: [
            {
              nom: "Site actuel",
              titre: "",
              texte: "Le site avant travaux. Les commerces à conserver sont déjà repérés en orange.",
              image: "galerie/axonometries/Plan_V2_0.png"
            },
            {
              nom: "Phase 1",
              titre: "Démolitions et îlot A",
              demoli: "La plus grande partie du bâti existant",
              construit: "Les logements de l'îlot A",
              image: "galerie/axonometries/Plan_V2_1.png"
            },
            {
              nom: "Phase 2",
              titre: "Parc et îlot B",
              demoli: "Les bâtiments encore présents du côté du futur îlot C",
              construit: "Le parc et son bassin, l'école, les bureaux et activités",
              image: "galerie/axonometries/Plan_V2_2.png"
            },
            {
              nom: "Phase 3",
              titre: "Îlot C",
              texte: "L'opération est achevée.",
              construit: "Les logements de l'îlot C",
              image: "galerie/axonometries/Plan_V2_3.png"
            }
          ],

          /* Légende affichée à côté de l'image. « des » : première phase où l'élément apparaît (0 = état initial).
             Les couleurs sont relevées sur les images exportées. */
          legende: [
            { nom: "Bâti existant", couleur: "#D6D6DC", des: 0 },
            { nom: "Commerces conservés", couleur: "#F59600", des: 0 },
            { nom: "Logements", couleur: "#FF78B3", des: 1 },
            { nom: "Bureaux et activités", couleur: "#458ADA", des: 2 },
            { nom: "École", couleur: "#FFEC00", des: 2 },
            { nom: "Parc", couleur: "#5CA664", des: 2 },
            { nom: "Bassin", couleur: "#4385C3", des: 2 }
          ],

          /* Vidéo exportée par l'outil, proposée au téléchargement. Retirer la ligne s'il n'y en a pas. */
          video: "galerie/axonometries/Kleber_V2.mp4",

          credits: "Plan IGN et BD TOPO, Géoplateforme, téléchargés le 15/12/2026. Axonométries ADU.",
          notes: [
            "Les hauteurs sont illustratives, sans validation du PLU (plan local d'urbanisme).",
            "Les aplats beiges sont les empreintes du fond de plan. Ils peuvent subsister après une démolition."
          ]
        }
      ]
    }
  ]
};
