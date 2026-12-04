import { Request, Response } from 'express';
import crypto from 'crypto';
import { db } from '../db/knex';
import { analyzeSurveyResponses } from '../services/surveyAnalysisService';

const parseJson = (value: unknown, fallback: any) => {
  if (typeof value !== 'string') return value ?? fallback;
  try { return JSON.parse(value); } catch { return fallback; }
};

const canAccessProject = async (projectId: string, userId: string) =>
  !!await db('project_members').where({ projectId, userId }).first();

export const listSurveys = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });
    const surveys = await db('project_surveys').where({ project_id: projectId }).orderBy('created_at', 'desc');
    const withQuestions = await Promise.all(surveys.map(async survey => ({
      ...survey,
      questions: await db('survey_questions').where({ survey_id: survey.id }).orderBy('position', 'asc'),
      responsesCount: Number(await db('survey_responses').where({ survey_id: survey.id }).count('* as count').first().then((row: any) => row?.count || 0)),
    })));
    res.json({ success: true, surveys: withQuestions });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createSurvey = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!await canAccessProject(projectId, userId)) return res.status(403).json({ error: 'Accès non autorisé' });
    const title = String(req.body.title || '').trim();
    if (!title) return res.status(400).json({ error: 'Titre requis' });
    const questions = Array.isArray(req.body.questions) ? req.body.questions : [];
    if (req.body.surveyType === 'INTERVIEW' && req.body.transcriptionId) {
      const transcription = await db('transcriptions')
        .where({ id: req.body.transcriptionId, projectId })
        .first();
      if (!transcription) {
        return res.status(400).json({ error: 'La transcription sélectionnée n’appartient pas au projet' });
      }
    }

    const survey = {
      id: crypto.randomUUID(),
      project_id: projectId,
      user_id: userId,
      title,
      description: String(req.body.description || '').trim() || null,
      status: req.body.status === 'ACTIVE' ? 'ACTIVE' : 'DRAFT',
      share_link: crypto.randomBytes(12).toString('hex'),
      survey_type: req.body.surveyType === 'INTERVIEW' ? 'INTERVIEW' : 'QUESTIONNAIRE',
      interview_transcription_id: req.body.transcriptionId?.trim() || null,
    };
    await db('project_surveys').insert(survey);

    const rows = questions
      .map((question: any, index: number) => ({
        id: crypto.randomUUID(),
        survey_id: survey.id,
        text: String(question.text || '').trim(),
        question_type: ['TEXT', 'MULTIPLE_CHOICE', 'SCALE'].includes(question.type) ? question.type : 'TEXT',
        options: JSON.stringify(Array.isArray(question.options) ? question.options : []),
        required: Boolean(question.required),
        position: index,
      }))
      .filter((question: any) => question.text);
    if (rows.length) await db('survey_questions').insert(rows);

    res.status(201).json({ success: true, survey: { ...survey, questions: rows } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getSurveyPublic = async (req: Request, res: Response) => {
  try {
    const survey = await db('project_surveys').where({ share_link: req.params.shareLink, status: 'ACTIVE' }).first();
    if (!survey) return res.status(404).json({ error: 'Sondage introuvable ou non publié' });
    const questions = await db('survey_questions').where({ survey_id: survey.id }).orderBy('position', 'asc');
    res.json({
      success: true,
      survey: {
        id: survey.id,
        title: survey.title,
        description: survey.description,
        questions: questions.map(question => ({
          ...question,
          options: parseJson(question.options, []),
        })),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const submitSurvey = async (req: Request, res: Response) => {
  try {
    const survey = await db('project_surveys').where({ share_link: req.params.shareLink, status: 'ACTIVE' }).first();
    if (!survey) return res.status(404).json({ error: 'Sondage introuvable ou non publié' });
    const questions = await db('survey_questions').where({ survey_id: survey.id }).orderBy('position', 'asc');
    const answers = req.body.answers;
    if (!answers || typeof answers !== 'object') return res.status(400).json({ error: 'Réponses requises' });

    for (const question of questions) {
      if (question.required && (answers[question.id] === undefined || answers[question.id] === null || answers[question.id] === '')) {
        return res.status(400).json({ error: `Réponse requise : ${question.text}` });
      }
    }

    await db('survey_responses').insert({
      id: crypto.randomUUID(),
      survey_id: survey.id,
      answers: JSON.stringify(answers),
    });
    res.status(201).json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getSurveyResponses = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const survey = await db('project_surveys').where({ id: req.params.surveyId, user_id: userId }).first();
    if (!survey) return res.status(404).json({ error: 'Sondage non trouvé' });
    const questions = await db('survey_questions').where({ survey_id: survey.id }).orderBy('position', 'asc');
    const rows = await db('survey_responses').where({ survey_id: survey.id }).orderBy('created_at', 'desc');
    res.json({
      success: true,
      questions,
      responses: rows.map(row => ({
        id: row.id,
        created_at: row.created_at,
        answers: parseJson(row.answers, {}),
        source_type: row.source_type,
        source_reference_id: row.source_reference_id,
        participant_name: row.participant_name,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const submitInterviewResponse = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const survey = await db('project_surveys').where({ id: req.params.surveyId, user_id: userId }).first();
    if (!survey) return res.status(404).json({ error: 'Sondage introuvable' });
    if (survey.survey_type !== 'INTERVIEW') {
      return res.status(400).json({ error: 'Ce sondage n’est pas configuré comme entretien oral' });
    }

    const transcriptionId = String(req.body.transcriptionId || survey.interview_transcription_id || '').trim();
    if (!transcriptionId) return res.status(400).json({ error: 'Transcription de l’entretien requise' });
    const transcription = await db('transcriptions').where({ id: transcriptionId, projectId: survey.project_id }).first();
    if (!transcription) return res.status(404).json({ error: 'Transcription introuvable dans ce projet' });

    const answers = req.body.answers;
    if (!answers || typeof answers !== 'object') return res.status(400).json({ error: 'Réponses requises' });
    const questions = await db('survey_questions').where({ survey_id: survey.id }).orderBy('position', 'asc');
    for (const question of questions) {
      if (question.required && (answers[question.id] === undefined || answers[question.id] === null || answers[question.id] === '')) {
        return res.status(400).json({ error: `Réponse requise : ${question.text}` });
      }
    }

    await db('survey_responses').insert({
      id: crypto.randomUUID(),
      survey_id: survey.id,
      answers: JSON.stringify(answers),
      source_type: 'INTERVIEW',
      source_reference_id: transcriptionId,
      participant_name: String(req.body.participantName || '').trim() || null,
    });
    res.status(201).json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const analyzeSurvey = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const survey = await db('project_surveys').where({ id: req.params.surveyId, user_id: userId }).first();
    if (!survey) return res.status(404).json({ error: 'Sondage non trouvé' });

    const questions = await db('survey_questions')
      .where({ survey_id: survey.id })
      .orderBy('position', 'asc');
    const rows = await db('survey_responses').where({ survey_id: survey.id });
    const responses = rows.map(row => ({
      answers: parseJson(row.answers, {}),
      source_type: row.source_type,
      participant_name: row.participant_name,
    }));

    if (responses.length === 0) {
      return res.status(400).json({ error: 'Aucune réponse disponible pour lancer l’analyse.' });
    }

    const analysis = await analyzeSurveyResponses(
      questions.map(question => ({
        id: question.id,
        text: question.text,
        question_type: question.question_type,
        options: parseJson(question.options, []),
      })),
      responses,
    );
    res.json({ success: true, analysis });
  } catch (error: any) {
    const message = error.message || 'Impossible d’analyser les réponses.';
    console.error('Erreur analyse sondage:', error);
    res.status(502).json({ error: message });
  }
};

export const deleteSurvey = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const deleted = await db('project_surveys').where({ id: req.params.surveyId, user_id: userId }).delete();
    if (!deleted) return res.status(404).json({ error: 'Sondage non trouvé' });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
