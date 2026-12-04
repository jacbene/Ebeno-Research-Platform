import { logger } from '../utils/logger';
import { chatWithOllama, isOllamaConfigured } from './ollamaService';

interface SurveyQuestionInput {
  id: string;
  text: string;
  question_type: 'TEXT' | 'MULTIPLE_CHOICE' | 'SCALE';
  options: unknown;
}

interface SurveyResponseInput {
  answers: Record<string, unknown>;
  source_type?: string;
  participant_name?: string;
}

export interface SurveyAnalysis {
  summary: string;
  recurring_themes: string[];
  notable_results: string[];
  limitations: string[];
  provider: 'ollama' | 'deepseek';
}

const parseOptions = (options: unknown): string[] => {
  if (Array.isArray(options)) return options.map(String);
  if (typeof options === 'string') {
    try {
      const parsed = JSON.parse(options);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
};

export const buildSurveyAnalysisContext = (
  questions: SurveyQuestionInput[],
  responses: SurveyResponseInput[],
) => {
  const maxResponses = 100;
  const selectedResponses = responses.slice(0, maxResponses);
  const questionData = questions.map(question => {
    const values = selectedResponses
      .map(response => {
        const value = response.answers[question.id];
        if (value === undefined || value === null || value === '') return null;
        return String(value).trim();
      })
      .filter((value): value is string => !!value);

    const counts: Record<string, number> = {};
    values.forEach(value => { counts[value] = (counts[value] || 0) + 1; });

    return {
      question: question.text,
      type: question.question_type,
      options: parseOptions(question.options),
      response_count: values.length,
      distribution: Object.entries(counts).map(([value, count]) => ({ value, count })),
    };
  });

  return JSON.stringify({
    response_count: selectedResponses.length,
    responses_truncated: responses.length > maxResponses,
    questions: questionData,
  });
};

const parseAnalysis = (content: string, provider: SurveyAnalysis['provider']): SurveyAnalysis => {
  const cleaned = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const parsed = JSON.parse(cleaned);
  return {
    summary: String(parsed.summary || ''),
    recurring_themes: Array.isArray(parsed.recurring_themes) ? parsed.recurring_themes.map(String) : [],
    notable_results: Array.isArray(parsed.notable_results) ? parsed.notable_results.map(String) : [],
    limitations: Array.isArray(parsed.limitations) ? parsed.limitations.map(String) : [
      'Analyse assistée par IA à vérifier par le chercheur.',
    ],
    provider,
  };
};

export const analyzeSurveyResponses = async (
  questions: SurveyQuestionInput[],
  responses: SurveyResponseInput[],
): Promise<SurveyAnalysis> => {
  if (responses.length === 0) {
    throw new Error('Aucune réponse disponible pour lancer l’analyse.');
  }

  const context = buildSurveyAnalysisContext(questions, responses);
  const prompt = `Tu es un assistant d’analyse qualitative pour un sondage de recherche.

Analyse les données agrégées suivantes. Ne présente pas ces données comme une preuve scientifique certaine.
Identifie uniquement les éléments soutenus par les réponses fournies.

Données JSON :
${context.slice(0, 35_000)}

Réponds UNIQUEMENT avec un objet JSON valide, sans Markdown, ayant exactement cette structure :
{
  "summary": "Synthèse neutre en 2 à 4 phrases",
  "recurring_themes": ["Thème observé"],
  "notable_results": ["Résultat descriptif appuyé sur les données"],
  "limitations": ["Limitation méthodologique ou de données"]
}

Contraintes :
- Distingue clairement fréquence descriptive et interprétation.
- Ne cite pas de données absentes.
- Précise les faibles effectifs et les biais possibles.
- Pour les questions texte, synthétise les réponses récurrentes sans inventer de thème.`;

  if (isOllamaConfigured()) {
    try {
      const content = await chatWithOllama(
        [{ role: 'user', content: prompt }],
        { jsonMode: true, temperature: 0.2 },
      );
      return parseAnalysis(content, 'ollama');
    } catch (error: any) {
      logger.warn(`[survey-analysis] Ollama échoué : ${error.message}`);
    }
  }

  const apiKey = process.env.DEEPSEEK_API_KEY || '';
  if (!apiKey) {
    throw new Error('Aucun fournisseur IA configuré pour l’analyse du sondage.');
  }

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    throw new Error(`Analyse IA impossible (HTTP ${response.status}).`);
  }
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('Réponse IA vide.');
  return parseAnalysis(content, 'deepseek');
};
