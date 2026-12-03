# Rapport comparatif — Tarifs de l'offre Self-Hosted

**Date de vérification :** 3 décembre 2026
**Objet :** évaluer le prix publié de la licence Ebeno Self-Hosted et sa compétitivité par rapport aux références tarifaires CAQDAS consultables.

## Synthèse

La page Tarifs du projet affiche une licence Ebeno Self-Hosted annuelle « à partir de **1 500 € / an** », sur devis. Ce prix peut être intéressant pour une institution de taille moyenne ou grande, à condition qu'il couvre suffisamment d'utilisateurs et que la maintenance ne fasse pas l'objet de frais importants supplémentaires.

En l'état, il n'est pas possible de conclure à une compétitivité générale : le nombre d'utilisateurs inclus, les mises à jour, l'assistance, l'installation, le renouvellement et les engagements de service ne sont pas publiés. Le prix « à partir de » ne constitue pas un coût total comparable.

**Conclusion courte :**

- **Petite équipe (environ 5 à 10 personnes) :** le prix de départ paraît élevé face à des licences CAQDAS par siège ou à l'offre SaaS Ebeno, avant même les frais d'infrastructure.
- **Équipe plus large :** le tarif peut devenir avantageux s'il s'agit bien d'un prix institutionnel forfaitaire couvrant un nombre élevé d'utilisateurs. Cette condition n'est pas confirmée publiquement.
- **Achat institutionnel :** la licence propriétaire du dépôt exige une autorisation écrite préalable. Un devis et un contrat doivent préciser les droits d'utilisation et les prestations avant tout déploiement.

## 1. Prix relevés

| Offre | Prix affiché | Périmètre et remarques |
|---|---:|---|
| **Ebeno Self-Hosted** | À partir de 1 500 € / an | Licence annuelle forfaitaire sur devis, hébergement sur l'infrastructure de l'institution. Aucun plafond d'utilisateurs ou d'instances n'est indiqué. |
| **Ebeno Institution SaaS** | 99 € / mois pour 10 utilisateurs, puis 8 € / mois par utilisateur supplémentaire | Prix affichés dans le code de la page Tarifs. Le forfait indique également un support prioritaire. |
| **MAXQDA Analytics Pro — licence réseau académique** | 660 € par siège pour 3 ans ; minimum de 5 sièges | Licence réseau installable sur le serveur local de l'établissement ; mises à niveau incluses sur la période. Le fournisseur précise que plusieurs utilisateurs ne peuvent pas travailler simultanément sur un même projet. Le prix professionnel est hors taxes. |
| **MAXQDA Analytics Pro — licence réseau académique** | 963 € par siège pour 5 ans ; minimum de 5 sièges | Option longue durée publiée sur la même page officielle ; environ 192,60 € par siège et par an avant taxes. |

### Sources des prix

- Ebeno : [page Tarifs — source du dépôt](./frontend/src/pages/PricingPage.tsx)
- MAXQDA : [page tarifaire officielle](https://www.maxqda.com/pricing)
- Droits d'utilisation Ebeno : [licence du dépôt](./LICENSE) et [README principal](./README.md)

Les prix MAXQDA sont des licences par siège et pour une durée donnée ; ils ne sont pas strictement équivalents à une plateforme web auto-hébergée. Les prix peuvent aussi varier selon le pays, la fiscalité et le canal d'achat.

## 2. Comparaison financière indicative

### Ebeno SaaS contre le prix plancher Self-Hosted

Selon les prix actuellement présents dans la page Tarifs :

| Taille de l'équipe | SaaS Institution / an | Licence Self-Hosted affichée / an | Écart avant infrastructure |
|---:|---:|---:|---|
| 10 utilisateurs | 1 188 € | À partir de 1 500 € | Le Self-Hosted coûte au moins 312 € de plus. |
| 14 utilisateurs | 1 572 € | À partir de 1 500 € | Écart de seulement 72 € en faveur du prix plancher Self-Hosted. |
| 50 utilisateurs | 5 028 € | À partir de 1 500 € | Écart maximal de 3 528 € disponible pour financer l'infrastructure, l'exploitation et les éventuels frais de support. |

Calcul du forfait SaaS : 99 € / mois pour les dix premiers utilisateurs, puis 8 € / mois par siège supplémentaire. Ces comparaisons supposent que le tarif Self-Hosted couvre le même nombre de personnes et des fonctions comparables — ce qui doit être confirmé dans le devis. Le tarif SaaS mentionne un support prioritaire ; le périmètre de support Self-Hosted n'est pas établi.

### Ebeno Self-Hosted contre une licence réseau CAQDAS

Pour MAXQDA, le minimum académique de cinq sièges à 660 € chacun représente 3 300 € pour trois ans, soit **1 100 € par an** en moyenne, avant taxes. Le tarif plancher Ebeno de 1 500 € par an est donc supérieur à ce coût logiciel annualisé pour une équipe de cinq personnes.

À titre de simple équivalence de prix, 1 500 € par an correspond à environ 6,8 sièges MAXQDA au tarif académique de trois ans (660 € / 3). Cette comparaison ne tient pas compte des différences de fonctionnalités : MAXQDA est une application CAQDAS sous licence réseau, tandis qu'Ebeno est présenté comme une plateforme web intégrant notamment collaboration, API, stockage et services IA locaux.

## 3. Coût total de possession (TCO)

Le TCO annuel réel d'un déploiement Ebeno doit être calculé ainsi :

> **Licence annuelle + serveur ou hébergement + sauvegardes + électricité + administration système + support/maintenance éventuels + taxes**

Les modèles IA locaux évitent une facturation d'API par requête lorsqu'aucun fournisseur cloud de secours n'est utilisé. Ils ne rendent pas l'IA gratuite : calcul, stockage, énergie, mises à jour et exploitation restent à la charge de l'établissement.

Le guide de déploiement contient des estimations matérielles et VPS qui ne sont pas des devis fournisseurs. Elles doivent être remplacées par des coûts locaux vérifiés avant une comparaison budgétaire ou une décision d'achat.

L'ancienne comparaison « 36 000 € en SaaS contre 3 000 € en Self-Hosted sur trois ans » n'est pas retenue : elle omettait la licence annuelle Self-Hosted et des coûts d'exploitation.

## 4. Licence, maintenance et conditions à confirmer

Le fichier [LICENSE](./LICENSE) indique que la redistribution et l'utilisation du logiciel, sous forme source ou binaire, ne sont pas autorisées sans accord écrit préalable du titulaire des droits. Le déploiement institutionnel nécessite donc une licence ou autorisation écrite ; la disponibilité du code ne constitue pas une licence d'exploitation.

Les documents et la page Tarifs consultés ne précisent pas si le prix annuel comprend :

- le nombre d'utilisateurs nominatifs ou simultanés, les instances et les environnements de test ;
- l'installation, le paramétrage, la migration et la formation ;
- les mises à jour fonctionnelles, correctifs de sécurité et assistance ;
- les délais de réponse, les horaires de support et un éventuel SLA ;
- les renouvellements, leurs modalités d'indexation et les conditions de résiliation ;
- les taxes, modalités de paiement et conditions après expiration de la licence.

Ces éléments doivent être détaillés dans le devis et le contrat. En particulier, il ne faut pas présumer que le support prioritaire affiché pour le forfait SaaS est également inclus dans l'offre Self-Hosted.

## 5. Évaluation et recommandations

### Positionnement

Le prix plancher de **1 500 € / an** est **plausible et potentiellement compétitif** pour une institution qui déploie la plateforme pour plusieurs équipes et valorise la résidence des données, à condition que la licence ne soit pas limitée à quelques sièges et que le support nécessaire soit compris ou proposé à un coût raisonnable.

Il paraît en revanche **peu attractif pour une petite équipe** si le devis ajoute des frais d'installation ou de maintenance, ou si le nombre d'utilisateurs inclus est limité. Pour dix utilisateurs, le SaaS Ebeno affiché coûte actuellement 1 188 € / an et inclut le support prioritaire.

### Informations à rendre publiques

Pour que les acheteurs puissent juger l'offre et comparer des devis, publier ou fournir systématiquement :

1. le nombre de sièges inclus et le prix des sièges supplémentaires ;
2. le nombre d'instances et les droits de déploiement (production, test, filiales/campus) ;
3. les services compris : installation, formation, mises à jour et support ;
4. les tarifs des options et les engagements de support/SLA ;
5. la durée, le renouvellement, les conditions de résiliation et le traitement des données à l'expiration ;
6. le traitement des taxes et les conditions de paiement.

## Méthode et limites

Cette analyse compare les prix affichés dans le dépôt Ebeno à la page de prix publique de MAXQDA consultée le 3 décembre 2026. Elle ne constitue ni une offre commerciale ni un avis juridique. Les prix de concurrents dont les pages officielles ne permettaient pas de vérifier les conditions et le tarif à cette date ne sont pas chiffrés ici.
