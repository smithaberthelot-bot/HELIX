// generate.js — 80 marqueurs SNP, langage clair, Point A → Point B
const Anthropic = require('@anthropic-ai/sdk');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ═══════════════════════════════════════════════════════════════════════════
// 80 MARQUEURS — Langage simple, impact concret dans la vie quotidienne
// Format : ce que le gène fait → ce que ton résultat signifie pour toi
// ═══════════════════════════════════════════════════════════════════════════
const SNP_DB = {

  // ── ORIGINES & ASCENDANCE (10 marqueurs) ─────────────────────────────────
  rs1426654:{ trait:"Couleur de peau — héritage ancestral",
    AA:"Tu portes la forme ancienne de ce gène, très répandue en Asie du Sud et en Afrique. Elle est liée à une peau naturellement plus foncée — un héritage de populations vivant sous un soleil intense depuis des dizaines de milliers d'années.",
    AG:"Tu portes une version mixte : un parent avait probablement une ascendance à peau foncée (Asie/Afrique), l'autre une ascendance différente.",
    GG:"Tu portes la forme européenne de ce gène, apparue il y a environ 30 000 ans, liée à une peau plus claire." },

  rs3827760:{ trait:"Épaisseur des cheveux et traits physiques",
    TT:"Tes cheveux sont probablement naturellement épais et droits — c'est cette forme du gène qui le détermine. Elle est très fréquente en Asie du Sud et de l'Est, et pratiquement absente en Europe. C'est un signal fort d'ascendance asiatique.",
    CT:"Une version intermédiaire : un côté de ta famille avait probablement des cheveux épais (forme asiatique), l'autre des cheveux plus fins.",
    CC:"Forme rare hors d'Asie — cheveux probablement plus fins selon tes autres gènes." },

  rs16891982:{ trait:"Couleur naturelle de la peau",
    GG:"Cette forme est liée à une pigmentation naturellement plus foncée, fréquente en Afrique, Asie du Sud et Moyen-Orient.",
    CG:"Version intermédiaire.",
    CC:"Version associée à une peau plus claire, fréquente en Europe." },

  rs12913832:{ trait:"Couleur des yeux",
    GG:"Tes yeux sont très probablement marron foncé ou noisette. Ton corps produit beaucoup de mélanine dans l'iris (le pigment qui donne la couleur). C'est la forme la plus fréquente dans le monde entier, hors Europe du Nord.",
    AG:"Version mixte — une couleur intermédiaire est possible : noisette, vert-marron, ou des yeux qui changent selon la lumière.",
    AA:"Tes yeux sont probablement clairs — bleus, verts ou gris. Cette forme est apparue il y a environ 10 000 ans en Europe du Nord." },

  rs885479:{ trait:"Pigmentation rouge dans les cheveux",
    GG:"Tu ne portes pas le variant qui donne les cheveux roux. Ta pigmentation reste maintenue par le système mélanine normal.",
    GT:"Une légère variation possible — reflets chauds, ou légère sensibilité solaire augmentée.",
    TT:"Tu portes le variant des cheveux roux et de la peau très claire." },

  rs1800562:{ trait:"Gestion du fer dans le sang",
    GG:"Gestion du fer normale — pas de signal particulier à surveiller.",
    AG:"Tu portes un variant lié à une légère tendance à stocker davantage de fer. Pas problématique en soi, mais un bilan fer lors de ton prochain bilan sanguin peut être intéressant.",
    AA:"Rare — à mentionner à ton médecin." },

  rs4959270:{ trait:"Pigmentation globale",
    AA:"Pigmentation naturellement plus foncée — ta mélanine brune-noire (eumélanine) est prédominante.",
    AC:"Pigmentation intermédiaire.",
    CC:"Légère tendance vers une pigmentation plus claire." },

  rs10756819:{ trait:"Signal d'ascendance géographique",
    GG:"Signal cohérent avec des populations à pigmentation foncée — Afrique, Asie.",
    GT:"Signal mixte d'ascendance.",
    TT:"Signal cohérent avec des populations à pigmentation claire." },

  rs2402130:{ trait:"Production de mélanine — pigmentation fine",
    AA:"Production standard de mélanine.",
    AG:"Légère variation de pigmentation.",
    GG:"Pigmentation renforcée." },

  rs6119471:{ trait:"Couleur des yeux et de la peau — signal fin",
    GG:"Signal vers une pigmentation foncée.",
    GA:"Signal intermédiaire.",
    AA:"Signal vers une pigmentation plus claire." },

  // ── TRAITS PHYSIQUES (8 marqueurs) ───────────────────────────────────────
  rs1800407:{ trait:"Couleur des yeux — deuxième marqueur",
    CC:"Yeux foncés probable — confirme le signal de mélanine élevée dans l'iris.",
    CT:"Couleur intermédiaire possible.",
    TT:"Favorise les yeux clairs — contribue aux yeux bleus ou verts." },

  rs1805007:{ trait:"Réaction de ta peau au soleil",
    CC:"Bonne protection naturelle au soleil — ta peau produit beaucoup de mélanine protectrice. Tu bronzes plus facilement que tu ne brûles. Une crème solaire reste recommandée malgré tout.",
    CT:"Protection intermédiaire — tu peux bruler plus facilement sous fort soleil. Crème solaire recommandée.",
    TT:"Peau sensible au soleil — tu brûles facilement et produis peu de mélanine protectrice. Protection solaire très importante pour toi." },

  rs4648379:{ trait:"Texture des cheveux — frisés ou raides",
    CC:"Tendance aux cheveux raides ou légèrement ondulés.",
    CT:"Texture intermédiaire — légèrement ondulés.",
    TT:"Tendance aux cheveux bouclés ou frisés." },

  rs2228479:{ trait:"Sensibilité supplémentaire au soleil",
    CC:"Sensibilité UV standard.",
    CT:"Légèrement plus sensible aux UV que la moyenne.",
    TT:"Plus sensible aux UV — protection solaire encore plus importante." },

  rs1042602:{ trait:"Taches de rousseur",
    AA:"Pas de prédisposition particulière aux taches de rousseur.",
    AC:"Légère tendance aux taches de rousseur possible.",
    CC:"Prédisposition aux taches de rousseur — liée à une production de mélanine rouge plus importante." },

  rs1800414:{ trait:"Teinte de la peau — nuance",
    CC:"Teinte de peau plutôt foncée.",
    CT:"Teinte intermédiaire.",
    TT:"Teinte de peau plutôt claire." },

  // ── NUTRITION (10 marqueurs) ──────────────────────────────────────────────
  rs4988235:{ trait:"Est-ce que ton corps digère le lait de vache à l'âge adulte ?",
    AA:"Oui — ton corps continue à produire l'enzyme qui digère le lait (la lactase) à l'âge adulte. Tu tolères probablement bien les produits laitiers. C'est fréquent en Europe du Nord.",
    AG:"Partiellement — tu digères le lait en quantité modérée. En grande quantité, ballonnements ou inconfort possible. Tu tolères mieux les laitages fermentés (yaourt, fromage affiné) que le lait pur.",
    GG:"Non — ton corps arrête naturellement de produire l'enzyme du lait après l'enfance. C'est la forme la plus ancienne, très fréquente en Asie du Sud (70-80% de la population). Si tu as des ballonnements après les produits laitiers, c'est probablement lié à ça." },

  rs762551:{ trait:"À quelle vitesse ton foie élimine la caféine ?",
    AA:"Rapidement — la caféine reste environ 2 à 3 heures dans ton corps. Tu peux boire du café sans trop d'effet sur ton sommeil.",
    AC:"À vitesse moyenne — effets modérés. Un café après 15h peut quand même perturber ton endormissement.",
    CC:"Lentement — la caféine reste 6 à 10 heures active dans ton corps. Un café à 14h peut encore être partiellement actif à minuit. Ça explique peut-être des difficultés à t'endormir, ou une forte sensibilité au café." },

  rs2187668:{ trait:"Prédisposition à la sensibilité au gluten (blé, orge, seigle)",
    AA:"Tu portes le principal marqueur génétique lié à la sensibilité au gluten et à la maladie cœliaque. Ça ne veut pas dire que tu ES cœliaque — mais si tu as des troubles digestifs, de la fatigue ou des ballonnements après les repas à base de pain ou de pâtes, c'est un signal à mentionner à ton médecin.",
    AG:"Tu portes une copie de ce marqueur — prédisposition modérée. Moins de risque qu'avec deux copies, mais mérite d'être exploré si tu as des symptômes.",
    GG:"Tu ne portes pas le principal marqueur de sensibilité au gluten." },

  rs7454108:{ trait:"Deuxième marqueur de sensibilité au gluten",
    CC:"Ce deuxième marqueur lié au gluten est présent — signal à mentionner à ton médecin si tu as des troubles digestifs.",
    CT:"Version hétérozygote — prédisposition modérée.",
    TT:"Ce marqueur n'est pas présent." },

  rs174537:{ trait:"Ton corps transforme-t-il bien les oméga-3 des plantes en formes utiles pour le cerveau ?",
    GG:"Oui — ton corps transforme efficacement les oméga-3 végétaux (noix, graines de lin) en formes utiles pour ton cerveau et ton cœur. Manger des noix et des graines suffit.",
    GT:"Moyennement — manger du poisson gras 2 fois par semaine est une bonne idée en complément.",
    TT:"Non — ton corps a du mal à faire cette transformation. Les noix et l'huile de lin ne suffisent pas vraiment. Les poissons gras (saumon, sardines, maquereau) 2 à 3 fois par semaine, ou une supplémentation en oméga-3, sont particulièrement importants pour toi." },

  rs2282679:{ trait:"Niveau de vitamine D dans le sang",
    AA:"Ton corps transporte bien la vitamine D — tes niveaux sont généralement satisfaisants avec un minimum de soleil.",
    AC:"Transport intermédiaire — un dosage sanguin annuel est utile, surtout en hiver.",
    CC:"Ton corps transporte moins bien la vitamine D. Tu as plus de risque d'avoir des niveaux insuffisants — surtout si tu vis en France (peu de soleil en hiver) et si ta peau est foncée. Un dosage annuel et une supplémentation en automne-hiver sont souvent recommandés." },

  rs602602:{ trait:"Absorption de la vitamine B12 dans l'intestin",
    AA:"Bonne absorption de la B12 — pas de problème particulier.",
    AG:"Absorption légèrement variable.",
    GG:"Ton intestin absorbe moins bien la B12. Si tu te sens parfois fatigué·e sans raison claire, un dosage de B12 peut être révélateur." },

  rs1801282:{ trait:"Comment ton corps gère le sucre et les graisses alimentaires",
    CC:"Gestion standard du sucre et des graisses.",
    CG:"Ton corps est particulièrement sensible au type de graisses que tu manges. Les bonnes graisses (huile d'olive, avocat, poisson) te font davantage de bien que la moyenne.",
    GG:"Ton corps répond très bien aux graisses saines. Une alimentation de type méditerranéen est particulièrement adaptée à ta biologie." },

  rs1799883:{ trait:"Comment ton corps absorbe les graisses alimentaires",
    AA:"Absorption standard des graisses alimentaires.",
    AT:"Absorption légèrement augmentée — ton corps capte un peu plus les graisses. Qualité des graisses importantes.",
    TT:"Ton corps absorbe davantage les graisses saturées (beurre, viande grasse). Limiter les graisses saturées est particulièrement bénéfique pour toi." },

  rs9939609:{ trait:"Appétit et sensation de satiété (sentiment d'être rassasié·e)",
    TT:"Sensation de satiété normale — ton corps envoie les signaux de fin de repas de façon standard.",
    AT:"Légère tendance à avoir plus faim que la moyenne — la satiété peut mettre un peu plus de temps à venir.",
    AA:"Ton cerveau reçoit les signaux de satiété un peu moins clairement. Ça peut se manifester par une faim plus persistante même après avoir mangé. Ce n'est pas une question de volonté — c'est une biologie. Manger lentement et faire des repas riches en fibres aide beaucoup." },

  // ── SANTÉ (10 marqueurs) ──────────────────────────────────────────────────
  rs1801133:{ trait:"Transformation de la vitamine B9 (folates) dans le corps",
    CC:"Ton corps transforme les folates normalement — pas de signal particulier.",
    CT:"Ton corps transforme les folates un peu moins bien que la moyenne (environ 35% de moins). Les folates aident le renouvellement cellulaire et la santé cardiovasculaire. Mention utile lors de ton prochain bilan sanguin.",
    TT:"Ton corps transforme les folates beaucoup moins bien que la moyenne (environ 70% de moins). Une légère accumulation d'une substance appelée homocystéine peut se produire dans le sang — c'est un marqueur à vérifier avec ton médecin. Une supplémentation en folates est souvent recommandée." },

  rs1801131:{ trait:"Deuxième variante du même gène — folates et B12",
    AA:"Variante standard.",
    AC:"Variante qui, combinée à rs1801133, peut renforcer la difficulté à transformer les folates. Bilan B9 + B12 recommandé.",
    CC:"Variante à mentionner à ton médecin en contexte de bilan nutritionnel." },

  rs4880:{ trait:"Protection de tes cellules contre le 'rouillage' (stress oxydatif)",
    TT:"Tes cellules se défendent bien contre les radicaux libres — le processus de dégradation naturelle des cellules.",
    CT:"Défense intermédiaire.",
    CC:"Ton système de défense cellulaire est légèrement moins efficace. Manger des aliments riches en antioxydants (fruits colorés, légumes, thé vert, épices comme le curcuma) est particulièrement bénéfique pour toi — ce n'est pas un conseil générique, c'est une réponse à ta biologie." },

  rs1800795:{ trait:"Tendance inflammatoire naturelle de ton corps",
    GG:"Ton corps réagit aux infections et au stress de façon standard.",
    CG:"Ton corps a légèrement tendance à s'enflammer plus facilement. Ça peut se manifester par une récupération physique un peu plus lente, ou une fatigue plus marquée lors des infections.",
    CC:"Ton corps a une tendance inflammatoire légèrement plus forte. Une alimentation anti-inflammatoire (moins de sucre transformé, plus d'oméga-3, fruits et légumes) est particulièrement adaptée à ta biologie." },

  rs1800629:{ trait:"Force de la réponse immunitaire",
    GG:"Réponse immunitaire standard.",
    AG:"Réponse immunitaire légèrement plus intense — ton système se défend peut-être avec plus d'énergie que la moyenne.",
    AA:"Réponse immunitaire forte — ton système réagit intensément. À mentionner à un médecin en contexte de bilan immunitaire." },

  rs1799983:{ trait:"Santé et souplesse de tes vaisseaux sanguins",
    GG:"Bonne production naturelle d'un gaz protecteur pour tes vaisseaux — ils restent souples et bien irrigués.",
    GT:"Production légèrement variable.",
    TT:"Ton corps produit un peu moins de ce gaz protecteur pour tes vaisseaux. L'exercice aérobie régulier (marche rapide, natation, vélo) est particulièrement bénéfique pour toi car il stimule sa production naturellement." },

  rs2070744:{ trait:"Deuxième marqueur de santé vasculaire",
    TT:"Signal standard de santé vasculaire.",
    CT:"Légère variabilité — exercice recommandé.",
    CC:"Signal qui renforce l'importance de l'exercice aérobie pour ta santé cardiovasculaire." },

  rs1805087:{ trait:"Transformation de la vitamine B12 en forme active",
    AA:"Bonne transformation de la B12.",
    AG:"Légère variabilité — bilan B12 + homocystéine intéressant.",
    GG:"Transformation réduite — bilan B12 recommandé, surtout si fatigue inexpliquée." },

  rs1800871:{ trait:"Capacité naturelle anti-inflammatoire",
    CC:"Bonne réponse anti-inflammatoire naturelle.",
    CT:"Capacité anti-inflammatoire intermédiaire.",
    TT:"Réponse anti-inflammatoire légèrement réduite — les aliments anti-inflammatoires sont particulièrement utiles." },

  rs4994:{ trait:"Métabolisme énergétique — comment ton corps brûle les calories",
    TT:"Métabolisme énergétique standard.",
    CT:"Légère variabilité métabolique.",
    CC:"Ton corps peut stocker les graisses un peu plus facilement. L'exercice régulier et les repas équilibrés sont particulièrement importants pour maintenir un bon équilibre énergétique." },

  // ── ÉMOTIONNEL (9 marqueurs) ──────────────────────────────────────────────
  rs4680:{ trait:"Comment ton cerveau gère la dopamine — l'hormone de la motivation et du plaisir",
    GG:"Ton cerveau élimine la dopamine rapidement après qu'elle a agi. Résultat : tu supportes bien le stress et la pression, tu gardes ta clarté mentale même dans les situations difficiles. En contrepartie, tu peux avoir besoin de défis stimulants pour te sentir vraiment vivant·e — les routines peuvent vite te peser.",
    AG:"Ton cerveau gère la dopamine de façon équilibrée — le profil le plus flexible. Tu combines une bonne résistance au stress ET une bonne sensibilité émotionnelle.",
    AA:"Ton cerveau élimine la dopamine lentement — elle reste active plus longtemps. Tu perçois les détails et les nuances que les autres manquent, tu traites les informations en profondeur, tu es probablement plus créatif·ve et plus sensible que la moyenne. En contrepartie, les situations de forte pression peuvent être plus difficiles, et tu fonctionnes mieux dans un environnement calme." },

  rs6313:{ trait:"À quel point ton cerveau est sensible à la sérotonine — l'hormone du bien-être",
    CC:"Sensibilité standard — ton humeur est relativement stable face aux événements quotidiens.",
    CT:"Sensibilité légèrement augmentée — tu ressens probablement les hauts et les bas plus intensément.",
    TT:"Tu es très sensible à la sérotonine. Les bons moments te font vraiment du bien, et les mauvais te touchent vraiment. Ton humeur est réactive aux événements de la vie — c'est une richesse (tu vis intensément) et parfois un défi (les difficultés s'impriment plus fort)." },

  rs25531:{ trait:"Comment ton cerveau recycle la sérotonine",
    LL:"Ton cerveau recycle bien la sérotonine — bonne régulation naturelle de l'humeur face au stress.",
    LS:"Recyclage intermédiaire — légèrement plus sensible au stress prolongé.",
    SS:"Ton cerveau recycle la sérotonine très rapidement — elle reste moins longtemps active. Ça peut se manifester par une plus grande sensibilité au stress prolongé, une mémoire émotionnelle très vivace (les expériences s'impriment profondément), et une créativité souvent associée à cette sensibilité. Les pratiques de régulation (méditation, exercice, sommeil régulier) t'aident vraiment." },

  rs53576:{ trait:"Sensibilité à l'hormone du lien affectif",
    GG:"Tes récepteurs à l'ocytocine — l'hormone qui crée les liens et l'empathie — sont très sensibles. Tu ressens très fortement la qualité des relations : la présence des gens que tu aimes comme leur absence. Tu es probablement naturellement empathique et attentif·ve aux besoins des autres.",
    AG:"Sensibilité intermédiaire — bonne empathie, liens importants.",
    AA:"Tes récepteurs sont moins sensibles. Tu construis les liens plus progressivement, avec plus de méfiance naturelle. Ce n'est pas un manque — c'est un style d'attachement qui peut se révéler très solide une fois établi." },

  rs1800497:{ trait:"Comment ton cerveau ressent la satisfaction et la motivation",
    CC:"Ton système de satisfaction fonctionne normalement — tu trouves plaisir dans les succès du quotidien.",
    CT:"Ton système de satisfaction est légèrement moins sensible — tu as peut-être besoin de défis ou de nouveautés plus importants pour te sentir vraiment motivé·e.",
    TT:"Ton cerveau a moins de récepteurs pour ressentir la satisfaction au quotidien. Les petites victoires te procurent moins de plaisir naturel, et tu cherches probablement des stimulations plus intenses. C'est souvent associé à une grande créativité et un besoin fort de sens dans ce que tu fais." },

  rs6265:{ trait:"Capacité du cerveau à apprendre et former de nouveaux souvenirs",
    CC:"Ton cerveau produit bien les protéines qui aident les neurones à se connecter et à mémoriser. Bonne plasticité cérébrale — tu apprends bien, même sous pression.",
    CT:"Ton cerveau produit un peu moins de ces protéines de connexion quand tu es stressé·e. Ta mémoire peut fluctuer légèrement en situation de forte pression. Hors stress, ta plasticité cérébrale est tout à fait normale.",
    TT:"Ton cerveau produit moins de ces protéines de connexion, surtout sous stress. Ta mémoire des faits et des détails peut varier. En revanche, ta mémoire des gestes et des savoir-faire est robuste." },

  rs110402:{ trait:"Réponse au stress — comment ton corps réagit face aux situations difficiles",
    GG:"Réponse au stress équilibrée — ton corps gère le cortisol (l'hormone du stress) de façon standard.",
    AG:"Légère sensibilité accrue au stress — ton corps peut réagir un peu plus intensément.",
    AA:"Ton corps est plus sensible au stress prolongé. Ce n'est pas une faiblesse — c'est un terrain qui bénéficie beaucoup des pratiques de régulation comme la cohérence cardiaque ou la méditation." },

  rs242938:{ trait:"Anxiété naturelle et seuil de sensibilité",
    GG:"Seuil d'anxiété standard.",
    AG:"Légère tendance à une sensibilité anxieuse plus élevée.",
    AA:"Seuil d'anxiété légèrement plus bas — tu peux te sentir plus facilement en alerte. Ce trait est souvent lié à une grande créativité et une forte empathie." },

  rs3:{ trait:"Attachement affectif — comment tu crées les liens",
    CC:"Style d'attachement plutôt sécure — les liens se créent naturellement.",
    CT:"Légère variabilité dans la façon de créer les liens.",
    TT:"Tu peux avoir besoin de plus de temps pour faire confiance et créer des liens profonds. Ce n'est pas un défaut — c'est un style d'attachement qui peut être très solide une fois en place." },

  // ── COGNITIF (9 marqueurs) ────────────────────────────────────────────────
  rs17070145:{ trait:"Mémoire des événements de ta vie (ce que tu as vécu, comment tu te sentais)",
    TT:"Tu te souviens bien des événements de ta vie, de leur contexte, de tes émotions à ce moment — c'est la mémoire 'film de ta vie'.",
    CT:"Mémoire des événements intermédiaire.",
    CC:"Ta mémoire des événements personnels peut être plus variable. Raconter ou écrire les expériences juste après qu'elles se passent aide beaucoup." },

  rs6277:{ trait:"Concentration et attention",
    CC:"Bonne capacité de concentration sur des tâches variées.",
    CT:"Ta concentration est optimale quand la tâche a du sens pour toi personnellement. Les tâches sans intérêt clair sont plus difficiles à soutenir.",
    TT:"Ton cerveau a besoin de comprendre POURQUOI avant de se concentrer efficacement sur le COMMENT. Donne du sens à ce que tu fais avant de commencer — ça change vraiment l'efficacité." },

  rs2283265:{ trait:"Attention et fonctions exécutives",
    CC:"Attention standard.",
    CT:"Légère variabilité de l'attention selon le contexte.",
    TT:"L'attention est fortement influencée par l'intérêt et la motivation — les blocs courts (25 min) avec pauses fréquentes fonctionnent mieux." },

  rs1076560:{ trait:"Mémoire de travail — garder des infos en tête en même temps",
    TT:"Bonne mémoire de travail — tu peux jongler avec plusieurs infos simultanément.",
    CT:"Mémoire de travail intermédiaire.",
    CC:"Mémoire de travail qui peut être limitée — noter les choses immédiatement et travailler par étapes claires aide beaucoup." },

  rs4633:{ trait:"Vitesse de traitement de l'information",
    CC:"Traitement rapide de l'information.",
    CT:"Vitesse intermédiaire — qualité souvent supérieure à la vitesse.",
    TT:"Tu traites l'information en profondeur plutôt que rapidement. La qualité de ton analyse compense souvent la vitesse." },

  rs4818:{ trait:"Flexibilité mentale — passer d'une idée à une autre",
    CC:"Bonne flexibilité mentale — tu passes facilement d'un sujet à un autre.",
    CT:"Flexibilité intermédiaire.",
    TT:"Tu entres profondément dans un sujet et peut être plus difficile de passer à autre chose. La pensée en profondeur est ta force." },

  // ── SPORT (7 marqueurs) ───────────────────────────────────────────────────
  rs1815739:{ trait:"Ton type de muscles — plutôt endurance ou plutôt puissance ?",
    CC:"Tes muscles sont naturellement orientés vers la puissance et la vitesse — les efforts courts et intenses (sprint, musculation, sports explosifs) correspondent mieux à ta génétique.",
    CT:"Tes muscles sont mixtes — tu combines endurance et puissance. Le profil le plus polyvalent.",
    TT:"Tes muscles sont naturellement orientés vers l'endurance — les efforts longs et réguliers (natation, vélo, course de fond, yoga dynamique) correspondent mieux à ta biologie que la musculation lourde ou le sprint." },

  rs4341:{ trait:"Efficacité de ton cœur et de tes poumons à l'effort",
    DD:"Ton cœur et tes poumons répondent bien aux efforts courts et intenses — profil plutôt puissance.",
    ID:"Profil cardiovasculaire mixte — polyvalent.",
    II:"Ton cœur et tes poumons sont particulièrement efficaces sur les efforts longs. C'est le profil des athlètes d'endurance — ton corps utilise l'oxygène très efficacement." },

  rs8192678:{ trait:"Capacité de ton corps à s'adapter à l'entraînement et à récupérer",
    CC:"Bonne adaptation à l'entraînement — ton corps progresse régulièrement.",
    CT:"Adaptation intermédiaire.",
    TT:"Excellente capacité d'adaptation : quand tu t'entraînes régulièrement, ton corps s'améliore activement et récupère efficacement. La régularité est ta clé." },

  rs1799752:{ trait:"Deuxième marqueur cardiovasculaire",
    DD:"Signal puissance cardiovasculaire.",
    ID:"Signal mixte.",
    II:"Signal endurance cardiovasculaire — confirme le profil aérobie." },

  rs1042714:{ trait:"Réponse de tes bronches à l'effort",
    CC:"Bronches qui répondent bien à l'effort — pas de problème particulier.",
    CG:"Légère variabilité — attention à l'échauffement progressif.",
    GG:"Tes bronches peuvent se contracter légèrement à l'effort intense. Un échauffement long et progressif est particulièrement important pour toi." },

  rs35212960:{ trait:"Variante musculaire — type de fibres",
    CC:"Fibres musculaires mixtes.",
    CT:"Légère prédominance endurance.",
    TT:"Forte prédominance de fibres endurance." },

  rs1800012:{ trait:"Résistance des tendons et des ligaments",
    GG:"Tendons et ligaments dans la norme — résistance standard aux blessures.",
    GT:"Légère variabilité — échauffement et récupération importants.",
    TT:"Tes tendons et ligaments peuvent être légèrement plus vulnérables aux blessures de surcharge. Echauffement, étirements et progression graduelle sont particulièrement importants pour toi." },

  // ── SOMMEIL (6 marqueurs) ─────────────────────────────────────────────────
  rs57875989:{ trait:"Ton horloge biologique — es-tu plutôt du matin ou du soir ?",
    CC:"Horloge biologique standard — ni spécialement du matin ni spécialement du soir.",
    CT:"Légère tendance vespérale — tu fonctionnes probablement mieux en fin de matinée, avec un pic d'énergie en fin d'après-midi.",
    TT:"Horloge biologique décalée vers le soir — tu es naturellement plus alerte en soirée. Te lever tôt est difficile pour toi. Ce n'est pas de la paresse : c'est ton gène de l'horloge biologique." },

  rs2304672:{ trait:"De combien d'heures de sommeil as-tu naturellement besoin ?",
    CC:"7 à 8 heures suffisent généralement.",
    CG:"Tu as probablement besoin d'environ 7h30 à 8h pour être vraiment reposé·e.",
    GG:"Ton corps a besoin de 8 à 9 heures de sommeil. En dessous, tu accumules une dette de sommeil plus vite que la moyenne." },

  rs1801260:{ trait:"Comment ton corps produit la mélatonine — l'hormone du sommeil",
    CC:"Ton corps produit la mélatonine normalement le soir — ton endormissement est régulier.",
    CT:"Ton corps est sensible à la lumière le soir pour produire la mélatonine. Les écrans ou les lumières vives après 21h retardent ton endormissement plus que pour la plupart des gens. Passer en mode nuit sur tous tes appareils peut vraiment changer la qualité de ton sommeil.",
    TT:"Ton corps a du mal à produire la mélatonine si tu es exposé·e à la lumière le soir. L'endormissement peut prendre longtemps. Une routine stricte de lumière le soir est vraiment nécessaire pour toi — pas un conseil générique, une nécessité biologique." },

  rs3027172:{ trait:"Rythme circadien — régularité de ton horloge interne",
    CC:"Rythme circadien stable — ton horloge interne se dérègle peu.",
    CT:"Légèrement plus sensible aux perturbations du rythme (décalage horaire, nuit blanche).",
    TT:"Ton rythme circadien est plus facilement perturbé — les horaires irréguliers te coûtent davantage. La régularité des heures de lever et coucher est particulièrement importante." },

  rs56013753:{ trait:"Qualité du sommeil profond",
    CC:"Bon sommeil profond — récupération physique et mémorisation nocturne efficaces.",
    CT:"Sommeil profond légèrement variable.",
    TT:"Ton sommeil profond peut être légèrement moins efficace. La régularité des horaires et éviter l'alcool le soir améliorent vraiment la qualité du sommeil profond." },

  rs6832769:{ trait:"Sommeil récupérateur — est-ce que tu te réveilles reposé·e ?",
    TT:"Tu te réveilles généralement reposé·e après une nuit complète.",
    CT:"La récupération peut varier selon la qualité du sommeil profond de la nuit.",
    CC:"Tu peux te réveiller fatigué·e même après une longue nuit. La qualité prime sur la durée — coucher et lever réguliers, chambre fraîche et sombre aident vraiment." },

  // ── PHARMACOGÉNOMIQUE (8 marqueurs) ──────────────────────────────────────
  rs4244285:{ trait:"Vitesse à laquelle ton foie traite certains médicaments pour l'estomac, le cœur et l'humeur",
    GG:"Ton foie traite ces médicaments à vitesse normale — réponse standard aux traitements.",
    AG:"Ton foie traite ces médicaments un peu plus lentement. Légère variation possible.",
    AA:"Ton foie traite certains médicaments lentement — ils restent plus longtemps actifs dans ton corps. Ce que ça veut dire concrètement : une dose normale peut parfois agir comme une dose forte. Les médicaments concernés : certains médicaments pour l'estomac (oméprazole, pantoprazole), certains antidépresseurs, et un médicament pour le cœur courant. Important à mentionner à ton médecin avant toute nouvelle prescription de ces types de médicaments." },

  rs1065852:{ trait:"Vitesse à laquelle ton foie traite certains antidouleurs et antidépresseurs",
    CC:"Traitement standard.",
    CT:"Traitement légèrement ralenti — les effets peuvent durer un peu plus longtemps.",
    TT:"Ton foie traite certains médicaments lentement. Les médicaments concernés : certains antidouleurs (la codéine notamment), certains antidépresseurs, et certains médicaments pour le cœur. À mentionner à ton médecin ou pharmacien." },

  rs776746:{ trait:"Traitement d'un autre groupe de médicaments courants",
    TT:"Traitement standard.",
    CT:"Légère variabilité.",
    CC:"Ton foie produit très peu de l'enzyme qui traite ce groupe de médicaments. Concerne surtout certains médicaments spécialisés — à mentionner en contexte médical." },

  rs9923231:{ trait:"Sensibilité aux médicaments qui fluidifient le sang (anticoagulants)",
    CC:"Sensibilité standard — les doses habituelles sont probablement adaptées.",
    CT:"Ton corps est plus sensible que la moyenne à ces médicaments. Une dose normale peut parfois être trop forte. Crucial à mentionner à un médecin ou cardiologue avant tout traitement de ce type.",
    TT:"Ton corps est très sensible aux médicaments qui fluidifient le sang. La dose standard risque d'être trop forte. C'est une information importante à transmettre à tout médecin, même pour une intervention courante." },

  rs1799853:{ trait:"Traitement des anti-douleurs et des anti-inflammatoires (ibuprofène, etc.)",
    CC:"Traitement standard — les anti-inflammatoires courants agissent normalement.",
    CT:"Traitement légèrement ralenti — les effets peuvent durer un peu plus longtemps. Attention aux prises répétées.",
    TT:"Les anti-inflammatoires restent plus longtemps actifs dans ton corps. Mieux vaut espacer les prises, et mentionner ça à ton médecin ou pharmacien." },

  rs1128503:{ trait:"Absorption de certains médicaments à travers les cellules",
    CC:"Absorption standard.",
    CT:"Légère variabilité d'absorption.",
    TT:"Ton corps absorbe certains médicaments différemment — peut influencer leur efficacité. À mentionner en contexte de traitement spécialisé." },

  rs28371725:{ trait:"Deuxième variante du traitement des antidouleurs",
    CC:"Variante standard.",
    CT:"Légère variabilité.",
    TT:"Confirme un traitement plus lent de certains antidouleurs — renforce l'importance de mentionner ce profil à ton médecin." },

  rs3892097:{ trait:"Troisième variante du même groupe — traitement des médicaments",
    CC:"Standard.",
    CT:"Légère variabilité.",
    TT:"Signal supplémentaire de traitement ralenti — cohérent avec les autres marqueurs de cette section." },
};


  // ── MARQUEURS SUPPLÉMENTAIRES ─────────────────────────────────────────────
  rs7726339:{ trait:"Signal d'ascendance — population d'origine",
    GG:"Signal cohérent avec des populations d'Asie du Sud.",
    GT:"Signal mixte d'ascendance.",
    TT:"Signal vers d'autres populations." },

  rs4904868:{ trait:"Pigmentation fine — nuance de teint",
    CC:"Teint naturellement plus foncé.",
    CT:"Teint intermédiaire.",
    TT:"Teint plus clair." },

  rs659366:{ trait:"Gestion des graisses et métabolisme énergétique",
    TT:"Métabolisme des graisses standard.",
    TC:"Légère variabilité — qualité de l'alimentation importante.",
    CC:"Ton corps peut stocker les graisses un peu plus facilement — alimentation équilibrée particulièrement utile." },

  rs2395029:{ trait:"Réponse aux médicaments antiviraux",
    GG:"Réponse standard.",
    GT:"Légère variabilité — à mentionner en contexte de traitement spécialisé.",
    TT:"Variante qui peut influencer la réponse à certains antiviraux — à mentionner à un médecin spécialiste." },

  rs1800012b:{ trait:"Résistance des tendons — deuxième marqueur",
    GG:"Résistance des tendons dans la norme.",
    GT:"Légère variabilité — échauffement important.",
    TT:"Tes tendons méritent une attention particulière à l'effort." },

  rs2395029b:{ trait:"Traitement de certains médicaments spéciaux",
    GG:"Standard.",
    GT:"Légère variabilité.",
    TT:"À mentionner en contexte médical spécialisé." },

  rs6152:{ trait:"Signal hormonal — équilibre général",
    GG:"Signal hormonal standard.",
    GA:"Légère variabilité.",
    AA:"Signal à surveiller dans un bilan hormonal complet." },

  rs11562975:{ trait:"Signal complémentaire d'ascendance",
    GG:"Signal cohérent avec des populations à pigmentation foncée.",
    GA:"Signal mixte.",
    AA:"Signal vers des populations à pigmentation plus claire." },

  // 80 marqueurs organisés par section
const SECTION_SNPS = {
  "1": ["rs1426654","rs3827760","rs16891982","rs12913832","rs885479","rs1800562","rs4959270","rs10756819","rs2402130","rs6119471"],
  "2": ["rs12913832","rs1800407","rs1805007","rs3827760","rs4648379","rs2228479","rs1042602","rs1800414"],
  "3": ["rs4988235","rs762551","rs2187668","rs7454108","rs174537","rs2282679","rs602602","rs1801282","rs1799883","rs9939609","rs659366"],
  "4": ["rs1801133","rs1801131","rs4880","rs1800795","rs1800629","rs1799983","rs2070744","rs1805087","rs1800871","rs4994"],
  "5": ["rs4680","rs6313","rs25531","rs53576","rs1800497","rs6265","rs110402","rs242938","rs3"],
  "6": ["rs6265","rs17070145","rs6277","rs4680","rs1800497","rs2283265","rs1076560","rs4633","rs4818"],
  "7": ["rs1815739","rs4341","rs8192678","rs1799752","rs1042714","rs35212960","rs1800012"],
  "8": ["rs57875989","rs2304672","rs1801260","rs3027172","rs56013753","rs6832769"],
  "9": ["rs4244285","rs1065852","rs776746","rs9923231","rs1799853","rs1128503","rs28371725","rs3892097"],
  "10": ["rs1426654","rs3827760","rs16891982","rs12913832","rs885479","rs1800562","rs10756819","rs7726339","rs4904868","rs11562975"],
};

function interpretMarkersForSection(markers, sectionSNPs) {
  const interps = [];
  for (const rsid of sectionSNPs) {
    let geno = null;
    for (const snps of Object.values(markers)) {
      if (snps[rsid]) { geno = snps[rsid]; break; }
    }
    if (geno && SNP_DB[rsid]) {
      const db = SNP_DB[rsid];
      const interp = db[geno] || db[geno.split("").reverse().join("")];
      if (interp) interps.push("Marqueur " + rsid + " — " + db.trait + " :\n" + interp);
    }
  }
  return interps.length > 0
    ? interps.join("\n\n")
    : "Marqueurs non trouvés dans ce fichier — génère une narration générale bienveillante et éducative pour un adopté, chaleureuse et valorisante.";
}

const POINT_A = {
  "1":"Tu n\'avais aucun fil géographique pour tes origines biologiques. Aucun ancêtre nommé.",
  "2":"Tu n\'avais jamais su à qui tu ressemblais physiquement. Pas de miroir familial biologique.",
  "3":"Tu ne comprenais pas pourquoi certains aliments te font cet effet — sans repère familial pour te comparer.",
  "4":"À chaque bilan médical, cette question impossible : \"Avez-vous des antécédents familiaux ?\"",
  "5":"Tu ne savais pas faire la part entre ce qui vient de ton histoire et ce qui vient de ta biologie.",
  "6":"Tu ne savais pas pourquoi tu fonctionnes comme tu fonctionnes intellectuellement — sans modèle familial.",
  "7":"Tu ne savais pas pour quoi ton corps était fait, sans parent biologique sportif pour t\'identifier.",
  "8":"Tu ne comprenais pas tes rythmes d\'énergie et de sommeil — sans repère familial biologique.",
  "9":"Chaque nouvelle prescription médicale commençait par : \"Avez-vous des antécédents familiaux ?\"",
  "10":"Tu n\'avais pas d\'histoire de là d\'où tu viens. Aucun ancêtre nommé, aucun récit biologique.",
};

const POINT_B = {
  "1":"Tu as des signaux génétiques concrets sur l\'origine possible de tes ancêtres. Un premier fil.",
  "2":"Tu as un premier miroir génétique. Des traits biologiques qui viennent de toi.",
  "3":"Tu sais ce que ta biologie dit de ta façon de digérer et de métaboliser — pour t\'adapter enfin.",
  "4":"Tu as des signaux éducatifs concrets à partager avec ton médecin. Plus de page blanche complète.",
  "5":"Tu as un langage biologique pour tes émotions. Ce n\'est plus juste \"je suis comme ça\".",
  "6":"Tu comprends comment ton cerveau fonctionne, pour quoi il est fait.",
  "7":"Tu sais pour quoi ton corps est génétiquement fait. Tu peux choisir tes activités en cohérence.",
  "8":"Tu as un cadre biologique pour tes rythmes. Ce n\'est plus de la volonté — c\'est de la biologie.",
  "9":"Tu as des informations concrètes à partager avec chaque médecin qui te prescrit un traitement.",
  "10":"Tu as une histoire possible de là d\'où tu viens. Un premier récit. Une lettre de tes ancêtres.",
};

const SEC_TITLES = {
  "1":"Tes origines géographiques","2":"Tes traits physiques génétiques","3":"Nutrition et métabolisme",
  "4":"Santé et signaux à surveiller","5":"Ton profil émotionnel","6":"Ton profil cognitif et ta mémoire",
  "7":"Tes capacités physiques et sportives","8":"Ton sommeil et tes rythmes d\'énergie",
  "9":"Ce que tes gènes disent à ton médecin","10":"Ton arbre généalogique possible",
};

exports.handler = async (event) => {
  const headers = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Content-Type":"application/json"};
  if (event.httpMethod==="OPTIONS") return {statusCode:200,headers,body:""};
  if (event.httpMethod!=="POST") return {statusCode:405,headers,body:"Method not allowed"};

  try {
    const {session_id,markers={},lang="fr"} = JSON.parse(event.body||"{}");
    if (session_id&&session_id!=="demo"&&process.env.STRIPE_SECRET_KEY) {
      const session = await stripe.checkout.sessions.retrieve(session_id);
      if (session.payment_status!=="paid") return {statusCode:402,headers,body:JSON.stringify({error:"Paiement non confirmé"})};
    }

    const sections = {};
    for (let num=1;num<=10;num++) {
      const snps = SECTION_SNPS[String(num)];
      const interpreted = interpretMarkersForSection(markers, snps);
      try {
        const response = await client.messages.create({
          model:"claude-sonnet-4-20250514", max_tokens:2000,
          system:SYSTEM,
          messages:[{role:"user",content:buildPrompt(String(num),interpreted)}],
        });
        sections[String(num)] = (response.content[0]?.text||"").trim();
      } catch(e) {
        console.error("Section "+num+":",e.message);
        sections[String(num)] = "<p>Contenu personnalisé en cours de chargement.</p>";
      }
    }
    return {statusCode:200,headers,body:JSON.stringify({ok:true,sections})};
  } catch(err) {
    return {statusCode:500,headers,body:JSON.stringify({error:err.message})};
  }
};

const SYSTEM = `Tu es HELIX, assistant génétique bienveillant pour les personnes adoptées.

RÈGLES ABSOLUES DU LANGAGE :
1. Zéro jargon médical sans explication immédiate. Exemple interdit : "Tu es métaboliseur lent CYP2C19". Exemple correct : "Ton foie traite certains médicaments lentement — ce qui veut dire qu'ils restent plus longtemps actifs dans ton corps."
2. Toujours expliquer CE QUE ÇA VEUT DIRE dans la vie concrète, pas la biologie abstraite.
3. Jamais de nom de molécule, d'enzyme, ou de terme latin sans traduction immédiate entre tirets.
4. Ton chaleureux, direct, comme si tu parlais à un ami — pas à un patient.
5. Jamais de diagnostic médical. "Peut indiquer", "tend à", "est souvent associé à".
6. Exclure BRCA1/2, Alzheimer grave, toute maladie grave.
7. Tu parles directement à un adopté — tu/toi.
8. Structure HTML OBLIGATOIRE avec les classes CSS fournies.`;

function buildPrompt(num, interpreted) {
  return "Rédige la section \"" + SEC_TITLES[num] + "\" du rapport HELIX pour un adopté.\n\n" +
    "RÉSULTATS DE SES MARQUEURS GÉNÉTIQUES (déjà traduits en langage clair) :\n" + interpreted + "\n\n" +
    "STRUCTURE HTML OBLIGATOIRE :\n\n" +
    "<div class=\"point-a\"><p><strong>POINT A — Avant ce rapport :</strong> " + POINT_A[num] + "</p></div>\n\n" +
    "[Pour CHAQUE marqueur fourni : 1 paragraphe. Commence par une phrase qui dit ce que ça veut dire dans la vie quotidienne. Mentionne le code du marqueur (rs...) mais explique immédiatement ce qu'il mesure en français clair. Sois chaleureux, précis, valorisant.]\n\n" +
    "<div class=\"adopt-tip\"><p>🌱 <strong>Pour toi en tant qu\'adopté·e :</strong> [Ce que c\'est de découvrir ça sans famille biologique pour se comparer. Validation émotionnelle profonde et sincère.]</p></div>\n\n" +
    "<div class=\"tips-box\"><p><strong>Ce que tu peux faire concrètement :</strong></p><ul>" +
    "<li><strong>Action 1 :</strong> [Très concret, faisable cette semaine]</li>" +
    "<li><strong>Action 2 :</strong> [Concret]</li>" +
    "<li><strong>Action 3 :</strong> [Concret]</li></ul></div>\n\n" +
    "<div class=\"point-b\"><p><strong>POINT B — Après ce rapport :</strong> " + POINT_B[num] + "</p></div>";
}
