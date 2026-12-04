# Informations sur le service Ebeno Cloud

**Mise à jour : 3 décembre 2026**

Cette fiche décrit les limites et les éléments techniques actuellement documentés pour l'offre SaaS. Elle ne constitue ni un accord de niveau de service (SLA), ni un accord de traitement des données (DPA), ni une garantie contractuelle. Le devis et les documents contractuels applicables prévalent.

## 1. Offres et quotas visibles

| Offre | Prix affiché | Quota d'actions IA appliqué par le backend | Autres limites affichées |
|---|---:|---:|---|
| Gratuit / Étudiant | 0 € / mois | 50 par mois et par compte | 1 projet actif ; 1 h de transcription annoncée |
| Pro | 12 € / mois ou 120 € / an | 2 000 par mois et par compte | Projets illimités ; 10 h de transcription par mois annoncées |
| Institution | 99 € / mois pour 10 utilisateurs, puis 8 € / utilisateur supplémentaire | 10 000 par mois, partagés au niveau de l'organisation | Facturation centralisée et support prioritaire annoncés |

Le mois de quota suit le mois civil UTC. Une « action IA » correspond à une opération qui consomme le compteur du service ; ce n'est pas nécessairement un message de chat. Le backend peut aussi accorder des crédits supplémentaires.

Les limites de durée de transcription affichées sur la page Tarifs ne correspondent pas à un compteur de minutes documenté dans le code examiné. Le backend applique un quota d'actions IA aux demandes de transcription, tandis que les limites de fichier et du fournisseur de transcription peuvent également s'appliquer. Faites confirmer par écrit le calcul des heures, les dépassements et les crédits avant une commande institutionnelle.

La page Tarifs ne publie pas de quota de stockage par compte ou par organisation. Les limites techniques d'import dépendent de la fonction : le dépôt de fichiers de projet accepte jusqu'à 50 Mio, l'import de documents texte jusqu'à 10 Mio et le dépôt audio de transcription jusqu'à 100 Mio. Le fournisseur de traitement audio peut imposer une limite plus basse.

Les crédits supplémentaires, leur prix unitaire et leur quantité ne sont pas détaillés dans la page Tarifs. Ils doivent être confirmés avant achat.

## 2. Support et fonctions institutionnelles

- L'offre Institution annonce un **support prioritaire**, mais ne publie pas d'horaires, de canal garanti, de délai de première réponse ou de résolution.
- Aucun SLA public (disponibilité, crédits de service, maintenance planifiée) ni engagement RTO/RPO n'a été identifié dans les documents examinés.
- L'offre publique ne décrit pas SSO (SAML/OIDC), SCIM, ni provisioning automatisé. Ne présumez pas de leur disponibilité : demandez une confirmation écrite pour votre besoin.
- Les conditions de durée d'engagement, renouvellement, résiliation, taxes, traitement des incidents et assistance doivent être précisées au devis/contrat.

## 3. Architecture Cloud et circulation des données

Les dépôts et documents d'architecture indiquent les composants suivants pour le mode Cloud. Cette liste décrit les intégrations présentes dans le code ou l'architecture publiée ; elle ne prouve pas quels fournisseurs sont activés dans chaque environnement ni leurs régions d'hébergement.

| Fonction | Fournisseurs / composants indiqués | Données susceptibles d'être traitées |
|---|---|---|
| Base de données | PostgreSQL hébergé chez Neon dans l'architecture SaaS | Compte, métadonnées et données applicatives |
| Hébergement applicatif | Render indiqué dans la documentation de confidentialité | Requêtes et données nécessaires à l'exécution du service |
| Fichiers | Cloudinary dans la configuration Cloud | Documents, audio, avatars et exports téléversés |
| Analyse de texte | DeepSeek et OpenAI figurent parmi les intégrations du code | Texte ou extraits envoyés aux fonctions IA |
| Transcription audio | Deepgram et OpenAI figurent parmi les intégrations du code | Audio transmis à la fonction de transcription |
| Courriels | Brevo figure dans la configuration Cloud | Adresse email et contenu des courriels transactionnels |
| Paiement | Des intégrations de paiement sont présentes dans le code ; le prestataire actif dépend du parcours de vente | Données de commande et de facturation selon le prestataire |

Les fournisseurs et chemins de traitement peuvent varier selon la fonctionnalité, la configuration et l'environnement. Les régions exactes, durées de conservation chez les prestataires, transferts internationaux, sous-traitants ultérieurs et clauses contractuelles n'ont pas été vérifiés dans ce dépôt. Demandez la liste à jour des sous-traitants, les lieux de traitement et le DPA applicable avant d'importer des données sensibles.

Les données de recherche sont traitées par les fournisseurs externes nécessaires à une fonction Cloud lorsqu'elle les sollicite. Ebeno ne vend pas les contenus des utilisateurs. Le dépôt ne suffit pas à vérifier les conditions de réutilisation, de rétention ou d'entraînement appliquées par chacun des fournisseurs ; ne supposez pas qu'un fournisseur tiers exclut ces usages sans confirmation contractuelle et configuration vérifiée.

Le déploiement auto-hébergé permet de choisir des composants locaux (par exemple MinIO et Ollama). Le maintien des données dans l'infrastructure de l'institution dépend de la configuration effective de toutes les intégrations, notamment l'IA, l'email, le stockage, la supervision et les sauvegardes.

## 4. Sécurité, disponibilité et preuves

Le dépôt contient des mesures de sécurité applicatives, mais cette fiche ne constitue pas un audit de sécurité. Les documents examinés ne fournissent pas de preuve vérifiée pour le chiffrement au repos de toutes les données, une certification ISO 27001/SOC 2, une disponibilité mesurée, des tests de charge Cloud ou des engagements de reprise après sinistre.

Le rapport E2E Docker disponible valide six parcours fonctionnels de test. Il ne démontre ni la capacité sous charge, ni la disponibilité de la production Cloud, ni la restauration des sauvegardes SaaS.

Pour une évaluation institutionnelle, demandez les preuves et engagements correspondant à votre contrat : mesures de disponibilité, politique de sauvegarde/rétention, procédure de restauration, rapport de sécurité, DPA et liste des sous-traitants.

## 5. Contacts et confirmation de commande

Pour confirmer les quotas, le niveau de support, SSO/SCIM, les régions de données et les clauses de traitement :

**contact@ebenoresearch.com**

La réponse écrite et les documents contractuels doivent préciser les engagements applicables à votre abonnement.

