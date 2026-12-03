# Ebeno : priorités produit pour une plateforme de recherche simple et accessible

**Public visé :** étudiants, doctorants, chercheurs, équipes et laboratoires  
**Mise à jour :** décembre 2026

## Ambition

Faire d’Ebeno un espace de travail fiable pour passer des données de recherche à
une analyse qualitative compréhensible, vérifiable et partageable. La qualité
ne se mesurera pas au nombre de modules, mais à la facilité avec laquelle une
personne peut accomplir son travail, quel que soit son niveau d’expérience ou
son appareil.

Cette proposition s’appuie sur les fonctionnalités et feuilles de route
présentes dans le dépôt. Elle ne remplace ni des entretiens utilisateurs, ni
un audit d’accessibilité, de sécurité ou de performance en production. Les
éléments ci-dessous sont des priorités à valider avec les utilisateurs.

## Principes de conception

1. **Partir des tâches de recherche.** Organiser l’interface autour du parcours
   « créer un projet → importer des sources → analyser → discuter → exporter »,
   plutôt qu’autour de la liste des modules.
2. **Garder l’essentiel visible.** Présenter les actions courantes en premier ;
   révéler les réglages avancés au moment où ils deviennent utiles.
3. **Laisser le chercheur décider.** L’IA propose, résume ou transcrit ; la
   personne vérifie, corrige et choisit ce qui entre dans son analyse.
4. **Préserver le contexte.** Relier chaque code, mémo et résultat à sa source,
   son auteur et son historique.
5. **Concevoir pour tous les écrans.** Les tâches importantes doivent être
   utilisables au clavier, au toucher et avec un lecteur d’écran, sur téléphone,
   tablette et ordinateur.
6. **Ne pas promettre plus que la configuration ne garantit.** Expliquer où les
   données transitent, où elles sont stockées et quels fournisseurs externes
   sont utilisés.

## Priorités proposées

### P0 — Rendre le parcours de recherche évident

**Objectif :** une personne qui découvre Ebeno comprend quoi faire sans devoir
connaître les noms des modules.

- Proposer un démarrage guidé facultatif : projet vierge ou projet d’exemple,
  puis ajout d’un document ou d’un enregistrement.
- Présenter les prochaines actions utiles dans le projet, avec la possibilité
  de les ignorer.
- Fournir des modèles légers adaptés aux usages (entretien, observation,
  analyse documentaire, projet d’équipe), sans imposer une méthode.
- Expliquer les termes spécialisés dans leur contexte et fournir des états
  vides utiles, des erreurs explicites et une aide de reprise.
- Donner des repères distincts selon les besoins : apprendre la méthode,
  travailler seul, analyser en équipe ou administrer un espace de laboratoire.

**Critère de validation :** des étudiants et des chercheurs novices peuvent,
sans accompagnement oral, créer un projet, y ajouter une source et identifier
la prochaine action. Tester le parcours avec des personnes n’ayant pas
participé au développement.

### P1 — Consolider le cœur CAQDAS avant d’élargir les modules

La feuille de route identifie le codage de segments et la consultation des
extraits par code comme des travaux à compléter. C’est le socle à stabiliser
avant d’ajouter d’autres outils analytiques.

- Sélectionner un passage dans une source et lui appliquer un ou plusieurs
  codes, sans perdre la position dans le document.
- Organiser les codes en codebook (description, hiérarchie et exemples) et
  retrouver les extraits liés à un code.
- Associer des mémos analytiques aux sources, passages, codes ou cas ; afficher
  clairement la différence entre mémo et contenu source.
- Comparer les cas et les codes de façon lisible, avec des filtres simples et
  une explication de ce que représentent les résultats.
- Exporter une analyse avec les passages sources et les métadonnées nécessaires
  pour la reprendre ou la justifier.

**Critère de validation :** un chercheur peut sélectionner, coder, retrouver,
commenter et exporter un extrait ; après réouverture du projet, le lien entre
l’extrait, sa source et son code est conservé.

### P1 — Rendre l’IA vérifiable et maîtrisable

- Distinguer visuellement les suggestions automatiques des décisions validées
  par l’utilisateur ; ne jamais présenter une suggestion comme un résultat
  scientifique établi.
- Pour chaque résultat assisté par IA, permettre de revenir à la source qui
  l’étaye et de corriger, rejeter ou relancer la suggestion.
- Indiquer le fournisseur et le mode de traitement utilisés, ainsi que les
  limites connues, lorsque ces informations sont disponibles.
- Rendre explicites les échecs, limites de quota et étapes longues ; préserver
  le travail déjà saisi et proposer une reprise.
- Éviter les scores de confiance non calibrés et les formulations qui
  suggéreraient une objectivité ou une validation méthodologique automatique.

**Critère de validation :** un utilisateur peut identifier ce qui vient de
l’IA, ce qui a été validé par une personne et quelle source consulter pour
vérifier le résultat.

### P1 — Garantir l’usage mobile, tablette et ordinateur

- Définir les tâches essentielles prises en charge sur le Web mobile et dans
  l’application mobile, sans supposer que toutes les fonctions avancées sont
  adaptées à un petit écran.
- Sur téléphone, privilégier la capture, la consultation, les notes de terrain
  et les actions courtes ; réserver les opérations d’analyse complexes à une
  interface plus large si nécessaire.
- Sur tablette, prendre en charge les orientations portrait et paysage, le
  toucher et, quand disponible, clavier et pointeur.
- Afficher l’état hors ligne, les modifications en attente, la dernière
  synchronisation et les conflits ; expliquer clairement comment les résoudre.
- Prévenir la perte de données lors d’une coupure réseau, d’une fermeture ou
  d’une synchronisation interrompue.

**Critère de validation :** les tâches choisies comme essentielles sont testées
sur un téléphone étroit, une tablette et un ordinateur ; les brouillons et
modifications hors ligne ne disparaissent pas silencieusement et les conflits
ne sont pas écrasés sans choix explicite.

### P1 — Faire de l’accessibilité une exigence de livraison

Viser **WCAG 2.2 niveau AA** pour les parcours essentiels, sur le Web, et
appliquer les principes d’accessibilité natifs sur mobile.

- Garantir la navigation clavier, un ordre de focus prévisible, un focus visible
  et un lien de saut vers le contenu principal.
- Donner un nom accessible aux boutons d’icônes, menus, champs et contrôles ;
  annoncer les erreurs et changements d’état aux technologies d’assistance.
- Vérifier contraste, zoom, reflow, taille des zones tactiles et lisibilité sans
  dépendre uniquement de la couleur ou d’une icône.
- Respecter les préférences de réduction des animations et les tailles de
  texte du système ; vérifier les traductions longues et les langues RTL.
- Tester avec clavier, lecteur d’écran et zoom, en plus des outils automatiques.

**Critère de validation :** aucun blocage clavier ou lecteur d’écran dans les
parcours prioritaires ; les tests manuels et automatisés sont enregistrés pour
chaque version candidate.

### P2 — Répondre aux exigences des équipes et laboratoires

- Rendre les rôles et permissions compréhensibles avant l’invitation d’un
  membre ; faciliter l’arrivée, le départ et le transfert de responsabilité.
- Fournir un historique exploitable des changements importants et permettre
  de comprendre qui a modifié un code, une source ou un mémo.
- Documenter les sauvegardes, restaurations, rétention, suppression et
  export ; faire correspondre les promesses de confidentialité à la
  configuration active.
- Ajouter les intégrations bibliographiques demandées par les équipes (par
  exemple import/export RIS et BibTeX, puis Zotero selon la demande).
- Donner aux responsables de laboratoire une vue claire des sièges, quotas,
  usages et paramètres de gouvernance, sans exposer inutilement les données
  individuelles des chercheurs.

**Critère de validation :** un responsable peut inviter les bonnes personnes,
leur donner le niveau d’accès requis, retirer un accès et expliquer comment
les données du laboratoire sont sauvegardées et récupérables.

## Ordre de réalisation recommandé

| Étape | Résultat attendu | Condition pour passer à la suite |
| --- | --- | --- |
| 1. Écoute et mesure | Entretiens avec étudiants, doctorants, chercheurs et responsables de laboratoire ; parcours et irritants documentés. | Les 3 à 5 tâches prioritaires et leur mesure de départ sont convenues. |
| 2. Fondations UX et accessibilité | Navigation cohérente, états de chargement/erreur/absence de données, composants et comportements accessibles. | Les parcours prioritaires passent les tests clavier, lecteur d’écran et mobile. |
| 3. Analyse traçable | Codage de segments, codebook, extraits, mémos et export reliés aux sources. | Une analyse peut être reprise et vérifiée après export et réimport. |
| 4. Fiabilité multi-appareil | Parcours responsive éprouvé ; hors ligne et synchronisation avec reprise et conflits explicites. | Aucun brouillon ou conflit n’est perdu dans les scénarios testés. |
| 5. Besoins institutionnels | Gouvernance, rôles, audit, sauvegarde et intégrations priorisées selon les pilotes. | Des laboratoires pilotes valident l’administration et la récupération des données. |

Ce séquencement est une proposition : valider chaque étape avec les utilisateurs
et la capacité de l’équipe. Éviter de lancer simultanément plusieurs grands
modules tant que les parcours fondamentaux ne sont pas éprouvés.

## Mesures de réussite

Établir une valeur de départ avant de fixer des objectifs chiffrés. Suivre au
minimum :

- **Activation :** proportion des nouveaux utilisateurs qui créent un projet,
  ajoutent une source et réalisent une première action d’analyse.
- **Autonomie :** taux de réussite et temps nécessaire pour accomplir les
  tâches prioritaires, ventilés par profil et appareil.
- **Qualité de l’analyse :** capacité à retrouver la source d’un extrait codé
  et à exporter un projet réutilisable.
- **Fiabilité :** pertes de brouillon, erreurs de synchronisation non résolues,
  interruptions d’import et taux de réussite des exports.
- **Accessibilité :** blocages constatés lors des tests et proportion des
  parcours essentiels validés au clavier et avec lecteur d’écran.
- **Confiance :** compréhension par les utilisateurs du traitement des données
  et distinction entre suggestion IA et résultat validé.
- **Adoption d’équipe :** invitations acceptées et projets d’équipe actifs,
  complétés par des entretiens qualitatifs pour comprendre les abandons.

Segmenter les résultats par téléphone, tablette et ordinateur, ainsi que par
profil, sans collecter davantage de données personnelles que nécessaire.

## Ce qu’il vaut mieux éviter

- Ajouter un assistant ou un tableau de bord supplémentaire avant d’avoir
  simplifié les parcours existants.
- Remplacer le jugement du chercheur par un « score IA » opaque.
- Traiter « fonctionne dans un navigateur mobile » comme une preuve que le
  parcours est réellement adapté au téléphone.
- Promettre une confidentialité ou un fonctionnement hors ligne sans vérifier
  la configuration et le comportement de bout en bout.
- Déduire l’adoption ou la qualité scientifique du seul nombre d’inscriptions,
  de projets ou de requêtes IA.

## Éléments du dépôt à garder alignés

- [Feuille de route technique](./ROADMAP.md) : fonctionnalités et dépendances
  de développement.
- [Feuille de route Organisations](./roadmap-organizations.md) : gestion des
  équipes et du plan Institution.
- [Rapport SEO](./SEO_AUDIT_2026-12.md) : acquisition et pages publiques, qui
  ne remplacent pas l’amélioration de l’expérience dans le produit.
