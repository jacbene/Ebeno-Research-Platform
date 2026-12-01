# Rapport SEO et plan de corrections

Date : 1er décembre 2026

## Objectif

Augmenter la visibilité organique d’Ebeno auprès des chercheurs, laboratoires et universités qui recherchent un logiciel d’analyse qualitative, de transcription d’entretiens ou de déploiement contrôlé.

## État après les premières corrections

- Le sitemap et le fichier robots doivent utiliser le domaine public Ebeno, et non l’ancien domaine technique.
- Les métadonnées de la page d’accueil ont été mises à jour dans `frontend/index.html`.
- Quatre pages publiques orientées recherche ont été ajoutées dans `frontend/public/`.
- Le sitemap du dépôt a été enrichi avec ces quatre pages.
- La publication du dépôt et la publication du domaine principal sont deux sujets distincts : le domaine principal reste sur Render.
- Une publication documentaire GitHub Pages est préparée sur `docs.ebenoresearch.com`.

## Priorités d’implémentation

### Priorité 1, très fort impact, effort faible

#### Métadonnées de la page d’accueil

Fichier : `frontend/index.html`

- Titre : `Ebeno, logiciel d’analyse qualitative avec IA pour chercheurs`
- Description : `Transcrivez, analysez et collaborez sur vos entretiens et documents de recherche avec Ebeno, une plateforme d’analyse qualitative sécurisée.`
- Ajouter une URL canonique vers la page d’accueil.
- Conserver une seule langue principale par version de page.

État : ajouté dans le dépôt. Vérifier après publication que le HTML livré au navigateur contient bien ces valeurs.

#### Sitemap et exploration

Fichiers : `frontend/public/robots.txt` et `frontend/public/sitemap.xml`

- Le fichier robots doit déclarer le sitemap sur le domaine public.
- Les URLs du sitemap doivent toutes utiliser le domaine public.
- Inclure les pages publiques de documentation et les pages thématiques.
- Ne pas inclure les espaces privés tels que l’administration, les réglages, la conversation ou les projets privés.

État : le dépôt contient une version corrigée. Vérifier le contenu réellement servi par Render, car le domaine principal ne publie pas automatiquement la branche GitHub.

### Priorité 2, fort impact, effort faible à moyen

#### Métadonnées propres aux pages commerciales et documentaires

Pages à traiter :

- `/pricing`
  - Titre : `Tarifs Ebeno, logiciel d’analyse qualitative et transcription IA`
  - Description : `Comparez les offres Ebeno pour chercheurs, laboratoires et universités : formule gratuite, Pro, Institution et déploiement self-hosted.`
- `/docs`
  - Titre : `Documentation Ebeno, guide de la plateforme d’analyse qualitative`
  - Description : `Découvrez comment utiliser Ebeno pour transcrire, analyser et organiser vos données de recherche qualitative.`
- `/docs/deployment`
  - Titre : `Déployer Ebeno en self-hosted pour une université ou un laboratoire`
  - Description : `Guide de déploiement self-hosted d’Ebeno : souveraineté des données, conformité RGPD, architecture et prérequis techniques.`

Ces valeurs doivent être générées par le code de chaque page ou par un composant SEO partagé. Éviter de créer des fichiers statiques qui remplaceraient les pages applicatives existantes.

#### Liens internes

Ajouter des liens descriptifs et réciproques :

- Documentation vers les tarifs : `Voir les tarifs Ebeno`.
- Tarifs vers le déploiement : `Voir le guide de déploiement self-hosted`.
- Pages thématiques vers l’inscription : `Commencer gratuitement`.
- Pages thématiques vers les tarifs : `Comparer les offres`.
- Accueil vers le déploiement : `Lire le guide de déploiement self-hosted`.

### Priorité 3, fort impact, effort moyen à élevé

#### Pages thématiques indexables

Pages ajoutées dans `frontend/public/` :

- `/logiciel-analyse-qualitative/`
  - H1 : `Logiciel d’analyse qualitative pour chercheurs et laboratoires`.
  - Expliquer les sources, la recherche, les synthèses, la collaboration et l’appel à l’inscription.
- `/transcription-entretiens-recherche/`
  - H1 : `Transcription d’entretiens de recherche avec IA`.
  - Expliquer le passage de l’enregistrement à l’analyse et le contrôle humain.
- `/analyse-qualitative-ia/`
  - H1 : `Analyse qualitative assistée par IA`.
  - Expliquer les résumés, la recherche contextualisée, les thèmes et les limites de l’IA.
- `/self-hosted-recherche-rgpd/`
  - H1 : `Plateforme de recherche self-hosted et souveraine`.
  - Expliquer le contexte institutionnel, l’architecture, la gouvernance et la demande de devis.

Chaque page doit avoir un titre unique, une description unique, un H1 unique, deux ou trois sections H2, un appel à l’action et au moins deux liens internes.

### Priorité 4, impact moyen à élevé, effort moyen

#### Cohérence linguistique

La page d’accueil doit être entièrement française pour la version française. Les textes anglais doivent être traduits ou déplacés dans une version anglaise distincte. Les liens de langue doivent pointer vers de vraies versions disponibles et non vers une simple promesse de traduction.

Exemple de H1 français : `Analyse qualitative augmentée par l’IA pour les chercheurs`.

#### Contenu éditorial

Publier progressivement des guides qui répondent à des questions précises :

1. `Comment analyser un entretien semi-directif`.
2. `Transcrire des entretiens de recherche tout en protégeant les données`.
3. `Analyse qualitative assistée par IA : méthode et contrôle humain`.
4. `Choisir un logiciel d’analyse qualitative pour un laboratoire`.
5. `Déployer une plateforme de recherche avec des exigences institutionnelles`.

Chaque article doit renvoyer vers une page thématique, les tarifs et l’inscription.

## Contrôles à effectuer après publication

- Ouvrir le fichier robots public et vérifier la ligne du sitemap.
- Ouvrir le sitemap public et vérifier que chaque URL utilise le domaine public.
- Ouvrir les quatre nouvelles pages et vérifier le titre, la description, le H1 et les liens.
- Vérifier sur mobile les menus, les appels à l’action et le retour à la page d’accueil.
- Contrôler les textes alternatifs des images dans le HTML rendu.
- Contrôler les données structurées avec un outil de test de résultats enrichis.
- Mesurer la vitesse mobile sur l’accueil, les tarifs et la documentation.
- Connecter Google Search Console pour confirmer les impressions, clics, requêtes et pages indexées.

## Limites de ce rapport

Les positions, impressions, clics, conversions, score de vitesse, textes alternatifs réellement envoyés et données structurées n’ont pas été confirmés par les données propriétaires du site. Ils doivent être vérifiés après publication avec les outils appropriés.
