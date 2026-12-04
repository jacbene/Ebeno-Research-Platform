import { Request, Response } from 'express';
import { chatWithOllama, isOllamaConfigured } from '../services/ollamaService';

const templates: Record<string, { title: string; description: string; structure: string[] }> = {
  introduction: {
    title: 'Introduction',
    description: 'Présenter le sujet, le contexte, la lacune scientifique et les objectifs.',
    structure: [
      'Contexte général et importance du sujet',
      'Revue synthétique des travaux existants',
      'Lacune, problème ou tension scientifique',
      'Objectif, question de recherche et hypothèses',
    ],
  },
  methods: {
    title: 'Méthodologie',
    description: 'Décrire de façon reproductible le dispositif méthodologique.',
    structure: [
      'Cadre et contexte de l’étude',
      'Échantillon, participants ou corpus',
      'Procédure de collecte des données',
      'Outil, protocole et critères d’analyse',
      'Considérations éthiques et limites',
    ],
  },
  results: {
    title: 'Résultats',
    description: 'Présenter les résultats sans interprétation excessive.',
    structure: [
      'Vue d’ensemble et caractéristiques des données',
      'Résultats principaux',
      'Tableaux, chiffres ou extraits représentatifs',
      'Résultats secondaires',
    ],
  },
  discussion: {
    title: 'Discussion',
    description: 'Interpréter les résultats et les replacer dans la littérature.',
    structure: [
      'Réponse à la question de recherche',
      'Comparaison avec les travaux antérieurs',
      'Interprétation des convergences et écarts',
      'Limites et implications',
    ],
  },
  conclusion: {
    title: 'Conclusion',
    description: 'Résumer les contributions sans introduire de nouveaux résultats.',
    structure: [
      'Synthèse de l’apport principal',
      'Réponse concise à la question de recherche',
      'Implications pratiques ou scientifiques',
      'Perspectives de recherche',
    ],
  },
};

export const getTemplates = (_req: Request, res: Response) => {
  res.json({ success: true, templates });
};

export const checkConventions = (req: Request, res: Response) => {
  const text = String(req.body.text || '').trim();
  if (text.length < 20) return res.status(400).json({ error: 'Texte trop court pour une vérification' });

  const lower = text.toLowerCase();
  const checks: Array<{ category: string; severity: 'info' | 'warning'; message: string }> = [];
  if (/\b(très|beaucoup|certainement|évidemment)\b/.test(lower)) {
    checks.push({ category: 'Nuance', severity: 'warning', message: 'Réduisez les termes absolus ou affectifs pour conserver une formulation académique prudente.' });
  }
  if (!/[.!?]\s*$/.test(text.trim())) {
    checks.push({ category: 'Ponctuation', severity: 'warning', message: 'Le texte ne semble pas terminer par une ponctuation finale.' });
  }
  if (/\s{2,}/.test(text)) {
    checks.push({ category: 'Mise en forme', severity: 'info', message: 'Plusieurs espaces consécutifs ont été détectés.' });
  }
  if (!/(selon|d’après|cf\.|voir|doi|https?:)/i.test(text) && text.length > 500) {
    checks.push({ category: 'Références', severity: 'info', message: 'Aucun indice de référence bibliographique explicite n’a été détecté dans ce passage.' });
  }
  if (!checks.length) {
    checks.push({ category: 'Validation', severity: 'info', message: 'Aucun problème formel évident détecté. Une vérification éditoriale reste nécessaire.' });
  }
  res.json({ success: true, checks });
};

export const generateAbstract = async (req: Request, res: Response) => {
  try {
    const text = String(req.body.text || '').trim();
    const style = String(req.body.style || 'IMRAD').toUpperCase();
    if (text.length < 100) return res.status(400).json({ error: 'Fournissez au moins 100 caractères de texte scientifique' });

    const prompt = `Tu es un assistant de rédaction scientifique en français.
À partir du texte suivant, rédige un résumé scientifique structuré selon le format ${style}.
Inclus lorsque les informations sont disponibles : contexte, objectif, méthodes, résultats, conclusion.
Ne fabrique aucune donnée absente. Indique les limites seulement si elles sont présentes.

Texte :
${text.slice(0, 35_000)}

Réponds uniquement avec un objet JSON valide :
{"abstract":"Résumé scientifique en français","keywords":["mot-clé"]}`;

    if (!isOllamaConfigured()) {
      return res.status(503).json({ error: 'Aucun fournisseur IA de rédaction configuré (OLLAMA_URL requis).' });
    }
    const content = await chatWithOllama(
      [{ role: 'user', content: prompt }],
      { jsonMode: true, temperature: 0.2 },
    );
    const cleaned = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
    const parsed = JSON.parse(cleaned);
    res.json({
      success: true,
      abstract: String(parsed.abstract || ''),
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords.map(String) : [],
    });
  } catch (error: any) {
    res.status(502).json({ error: error.message || 'Impossible de générer le résumé.' });
  }
};
