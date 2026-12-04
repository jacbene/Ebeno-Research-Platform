// frontend/src/pages/PricingPage.tsx
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { PaymentModal } from '../components/PaymentModal';

interface SelectedPlan {
  id: string;
  name: string;
  priceEUR: number;
  priceXAF: number;
  paddlePriceId: string;
  paddleLabel: string;
}

export default function PricingPage() {
  const { t } = useTranslation();
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white sm:text-5xl">
            {t('Pricing.title', 'Tarifs simples et transparents')}
          </h2>
<div className="max-w-2xl mx-auto mb-8 p-4 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg text-center">
  <p className="text-sm text-blue-800 dark:text-blue-200">
    💳 <strong>Info :</strong> Les paiements en ligne (Carte / Mobile Money) seront activés prochainement. 
    En attendant, contactez-nous pour un <a href="mailto:contact@ebenoresearch.com" className="underline">paiement manuel</a>.
  </p>
</div>          
          <p className="mt-4 text-xl text-gray-500 dark:text-gray-400">
            {t('Pricing.subtitle', 'Choisissez le plan qui correspond à vos besoins de recherche.')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 mb-12">
          {/* FREE */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 flex flex-col">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Pricing.free.name', 'Étudiant')}</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">{t('Pricing.free.desc', 'Pour découvrir la recherche qualitative.')}</p>
            <div className="mt-6 flex items-baseline">
              <span className="text-4xl font-extrabold text-gray-900 dark:text-white">{t('Pricing.free.price', '0')}</span>
              <span className="ml-1 text-xl text-gray-500 dark:text-gray-400">{t('Pricing.free.period', '€ / mois')}</span>
            </div>
            <ul className="mt-8 space-y-4 flex-1 text-gray-600 dark:text-gray-300">
              <li className="flex items-center">✅ 1 projet actif</li>
              <li className="flex items-center">✅ 50 actions IA / mois</li>
              <li className="flex items-center">✅ 1 h de transcription annoncée*</li>
            </ul>
            <div className="mt-8">
              <button disabled className="w-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-bold py-3 px-6 rounded-lg cursor-not-allowed">
                Plan actuel
              </button>
            </div>
          </div>

          {/* PRO */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border-2 border-blue-600 p-8 flex flex-col relative transform scale-105">
            <div className="absolute top-0 right-0 bg-blue-600 text-white px-3 py-1 text-xs font-bold rounded-bl-lg rounded-tr-lg">
              {t('Pricing.pro.recommended', 'Recommandé')}
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Pricing.pro.name', 'Chercheur / Doctorant')}</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">{t('Pricing.pro.desc', 'Pour vos travaux de recherche personnels.')}</p>
            <div className="mt-6 flex flex-col">
              <div className="flex items-baseline">
                <span className="text-4xl font-extrabold text-gray-900 dark:text-white">12</span>
                <span className="ml-1 text-xl text-gray-500 dark:text-gray-400">€ / mois</span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">(≈ 8 000 XAF)</span>
            </div>
            <ul className="mt-8 space-y-4 flex-1 text-gray-600 dark:text-gray-300">
              <li className="flex items-center font-medium">⭐ Projets illimités</li>
              <li className="flex items-center font-medium">⭐ 10 h de transcription / mois annoncées*</li>
              <li className="flex items-center">✅ 2 000 actions IA / mois</li>
              <li className="flex items-center">✅ IA avancée (Ollama/DeepSeek)</li>
              <li className="flex items-center">✅ Export PDF & Word</li>
            </ul>
            <div className="mt-8 space-y-3">
              <button
                onClick={() => setSelectedPlan({
                  id: 'pro_monthly',
                  name: `${t('Pricing.pro.name', 'Chercheur')} (Mensuel)`,
                  priceEUR: 12,
                  priceXAF: 8000,
                  paddlePriceId: import.meta.env.VITE_PADDLE_PRICE_PRO_MONTHLY,
                  paddleLabel: t('Pricing.pro.ctaMonthly', 'S\'abonner')
                })}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                {t('Pricing.pro.ctaMonthly', 'S\'abonner')}
              </button>
              <button
                onClick={() => setSelectedPlan({
                  id: 'pro_yearly',
                  name: `${t('Pricing.pro.name', 'Chercheur')} (Annuel)`,
                  priceEUR: 120,
                  priceXAF: 80000,
                  paddlePriceId: import.meta.env.VITE_PADDLE_PRICE_PRO_YEARLY,
                  paddleLabel: t('Pricing.pro.ctaYearly', 'Payer annuellement (-2 mois)')
                })}
                className="w-full bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold py-3 px-6 rounded-lg transition-colors"
              >
                {t('Pricing.pro.ctaYearly', 'Payer annuellement (-2 mois)')}
              </button>
            </div>
          </div>

          {/* INSTITUTION (SaaS) */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 flex flex-col">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{t('Pricing.institution.name', 'Institution / Labo')}</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">{t('Pricing.institution.desc', 'Pour les équipes de recherche.')}</p>
            <div className="mt-6 flex flex-col">
              <div className="flex items-baseline">
                <span className="text-4xl font-extrabold text-gray-900 dark:text-white">99</span>
                <span className="ml-1 text-xl text-gray-500 dark:text-gray-400">€ / mois</span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">(≈ 65 000 XAF)</span>
            </div>
            <ul className="mt-8 space-y-4 flex-1 text-gray-600 dark:text-gray-300">
              <li className="flex items-center">✅ 10 utilisateurs inclus</li>
              <li className="flex items-center">✅ + 8 € / utilisateur suppl.</li>
              <li className="flex items-center">✅ 10 000 actions IA / mois partagées</li>
              <li className="flex items-center">✅ Facturation centralisée</li>
              <li className="flex items-center">✅ Support prioritaire</li>
            </ul>
            <div className="mt-8 space-y-3">
              <a
                href="mailto:contact@ebenoresearch.com?subject=Demande%20de%20devis%20-%20Offre%20Institution%20SaaS&body=Bonjour,%0A%0ANous%20souhaitons%20obtenir%20un%20devis%20pour%20l'offre%20Institution%20SaaS.%0A%0ACordialement,"
                className="block w-full text-center bg-gray-900 dark:bg-gray-700 hover:bg-gray-800 dark:hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Contacter les ventes
              </a>
              <p className="text-center text-xs text-gray-500 mt-2">
                Devis et bons de commande acceptés
              </p>
            </div>
          </div>
        </div>

        {/* DISCLAIMER DE FACTURATION */}
        <div className="mt-8 p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">
          <p className="mb-2">
            <strong className="text-gray-900 dark:text-white">Billing & Taxes :</strong> Prices are displayed in Euros (€) or XAF. The final amount will be converted based on your chosen payment method. Our Merchant of Record handles all applicable taxes (VAT).
          </p>
          <p className="mb-2">
            <strong className="text-gray-900 dark:text-white">Auto-renewal :</strong> Subscriptions automatically renew at the end of each billing period. You can cancel at any time from your dashboard.
          </p>
          <p>
            <strong className="text-gray-900 dark:text-white">Refunds :</strong> We offer a 14-day money-back guarantee for initial subscriptions. Please read our <a href="/refunds" className="text-blue-600 dark:text-blue-400 hover:underline">Refund Policy</a>.
          </p>
        </div>

        <section className="mt-8 p-6 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800 text-sm text-amber-950 dark:text-amber-100">
          <h3 className="text-lg font-bold mb-2">Limites et engagements institutionnels</h3>
          <p>
            Les quotas IA sont mensuels ; ils ne sont pas équivalents à des messages de chat. Les heures de transcription marquées * sont affichées comme allocations commerciales, mais le backend examiné ne documente pas de compteur mensuel de durée. Le stockage par compte n'est pas plafonné dans la grille publiée.
          </p>
          <p className="mt-2">
            Le support Institution est prioritaire, sans délai de réponse public. SSO/SCIM, SLA, régions d'hébergement et conditions de conservation doivent être confirmés au devis ; ils ne sont pas garantis par la seule page tarifaire.
          </p>
          <Link to="/docs/cloud-service-information" className="inline-block mt-3 underline font-semibold">
            Consulter les informations détaillées sur Ebeno Cloud
          </Link>
        </section>

        {/* SELF-HOSTED (Souveraineté) */}
        <div className="mt-8 bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl shadow-md p-8 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🔒</span>
              <h3 className="text-xl font-bold">Déploiement Self-Hosted (Souveraineté)</h3>
            </div>
            <p className="text-blue-100 text-sm md:text-base">
              Pour les institutions qui souhaitent héberger Ebeno sur leur propre infrastructure Docker. La localisation effective des données dépend de la configuration de l'IA, du stockage, de l'email et de la supervision. Licence annuelle à partir de 1 500 € / an, sur devis ; la conformité dépend de votre configuration et des contrats applicables.
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 w-full md:w-auto">
            <Link
              to="/docs/deployment"
              className="w-full md:w-auto bg-white text-blue-900 font-bold py-3 px-8 rounded-lg transition-colors hover:bg-blue-50 text-center shadow-sm whitespace-nowrap"
            >
              Voir le guide DSI
            </Link>
            <a
              href="mailto:contact@ebenoresearch.com?subject=Demande%20de%20devis%20-%20Offre%20Self-Hosted&body=Bonjour,%0A%0ANous%20souhaitons%20obtenir%20un%20devis%20pour%20le%20d%C3%A9ploiement%20Self-Hosted.%0A%0ACordialement,"
              className="text-xs text-blue-200 hover:text-white underline"
            >
              Demander un devis annuel
            </a>
          </div>
        </div>

{/* COMPARATIF SAAS vs SELF-HOSTED */}
<section className="mt-16 mb-12">
  <h2 className="text-3xl md:text-4xl font-extrabold text-center text-gray-900 dark:text-white mb-8">
    {t('pricing.compare.title', 'SaaS ou Self-Hosted ? Comment choisir')}
  </h2>
  <p className="text-center text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
    {t('pricing.compare.subtitle', 'Les deux offres utilisent le même logiciel. Le choix dépend de vos contraintes de conformité, de budget et de maintenance.')}
  </p>
  <div className="overflow-x-auto">
    <table className="w-full max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <thead>
        <tr className="bg-gray-50 dark:bg-gray-900/50 border-b-2 border-gray-200 dark:border-gray-700">
          <th className="px-6 py-4 text-left text-sm font-bold text-gray-900 dark:text-white">Critère</th>
          <th className="px-6 py-4 text-center text-sm font-bold text-blue-700 dark:text-blue-300">SaaS (Cloud)</th>
          <th className="px-6 py-4 text-center text-sm font-bold text-blue-900 dark:text-blue-200">Self-Hosted</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-sm">
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">Hébergement</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">Render (EU)</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">Votre serveur</td>
        </tr>
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">Données de recherche</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">Cloudinary + Neon</td>
          <td className="px-6 py-3 text-center font-bold text-green-700 dark:text-green-400">100% local</td>
        </tr>
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">Conformité RGPD</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">Sous-traitants US (CCT)</td>
          <td className="px-6 py-3 text-center font-bold text-green-700 dark:text-green-400">Contrôle total</td>
        </tr>
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">Coût annuel (10 users)</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">1 188 €</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">À partir de 1 500 € + infra</td>
        </tr>
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">Maintenance</td>
          <td className="px-6 py-3 text-center text-green-700 dark:text-green-400">✅ Incluse</td>
          <td className="px-6 py-3 text-center text-amber-700 dark:text-amber-400">⚠️ À votre charge</td>
        </tr>
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">Mises à jour</td>
          <td className="px-6 py-3 text-center text-green-700 dark:text-green-400">✅ Automatiques</td>
          <td className="px-6 py-3 text-center text-amber-700 dark:text-amber-400">⚠️ Manuel (Docker pull)</td>
        </tr>
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">Support</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">24h email</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">48h email</td>
        </tr>
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">SLA</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">À confirmer au devis</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">Votre infra</td>
        </tr>
        <tr>
          <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">SSO/SCIM</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">À confirmer</td>
          <td className="px-6 py-3 text-center text-gray-600 dark:text-gray-400">Votre IdP</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

        {/* PAYG */}
        <div className="mt-8 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-2xl shadow-md border border-orange-200 dark:border-orange-800 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">⚡</span>
              <h3 className="text-xl font-bold text-orange-900 dark:text-orange-200">{t('Pricing.payg.title', 'Pay As You Go')}</h3>
            </div>
            <p className="text-orange-800 dark:text-orange-300 text-sm md:text-base">
              {t('Pricing.payg.desc', 'Besoin ponctuel ? Achetez des crédits IA à l\'unité pour transcrire un entretien ou analyser un document sans abonnement.')}
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 w-full md:w-auto">
            <div className="text-center">
              <span className="text-3xl font-extrabold text-orange-900 dark:text-orange-200 block">5 €</span>
              <span className="text-sm text-orange-700 dark:text-orange-300">(≈ 3 300 XAF)</span>
            </div>
            <button
              onClick={() => setSelectedPlan({
                id: 'payg',
                name: t('Pricing.payg.title', 'Pack de crédits'),
                priceEUR: 5,
                priceXAF: 3300,
                paddlePriceId: import.meta.env.VITE_PADDLE_PRICE_PAYG,
                paddleLabel: t('Pricing.payg.cta', 'Acheter')
              })}
              className="w-full md:w-auto bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-8 rounded-lg transition-colors shadow-sm whitespace-nowrap"
            >
              {t('Pricing.payg.cta', 'Acheter')}
            </button>
          </div>
        </div>

      </div>

{/* FAQ TARIFS */}
<section className="mt-16">
  <h2 className="text-3xl md:text-4xl font-extrabold text-center text-gray-900 dark:text-white mb-8">
    {t('pricing.faq.title', 'Questions fréquentes')}
  </h2>
  <div className="max-w-3xl mx-auto space-y-4">
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q1', 'Quelle est la différence entre SaaS et Self-Hosted ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a1', 'Le SaaS est hébergé sur nos serveurs (Render) avec des fournisseurs cloud. Le Self-Hosted est déployé sur votre infrastructure — les données de recherche restent chez vous si vous activez uniquement les composants locaux.')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q2', 'Puis-je changer de plan à tout moment ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a2', 'Oui, vous pouvez passer d\'un plan à l\'autre depuis votre tableau de bord. Les changements prennent effet immédiatement et la facturation est calculée au prorata.')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q3', 'Que se passe-t-il si je dépasse mon quota IA ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a3', 'Vous recevez un avertissement à 80% du quota. Au-delà, les appels IA sont bloqués jusqu\'au renouvellement mensuel, ou vous pouvez acheter un pack Pay-As-You-Go.')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q4', 'Comment fonctionne la facturation Institution ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a4', 'L\'Institution SaaS inclut 10 utilisateurs à 99 €/mois, puis 8 €/mois par utilisateur supplémentaire. Un devis officiel peut être émis pour les bons de commande institutionnels.')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q5', 'Y a-t-il des frais d\'installation pour le Self-Hosted ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a5', 'L\'installation et la formation peuvent être incluses ou facturées séparément selon le devis. Contactez-nous pour un chiffrage adapté à votre infrastructure.')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q6', 'Quelle est la politique de remboursement ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a6', 'Nous offrons une garantie satisfait ou remboursé de 14 jours pour les abonnements Pro et Institution SaaS. Voir notre politique de remboursement complète.')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q7', 'Puis-je obtenir un devis officiel ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a7', 'Oui, pour les offres Institution SaaS et Self-Hosted, contactez contact@ebenoresearch.com pour recevoir un devis officiel avec conditions contractuelles.')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q8', 'Comment fonctionne la migration depuis un autre logiciel ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a8', 'Pour le moment, l\'import/export compatible REFI-QDA est en cours de développement (roadmap v2.6). Contactez-nous pour discuter de vos besoins de migration spécifiques.')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q9', 'Y a-t-il une limite de stockage ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a9', 'Pour le SaaS, les quotas de stockage ne sont pas plafonnés dans la grille actuelle. Pour le Self-Hosted, le stockage dépend de votre disque serveur (illimité).')}
      </p>
    </details>
    <details className="group bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer">
      <summary className="font-bold text-gray-900 dark:text-white list-none flex justify-between items-center">
        <span>{t('pricing.faq.q10', 'Le support technique est-il inclus ?')}</span>
        <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
      </summary>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        {t('pricing.faq.a10', 'Oui. Plan Free : email 48h ouvrées. Pro : email 24h ouvrées. Institution SaaS : support prioritaire 8h ouvrées. Self-Hosted : email 48h ouvrées (SLA détaillé sur devis).')}
      </p>
    </details>
  </div>
</section>

      {/* Modale de paiement (uniquement pour Pro et PAYG) */}
      {selectedPlan && (
        <PaymentModal
          isOpen={!!selectedPlan}
          onClose={() => setSelectedPlan(null)}
          planId={selectedPlan.id}
          planName={selectedPlan.name}
          priceEUR={selectedPlan.priceEUR}
          priceXAF={selectedPlan.priceXAF}
          paddlePriceId={selectedPlan.paddlePriceId}
          paddleLabel={selectedPlan.paddleLabel}
        />
      )}
    </div>
  );
}
