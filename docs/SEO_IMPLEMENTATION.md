# Guide d’implémentation SEO Ebeno

Ce document sert de checklist pour terminer les corrections SEO dans le code de la plateforme.

## 1. Métadonnées par page

Ne pas conserver un seul titre et une seule description pour toutes les routes publiques. Utiliser un composant ou une fonction commune qui reçoit, au minimum :

- le titre de la page ;
- la description ;
- l’URL canonique ;
- la langue ;
- le titre et la description de partage social.

Valeurs recommandées :

| Route | Titre | Description |
|---|---|---|
| Accueil | Ebeno, logiciel d’analyse qualitative avec IA pour chercheurs | Transcrivez, analysez et collaborez sur vos entretiens et documents de recherche avec Ebeno, une plateforme d’analyse qualitative sécurisée. |
| Tarifs | Tarifs Ebeno, logiciel d’analyse qualitative et transcription IA | Comparez les offres Ebeno pour chercheurs, laboratoires et universités : formule gratuite, Pro, Institution et déploiement self-hosted. |
| Documentation | Documentation Ebeno, guide de la plateforme d’analyse qualitative | Découvrez comment utiliser Ebeno pour transcrire, analyser et organiser vos données de recherche qualitative. |
| Déploiement | Déployer Ebeno en self-hosted pour une université ou un laboratoire | Guide de déploiement self-hosted d’Ebeno : souveraineté des données, conformité RGPD, architecture et prérequis techniques. |

## 2. Structure des pages

Chaque page publique doit avoir :

- un seul H1 visible ;
- des H2 qui décrivent les sections ;
- un appel à l’action principal ;
- des liens internes avec des ancres explicites ;
- une version linguistique cohérente ;
- des images avec un texte alternatif descriptif quand elles apportent une information.

## 3. Maillage interne à ajouter

- Accueil → tarifs : `Comparer les offres Ebeno`.
- Accueil → documentation : `Lire la documentation Ebeno`.
- Accueil → déploiement : `Lire le guide de déploiement self-hosted`.
- Documentation → tarifs : `Voir les tarifs Ebeno`.
- Tarifs → déploiement : `Voir le guide de déploiement self-hosted`.
- Chaque page thématique → inscription : `Commencer gratuitement`.
- Chaque page thématique → tarifs : `Comparer les offres`.

## 4. Pages thématiques

Les pages suivantes doivent rester accessibles sans connexion et être incluses dans le sitemap :

- `/logiciel-analyse-qualitative/`
- `/transcription-entretiens-recherche/`
- `/analyse-qualitative-ia/`
- `/self-hosted-recherche-rgpd/`

Leur objectif est de répondre séparément aux intentions liées au logiciel d’analyse qualitative, à la transcription d’entretiens, à l’analyse assistée par IA et au déploiement institutionnel.

## 5. Contenu éditorial

Créer une section de guides ou d’articles et publier régulièrement des contenus liés aux questions des chercheurs. Chaque contenu doit apporter une méthode concrète, citer les limites de l’IA lorsque le sujet l’exige et renvoyer vers une page produit pertinente.

## 6. Validation avant mise en production

- vérifier que le sitemap ne contient aucun ancien domaine technique ;
- vérifier les réponses publiques des nouvelles pages ;
- vérifier les titres et descriptions dans le HTML livré ;
- tester les liens internes sans connexion ;
- vérifier le rendu mobile ;
- vérifier les images, le balisage structuré et les performances ;
- contrôler l’indexation et les requêtes dans Google Search Console après collecte de données.

Ce guide décrit les changements à réaliser. Il ne remplace pas une mesure Search Console ou un test de vitesse réel.
