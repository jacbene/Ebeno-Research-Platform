# Rapport comparatif — Ebeno Cloud face au marché CAQDAS

**Date de vérification :** 3 décembre 2026
**Périmètre :** prix SaaS affichés dans le dépôt Ebeno et informations publiques des éditeurs Dedoose, ATLAS.ti et MAXQDA.
**Nature de l'analyse :** comparaison documentaire, pas un audit de sécurité, un test de charge, ni une validation des prix par devis.

## Synthèse exécutive

### Tarifs

Les prix Ebeno Cloud sont **agressifs sur le segment individuel et petites équipes** :

- **Pro :** 12 € / mois ou 120 € / an.
- **Institution :** 99 € / mois pour 10 utilisateurs, puis 8 € / mois par utilisateur supplémentaire.

À titre de comparaison, Dedoose affiche 17,95 USD par mois actif pour un compte individuel, 15,95 USD par utilisateur et par mois pour 2 à 5 utilisateurs, et 13,95 USD par utilisateur et par mois à partir de 6 utilisateurs. Ebeno affiche donc un prix nominal plus bas pour son forfait Institution, mais les monnaies, les prestations, le traitement des taxes et les limites ne sont pas identiques. Il ne faut pas en déduire une économie nette sans devis comparable.

### Niveau technique

Ebeno présente une **largeur fonctionnelle compétitive** pour une plateforme web : gestion de projets, codage, collaboration temps réel, transcription, fonctions IA, exports et API/webhooks. Son socle documenté est une architecture web moderne et conventionnelle.

Cependant, le dépôt et les pages examinés ne suffisent pas à démontrer une maturité technique équivalente à celle d'éditeurs établis pour un achat institutionnel à grande échelle. Les éléments qui restent à prouver ou documenter comprennent notamment les essais de charge, les engagements de disponibilité, la résidence des données, SSO/SCIM, les certifications, l'interopérabilité CAQDAS complète et les engagements de support. Le test E2E Docker disponible est un smoke test de six parcours, pas un test de charge ou une validation de la production cloud.

**Verdict :** bon positionnement prix/fonctionnalités pour chercheurs et laboratoires sensibles au budget ; positionnement institutionnel prometteur, mais la page tarifaire doit mieux expliciter les limites d'usage et le niveau de service, et la maturité opérationnelle doit être étayée par des éléments vérifiables.

## 1. Tarifs Ebeno Cloud

Les montants ci-dessous proviennent de la [page Tarifs du dépôt](./frontend/src/pages/PricingPage.tsx), et non d'une vérification de factures ou du parcours de paiement en production.

| Offre Ebeno | Prix affiché | Contenu annoncé |
|---|---:|---|
| Gratuit / Étudiant | 0 € / mois | 1 projet actif, 50 actions IA / mois, 1 h de transcription annoncée |
| Pro mensuel | 12 € / mois | Projets illimités, 2 000 actions IA / mois, 10 h de transcription / mois annoncées, IA avancée, export PDF et Word |
| Pro annuel | 120 € / an | Équivalent à 10 € / mois ; la page annonce deux mois offerts |
| Institution SaaS | 99 € / mois pour 10 utilisateurs | 10 000 actions IA / mois partagées, facturation centralisée, support prioritaire ; 8 € / mois par utilisateur supplémentaire |

### Coût annuel Institution calculé à partir du tarif publié

Formule pour plus de dix sièges : `12 × (99 € + 8 € × (nombre d'utilisateurs - 10))`.

| Utilisateurs | Coût mensuel | Coût annuel |
|---:|---:|---:|
| 10 | 99 € | 1 188 € |
| 14 | 131 € | 1 572 € |
| 20 | 179 € | 2 148 € |
| 50 | 419 € | 5 028 € |

Les calculs supposent douze mois facturés, sans réduction, taxes ou frais supplémentaires.

## 2. Repères tarifaires du marché

| Éditeur / formule | Prix public consulté | Éléments de comparaison |
|---|---:|---|
| **Ebeno Pro** | 120 € / an | Prix annuel individuel et quota de 2 000 actions IA / mois affichés. Les heures de transcription sont annoncées, mais le compteur de durée n'est pas documenté ; aucun quota de stockage n'est publié. |
| **Ebeno Institution** | 99 € / mois pour 10 utilisateurs, puis 8 € / utilisateur / mois | Tarif en euros, 10 000 actions IA mensuelles partagées et support prioritaire annoncés. Aucun délai de support ni quota de stockage publié ; durée de transcription et conditions complètes à confirmer. |
| **Dedoose — Individual** | 17,95 USD par mois actif | L'éditeur précise qu'une formule annuelle est aussi disponible, sans que son prix soit établi ici. |
| **Dedoose — Small Group** | 15,95 USD par utilisateur / mois (2–5 utilisateurs) | Collaboration temps réel, rôles et toutes les fonctions annoncées. |
| **Dedoose — Large Group** | 13,95 USD par utilisateur / mois (6+ utilisateurs) | Tarif par siège ; plans organisationnels annuels Premier (jusqu'à 20 utilisateurs) et Enterprise (utilisateurs illimités) sur devis. Ces plans annoncent SSO, administration centralisée, formation, ateliers, heures de permanence, responsable de compte et reporting personnalisé. |
| **ATLAS.ti** | Prix numérique non retenu | Le site officiel décrit un produit Windows/Mac/Web, collaboration temps réel, licences multi-utilisateurs par sièges simultanés et support 24/5. La page d'achat consultée ne rendait pas un tarif exploitable ; une promotion de 10 % était annoncée jusqu'au 4 décembre 2026, sans prix de référence vérifié ici. |
| **MAXQDA** | Pas de prix cloud comparable retenu | Produit principalement desktop Windows/Mac. TeamCloud ajoute un espace cloud de 25 Go par licence pour un responsable et jusqu'à quatre collaborateurs ; les participants ont également besoin d'une licence MAXQDA compatible. Le flux documenté repose sur le partage et l'import des travaux dans le projet principal, plutôt que sur l'édition simultanée d'un même projet partagé. |

Les prix Dedoose sont affichés en USD et ne sont pas convertis en euros ici. Les formules individuelles « mois actif », les sièges SaaS, les licences desktop et les contrats organisationnels n'ont pas le même mode de facturation. Une comparaison finale doit utiliser le même nombre de personnes, la même période, le même traitement fiscal et le même périmètre de support.

### Lecture du positionnement prix

- **Individuel :** le prix annuel Ebeno Pro de 120 € est attractif en valeur affichée. Dedoose est tarifé en dollars et par mois actif ; on ne peut pas conclure précisément sans prix annuel effectif et taux de change.
- **10 utilisateurs :** Ebeno Institution coûte 1 188 € par an. Dedoose Large Group, à 13,95 USD × 10 × 12, représente 1 674 USD pour douze mois facturés, avant tout ajustement de taxes. Ce rapprochement nominal n'est pas une comparaison monétaire normalisée ; Dedoose propose également un plan organisationnel annuel avec des prestations de formation/support et un prix sur devis.
- **50 utilisateurs :** Ebeno Institution représente 5 028 € par an selon la grille actuelle ; Dedoose Large Group représente 8 370 USD par an pour douze mois. Le forfait Dedoose Enterprise, lui, est sur devis. L'écart ne prouve pas à lui seul un avantage commercial : il faut vérifier le nombre de sièges, le stockage, l'usage IA, le support, les taxes et les conditions du devis Ebeno.
- **Positionnement :** Ebeno paraît orienté vers des chercheurs et petits/moyens laboratoires qui veulent une suite intégrée à prix contrôlé. Dedoose présente un niveau de service organisationnel plus explicitement décrit sur sa page publique. ATLAS.ti et MAXQDA mettent en avant des capacités et des modalités de licence différentes.

## 3. Comparaison technique

Les éléments Ebeno sont ceux annoncés dans le [README](./README.md), les sources du dépôt et le [rapport E2E Docker](./RAPPORT_TEST_E2E_DOCKER.md). Les fonctionnalités des concurrents sont tirées de leurs pages officielles citées en fin de rapport. Ce tableau compare les capacités documentées, pas la qualité, la vitesse ou la sécurité mesurées en conditions réelles.

| Domaine | Ebeno Cloud | Dedoose | ATLAS.ti | MAXQDA |
|---|---|---|---|---|
| **Accès** | SPA web React/Vite, API Node.js/Express | Plateforme cloud accessible sur le web | Applications Windows/Mac et Web ; applications mobiles annoncées | Application desktop Windows/Mac ; cloud complémentaire TeamCloud |
| **Collaboration** | Socket.IO, espaces d'organisation, chat et édition collaborative annoncés | Collaboration temps réel sur toutes les formules ; rôles par projet | Collaboration Web temps réel ; licences multi-utilisateurs à sièges simultanés | Échange d'un projet via TeamCloud ; travail hors ligne et import/merge par le responsable |
| **Analyse qualitative** | Codage manuel et assisté, mémos, projets, analyse thématique, recherche et statistiques de projet annoncés | Analyse qualitative et méthodes mixtes ; comparaison entre codeurs et mesures de fiabilité annoncées | Codage et analyse assistés par IA ; applications desktop et Web | Codage/retrieval, mémos, outils de texte quantitatif, méthodes mixtes, visualisation et export REFI-QDA annoncés |
| **IA et transcription** | Fournisseurs en cascade selon la configuration : Ollama/DeepSeek/OpenAI ; Whisper/Deepgram/OpenAI pour l'audio | Cloud ; la page tarifaire examinée annonce toutes les fonctions, sans établir le détail des fournisseurs ni le traitement exact de chaque fonction IA | Intégration OpenAI annoncée ; codage automatique et transcription IA | AI Assist, transcription, résumés et suggestion de codes ; modèles locaux mentionnés pour AI Assist Premium |
| **Administration institutionnelle** | Facturation centralisée et support prioritaire annoncés ; aucun délai de réponse public ni SSO/SCIM décrit dans l'offre consultée | Plans organisationnels avec SSO, administration centralisée, formation et gestion de compte annoncés | Gestion des licences concurrentes et support mondial 24/5 annoncés | Licences réseau ; TeamCloud limité à un responsable et quatre collaborateurs par licence |
| **Interopérabilité** | Export NVivo/ATLAS.ti annoncé comme roadmap v2.6 dans le README ; aucun support d'échange REFI-QDA démontré dans les éléments consultés | Export et import à vérifier selon les formats et le scénario institutionnel | Échange entre Web et Desktop annoncé ; formats externes à valider selon besoins | Import/export REFI-QDA annoncé, ainsi que l'export de projets et résultats |
| **Preuve de robustesse publique consultée** | 6 tests E2E Docker : smoke fonctionnel frontend/API/PostgreSQL ; pas de benchmark de charge cloud dans le rapport | Les pages produit indiquent collaboration et sécurité ; aucune mesure indépendante de disponibilité/charge incluse dans cette comparaison | Les pages produit annoncent collaboration, support et licences ; aucune mesure indépendante de disponibilité/charge incluse ici | Documentation produit et licences détaillées ; aucun test de charge tiers comparé ici |

### Appréciation technique

**Atouts Ebeno**

- Le produit couvre plusieurs étapes du travail de recherche dans une seule interface : projets, documents, transcription, codage, IA et collaboration.
- Le prix public est simple à comprendre par rapport aux offres individuelles et au forfait de dix utilisateurs.
- La pile documentée (TypeScript/React, Node.js, PostgreSQL, API REST et Socket.IO) est courante et permet une évolution rapide.
- Le dépôt contient des contrôles applicatifs utiles : authentification JWT, 2FA TOTP, limitation de débit, en-têtes de sécurité, journaux d'audit et fonctions d'export/suppression RGPD.

**Écarts à combler face aux offres institutionnelles établies**

- **Interoperabilité :** l'export vers NVivo/ATLAS.ti apparaît encore en roadmap ; MAXQDA documente déjà REFI-QDA. Les organismes qui migrent des corpus doivent tester l'échange de projet avant l'achat.
- **Services institutionnels :** SSO/SCIM, support avec délais garantis, formation, gestionnaire de compte et rapports d'audit destinés au client ne sont pas clairement annoncés dans le forfait Ebeno.
- **Gouvernance des données :** le mode cloud documenté dépend de fournisseurs externes (base Neon, stockage Cloudinary, IA externe selon configuration, email/monitoring). Les régions d'hébergement, la conservation, les sous-traitants, les clauses de traitement et les options de résidence doivent être communiqués clairement aux clients.
- **Maturité opérationnelle :** le smoke test Docker ne démontre ni disponibilité du SaaS, ni capacité, ni reprise après sinistre, ni temps de réponse sous charge. Aucun SLA, RTO/RPO ou résultats de test de charge n'est présenté dans les sources examinées.
- **Niveau de preuve sécurité :** les contrôles présents dans le code ne valent pas certification. Aucune attestation SOC 2, ISO 27001 ou rapport d'audit indépendant n'a été vérifié dans ce périmètre.

Ces constats indiquent des éléments **non documentés ou non vérifiés**, pas nécessairement des fonctions absentes du service en production.

## 4. Recommandations commerciales et produit

1. **Rendre les limites tarifaires explicites :** les quotas d'actions IA sont publiés dans la page Tarifs et la fiche Cloud ; le compteur de durée de transcription, le stockage par compte et les limites techniques restent à clarifier.
2. **Détailler les offres institutionnelles :** période d'engagement, prix annuel versus mensuel, sièges supplémentaires, taxes, support prioritaire, délais de réponse et conditions de résiliation.
3. **Séparer clairement l'offre cloud du déploiement auto-hébergé :** la fiche Cloud liste maintenant les composants et catégories de données identifiés ; les fournisseurs réellement activés, régions, transferts et options de désactivation restent à confirmer pour l'environnement de production.
4. **Publier le niveau de service cloud :** disponibilité visée et mesurée, sauvegardes, restauration, historique d'incidents et processus de support.
5. **Prioriser l'interopérabilité :** valider puis publier un parcours d'import/export compatible avec les formats courants, dont REFI-QDA si le périmètre produit le permet.
6. **Établir des preuves de qualité :** tests E2E cloud, scénarios multi-utilisateurs/concurrence, charge, reprise/sauvegarde, audit sécurité indépendant et documentation RGPD institutionnelle.

## 5. Conclusion

Sur le **prix affiché**, Ebeno Cloud semble compétitif, particulièrement pour les petits/moyens laboratoires ; les montants calculés pour dix et cinquante sièges sont plus bas en valeur nominale que les tarifs standard Dedoose relevés, mais Dedoose propose des services organisationnels additionnels et les monnaies ne sont pas normalisées.

Sur le **niveau fonctionnel**, Ebeno a une largeur comparable à une suite CAQDAS web moderne. Sur la **maturité institutionnelle démontrable**, les éléments publics disponibles sont moins complets que ceux des offres établies : support/SSO, interopérabilité, gouvernance cloud et preuves opérationnelles sont les principaux points à travailler.

La recommandation est de positionner Ebeno comme une offre **accessible et intégrée, particulièrement adaptée aux équipes ayant des contraintes budgétaires ou des besoins de déploiement souverain**, tout en évitant les promesses de parité complète avec NVivo, MAXQDA, ATLAS.ti ou Dedoose tant que ces capacités ne sont pas vérifiées et documentées.

## Sources

### Ebeno (dépôt)

- [Page Tarifs](./frontend/src/pages/PricingPage.tsx)
- [README et architecture déclarée](./README.md)
- [Tests E2E Docker](./RAPPORT_TEST_E2E_DOCKER.md)
- [Informations sur le service Ebeno Cloud](./frontend/public/docs/CLOUD_SERVICE_INFORMATION.md)

### Pages officielles des éditeurs consultées le 3 décembre 2026

- [Dedoose — tarifs et plans organisationnels](https://www.dedoose.com/pricing/pricing-subscriptions)
- [Dedoose — collaboration](https://www.dedoose.com/platform/landing-pages/collaborative)
- [Dedoose — sécurité](https://www.dedoose.com/platform/landing-pages/platform-security)
- [ATLAS.ti — avantages, plateformes, collaboration, licences et support](https://atlasti.com/why-atlas-ti)
- [MAXQDA — produit et fonctionnalités](https://www.maxqda.com/products/maxqda)
- [MAXQDA — TeamCloud](https://www.maxqda.com/teamcloud)
- [MAXQDA — tarifs et licences](https://www.maxqda.com/pricing)
