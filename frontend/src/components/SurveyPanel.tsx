import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

interface SurveyQuestion {
  id?: string;
  text: string;
  type: 'TEXT' | 'MULTIPLE_CHOICE' | 'SCALE';
  options: string[];
  required: boolean;
  position?: number;
}

interface Survey {
  id: string;
  title: string;
  description?: string;
  status: 'DRAFT' | 'ACTIVE';
  share_link: string;
  questions: SurveyQuestion[];
  responsesCount?: number;
  survey_type?: 'QUESTIONNAIRE' | 'INTERVIEW';
  interview_transcription_id?: string;
}

interface SurveyResponseData {
  id: string;
  created_at: string;
  answers: Record<string, string>;
  source_type?: 'PUBLIC' | 'INTERVIEW';
  source_reference_id?: string;
  participant_name?: string;
}

interface ResponseQuestion {
  id: string;
  text: string;
  question_type: 'TEXT' | 'MULTIPLE_CHOICE' | 'SCALE';
  options: string[];
}

type ResponseQuestionInput = Omit<ResponseQuestion, 'options'> & {
  options: string[] | string | null;
};

const parseResponseQuestionOptions = (options: ResponseQuestionInput['options']): string[] => {
  if (Array.isArray(options)) return options;
  if (typeof options !== 'string') return [];

  try {
    const parsed: unknown = JSON.parse(options);
    return Array.isArray(parsed)
      ? parsed.filter((option): option is string => typeof option === 'string')
      : [];
  } catch {
    return [];
  }
};

interface SurveyAnalysis {
  summary: string;
  recurring_themes: string[];
  notable_results: string[];
  limitations: string[];
  provider: 'ollama' | 'deepseek';
}

export const SurveyPanel: React.FC<{ projectId: string }> = ({ projectId }) => {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'ACTIVE'>('ACTIVE');
  const [questions, setQuestions] = useState<SurveyQuestion[]>([
    { text: '', type: 'TEXT', options: [], required: false },
  ]);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string | null>(null);
  const [responseQuestions, setResponseQuestions] = useState<ResponseQuestion[]>([]);
  const [responses, setResponses] = useState<SurveyResponseData[]>([]);
  const [responsesLoading, setResponsesLoading] = useState(false);
  const [surveyType, setSurveyType] = useState<'QUESTIONNAIRE' | 'INTERVIEW'>('QUESTIONNAIRE');
  const [transcriptions, setTranscriptions] = useState<Array<{ id: string; title: string; transcriptText?: string; status: string }>>([]);
  const [transcriptionId, setTranscriptionId] = useState('');
  const [participantName, setParticipantName] = useState('');
  const [interviewAnswers, setInterviewAnswers] = useState<Record<string, string>>({});
  const [analysis, setAnalysis] = useState<SurveyAnalysis | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/surveys/project/${projectId}`);
      setSurveys(res.data.surveys || []);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de charger les sondages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [projectId]);

  useEffect(() => {
    api.get('/transcriptions', { params: { projectId, limit: 100 } })
      .then(res => setTranscriptions(res.data.data?.transcriptions || []))
      .catch(() => setTranscriptions([]));
  }, [projectId]);

  const updateQuestion = (index: number, patch: Partial<SurveyQuestion>) => {
    setQuestions(current => current.map((question, i) => i === index ? { ...question, ...patch } : question));
  };

  const createSurvey = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const validQuestions = questions.filter(question => question.text.trim());
    if (!title.trim() || !validQuestions.length) {
      setError('Un titre et au moins une question sont requis.');
      return;
    }
    try {
      await api.post(`/surveys/project/${projectId}`, {
        title,
        description,
        status,
        questions: validQuestions,
        surveyType,
        transcriptionId: surveyType === 'INTERVIEW' ? transcriptionId : undefined,
      });
      setTitle('');
      setDescription('');
      setStatus('ACTIVE');
      setQuestions([{ text: '', type: 'TEXT', options: [], required: false }]);
      setSurveyType('QUESTIONNAIRE');
      setTranscriptionId('');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de créer le sondage.');
    }
  };

  const deleteSurvey = async (surveyId: string) => {
    if (!window.confirm('Supprimer ce sondage ?')) return;
    try {
      await api.delete(`/surveys/${surveyId}`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de supprimer le sondage.');
    }
  };

  const copyLink = async (survey: Survey) => {
    const link = `${window.location.origin}/survey/${survey.share_link}`;
    await navigator.clipboard?.writeText(link);
  };

  const openResponses = async (surveyId: string) => {
    setSelectedSurveyId(surveyId);
    setResponsesLoading(true);
    setError('');
    setInterviewAnswers({});
    setAnalysis(null);
    try {
      const res = await api.get(`/surveys/${surveyId}/responses`);
      const loadedQuestions = (res.data.questions || []).map((question: ResponseQuestionInput) => ({
        ...question,
        options: parseResponseQuestionOptions(question.options),
      }));
      setResponseQuestions(loadedQuestions);
      setResponses(res.data.responses || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de charger les réponses.');
    } finally {
      setResponsesLoading(false);
    }
  };

  const analyzeResponses = async () => {
    if (!selectedSurveyId) return;
    setAnalysisLoading(true);
    setError('');
    try {
      const res = await api.post(`/surveys/${selectedSurveyId}/analyze`);
      setAnalysis(res.data.analysis);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible d’analyser les réponses.');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const exportCsv = () => {
    if (!selectedSurveyId || !responses.length) return;
    const headers = ['Date', ...responseQuestions.map(question => question.text)];
    const rows = responses.map(response => [
      new Date(response.created_at).toLocaleString(),
      ...responseQuestions.map(question => String(response.answers[question.id] ?? '').replace(/"/g, '""')),
    ]);
    const csv = [headers, ...rows]
      .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'reponses-sondage.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = async (survey: Survey, completed = false) => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    let y = 20;
    doc.setFontSize(18);
    doc.text(survey.title, 20, y);
    y += 10;
    doc.setFontSize(11);
    if (survey.description) {
      const descriptionLines = doc.splitTextToSize(survey.description, 170);
      doc.text(descriptionLines, 20, y);
      y += descriptionLines.length * 5 + 4;
    }
    if (survey.survey_type === 'INTERVIEW') {
      doc.text('Mode : entretien oral', 20, y);
      y += 8;
    }

    survey.questions.forEach((question, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const lines = doc.splitTextToSize(`${index + 1}. ${question.text}${question.required ? ' *' : ''}`, 170);
      doc.setFontSize(12);
      doc.text(lines, 20, y);
      y += lines.length * 5 + 4;
      doc.setFontSize(10);
      if (question.type === 'MULTIPLE_CHOICE') {
        question.options.forEach(option => {
          doc.text(`☐ ${option}`, 24, y);
          y += 6;
        });
      } else if (question.type === 'SCALE') {
        doc.text('1  2  3  4  5', 24, y);
        y += 8;
      } else {
        doc.line(20, y + 4, 190, y + 4);
        doc.line(20, y + 12, 190, y + 12);
        y += 16;
      }
      y += 4;
    });

    doc.save(`${completed ? 'reponses-' : 'formulaire-'}${survey.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`);
  };

  const printSurvey = (survey: Survey) => {
    const questionsHtml = survey.questions.map((question, index) => {
      const options = question.type === 'MULTIPLE_CHOICE'
        ? question.options.map(option => `<label><input type="checkbox"> ${option}</label>`).join('<br>')
        : question.type === 'SCALE'
          ? [1, 2, 3, 4, 5].map(value => `<label><input type="radio" name="q-${index}"> ${value}</label>`).join(' ')
          : '<div class="lines"></div>';
      return `<section><strong>${index + 1}. ${question.text}${question.required ? ' *' : ''}</strong>${options ? `<div>${options}</div>` : ''}</section>`;
    }).join('');
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) return;
    printWindow.document.write(`<!doctype html><html><head><title>${survey.title}</title><style>@page{margin:20mm}body{font-family:Arial,sans-serif;font-size:12pt}section{margin:16px 0;break-inside:avoid}.lines{height:42px;border-bottom:1px solid #333;background:repeating-linear-gradient(to bottom,transparent,transparent 20px,#999 21px)}@media print{button{display:none}}</style></head><body><h1>${survey.title}</h1>${survey.description ? `<p>${survey.description}</p>` : ''}<p><strong>Participant :</strong> ________________________________</p>${questionsHtml}</body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const submitInterviewResponse = async (surveyId: string) => {
    setError('');
    try {
      await api.post(`/surveys/${surveyId}/interviews`, {
        participantName,
        transcriptionId: transcriptionId || undefined,
        answers: interviewAnswers,
      });
      setParticipantName('');
      setInterviewAnswers({});
      await openResponses(surveyId);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible d’enregistrer l’entretien.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {error && <div style={{ color: '#b91c1c', fontSize: '13px' }}>{error}</div>}
      <form onSubmit={createSurvey} style={{ display: 'grid', gap: '10px', padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb' }}>
        <h3 style={{ margin: 0 }}>Créer un sondage</h3>
        <input required placeholder="Titre *" value={title} onChange={e => setTitle(e.target.value)} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
        <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} rows={2} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
        <select value={status} onChange={e => setStatus(e.target.value as 'DRAFT' | 'ACTIVE')} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
          <option value="ACTIVE">Publié</option>
          <option value="DRAFT">Brouillon</option>
        </select>
        <select value={surveyType} onChange={e => setSurveyType(e.target.value as 'QUESTIONNAIRE' | 'INTERVIEW')} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
          <option value="QUESTIONNAIRE">Questionnaire</option>
          <option value="INTERVIEW">Entretien oral</option>
        </select>
        {surveyType === 'INTERVIEW' && (
          <div style={{ display: 'grid', gap: '8px', padding: '10px', border: '1px solid #bfdbfe', borderRadius: '6px', background: '#eff6ff' }}>
            <select required value={transcriptionId} onChange={e => setTranscriptionId(e.target.value)} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
              <option value="">Sélectionner une transcription d’entretien *</option>
              {transcriptions.map(transcription => (
                <option key={transcription.id} value={transcription.id}>
                  {transcription.title} — {transcription.status}
                </option>
              ))}
            </select>
            <small style={{ color: '#6b7280' }}>L’audio doit être uploadé puis transcrit dans l’onglet Audio du projet. Vous pourrez ensuite saisir les réponses correspondantes.</small>
          </div>
        )}

        {questions.map((question, index) => (
          <div key={index} style={{ display: 'grid', gap: '8px', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: 'white' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input placeholder={`Question ${index + 1}`} value={question.text} onChange={e => updateQuestion(index, { text: e.target.value })} style={{ flex: 1, minWidth: '220px', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
              <select value={question.type} onChange={e => updateQuestion(index, { type: e.target.value as SurveyQuestion['type'], options: e.target.value === 'MULTIPLE_CHOICE' ? (question.options.length ? question.options : ['Option 1', 'Option 2']) : [] })} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
                <option value="TEXT">Texte</option>
                <option value="MULTIPLE_CHOICE">Choix multiples</option>
                <option value="SCALE">Échelle 1 à 5</option>
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                <input type="checkbox" checked={question.required} onChange={e => updateQuestion(index, { required: e.target.checked })} />
                Obligatoire
              </label>
            </div>
            {question.type === 'MULTIPLE_CHOICE' && (
              <textarea rows={3} placeholder="Une option par ligne" value={question.options.join('\n')} onChange={e => updateQuestion(index, { options: e.target.value.split('\n').map(value => value.trim()).filter(Boolean) })} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
            )}
            {questions.length > 1 && (
              <button type="button" onClick={() => setQuestions(current => current.filter((_, i) => i !== index))} style={{ justifySelf: 'start', border: 'none', background: 'transparent', color: '#b91c1c', cursor: 'pointer' }}>Supprimer la question</button>
            )}
          </div>
        ))}

        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={() => setQuestions(current => [...current, { text: '', type: 'TEXT', options: [], required: false }])} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', cursor: 'pointer' }}>Ajouter une question</button>
          <button type="submit" style={{ padding: '8px 12px', borderRadius: '6px', border: 'none', background: '#2563eb', color: 'white', fontWeight: 700, cursor: 'pointer' }}>Créer le sondage</button>
        </div>
      </form>

      <div>
        <h3 style={{ margin: '0 0 10px' }}>Sondages ({surveys.length})</h3>
        {loading ? <p>Chargement...</p> : surveys.length === 0 ? <p style={{ color: '#6b7280' }}>Aucun sondage créé.</p> : (
          <div style={{ display: 'grid', gap: '8px' }}>
            {surveys.map(survey => (
              <article key={survey.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                <div>
                  <strong>{survey.title}</strong>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                    {survey.status === 'ACTIVE' ? 'Publié' : 'Brouillon'} · {survey.questions?.length || 0} question(s) · {survey.responsesCount || 0} réponse(s)
                  </div>
                  {survey.status === 'ACTIVE' && <code style={{ fontSize: '11px' }}>{window.location.origin}/survey/{survey.share_link}</code>}
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'start' }}>
                  <button type="button" onClick={() => exportPdf(survey)} style={{ border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', padding: '6px 8px', cursor: 'pointer' }}>PDF</button>
                  <button type="button" onClick={() => printSurvey(survey)} style={{ border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', padding: '6px 8px', cursor: 'pointer' }}>Imprimer</button>
                  <button type="button" onClick={() => openResponses(survey.id)} style={{ border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', padding: '6px 8px', cursor: 'pointer' }}>
                    Réponses
                  </button>
                  {survey.status === 'ACTIVE' && <button type="button" onClick={() => copyLink(survey)} style={{ border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', padding: '6px 8px', cursor: 'pointer' }}>Copier</button>}
                  <button type="button" onClick={() => deleteSurvey(survey.id)} style={{ border: 'none', background: 'transparent', color: '#b91c1c', cursor: 'pointer' }}>Supprimer</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedSurveyId && (
        <div style={{ padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px', background: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <h3 style={{ margin: 0 }}>Réponses collectées</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={analyzeResponses} disabled={!responses.length || analysisLoading} style={{ padding: '8px 12px', borderRadius: '6px', border: 'none', background: '#7c3aed', color: 'white', cursor: responses.length && !analysisLoading ? 'pointer' : 'not-allowed' }}>
                {analysisLoading ? 'Analyse...' : 'Analyser avec l’IA'}
              </button>
              <button type="button" onClick={exportCsv} disabled={!responses.length} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', cursor: responses.length ? 'pointer' : 'not-allowed' }}>Exporter CSV</button>
              <button type="button" onClick={() => setSelectedSurveyId(null)} style={{ padding: '8px 12px', borderRadius: '6px', border: 'none', background: '#e5e7eb', cursor: 'pointer' }}>Fermer</button>
            </div>
          </div>

          {analysis && (
            <div style={{ display: 'grid', gap: '10px', marginBottom: '16px', padding: '14px', border: '1px solid #c4b5fd', borderRadius: '8px', background: '#faf5ff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <h4 style={{ margin: 0, color: '#5b21b6' }}>Analyse assistée par IA</h4>
                <span style={{ fontSize: '11px', color: '#6b7280' }}>Fournisseur : {analysis.provider === 'ollama' ? 'Ollama local' : 'DeepSeek'}</span>
              </div>
              <p style={{ margin: 0, lineHeight: 1.6, fontSize: '13px' }}>{analysis.summary}</p>
              {analysis.recurring_themes.length > 0 && (
                <div>
                  <strong style={{ fontSize: '12px' }}>Thèmes récurrents</strong>
                  <ul style={{ margin: '4px 0 0', paddingLeft: '20px', fontSize: '13px' }}>
                    {analysis.recurring_themes.map((theme, index) => <li key={index}>{theme}</li>)}
                  </ul>
                </div>
              )}
              {analysis.notable_results.length > 0 && (
                <div>
                  <strong style={{ fontSize: '12px' }}>Résultats notables</strong>
                  <ul style={{ margin: '4px 0 0', paddingLeft: '20px', fontSize: '13px' }}>
                    {analysis.notable_results.map((result, index) => <li key={index}>{result}</li>)}
                  </ul>
                </div>
              )}
              {analysis.limitations.length > 0 && (
                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                  <strong>Limites :</strong> {analysis.limitations.join(' ')}
                </div>
              )}
              <p style={{ margin: 0, fontSize: '11px', color: '#6b7280', fontStyle: 'italic' }}>
                Cette synthèse est une aide à l’interprétation. Elle doit être vérifiée par le chercheur.
              </p>
            </div>
          )}

          {surveys.find(survey => survey.id === selectedSurveyId)?.survey_type === 'INTERVIEW' && (
            <div style={{ display: 'grid', gap: '10px', marginBottom: '16px', padding: '12px', border: '1px solid #bfdbfe', borderRadius: '8px', background: '#eff6ff' }}>
              <h4 style={{ margin: 0 }}>Saisir les réponses d’un entretien</h4>
              <input placeholder="Nom du participant (optionnel)" value={participantName} onChange={e => setParticipantName(e.target.value)} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
              <select value={transcriptionId} onChange={e => setTranscriptionId(e.target.value)} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
                <option value="">Transcription associée à cet entretien</option>
                {transcriptions.map(transcription => (
                  <option key={transcription.id} value={transcription.id}>{transcription.title}</option>
                ))}
              </select>
              {responseQuestions.map(question => (
                <div key={question.id}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>{question.text}</label>
                  {question.question_type === 'TEXT' ? (
                    <textarea rows={2} value={interviewAnswers[question.id] || ''} onChange={e => setInterviewAnswers(current => ({ ...current, [question.id]: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
                  ) : question.question_type === 'MULTIPLE_CHOICE' ? (
                    <select value={interviewAnswers[question.id] || ''} onChange={e => setInterviewAnswers(current => ({ ...current, [question.id]: e.target.value }))} style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
                      <option value="">Choisir une réponse</option>
                      {question.options.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <select value={interviewAnswers[question.id] || ''} onChange={e => setInterviewAnswers(current => ({ ...current, [question.id]: e.target.value }))} style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
                      <option value="">Choisir une valeur</option>
                      {[1, 2, 3, 4, 5].map(value => <option key={value} value={String(value)}>{value}</option>)}
                    </select>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => submitInterviewResponse(selectedSurveyId)} disabled={!transcriptionId && !surveys.find(survey => survey.id === selectedSurveyId)?.interview_transcription_id} style={{ justifySelf: 'start', padding: '8px 12px', border: 'none', borderRadius: '6px', background: '#2563eb', color: 'white', cursor: 'pointer' }}>Enregistrer l’entretien</button>
            </div>
          )}

          {responsesLoading ? (
            <p>Chargement des réponses...</p>
          ) : responses.length === 0 ? (
            <p style={{ color: '#6b7280' }}>Aucune réponse pour ce sondage.</p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {responseQuestions.map(question => {
                const values = responses
                  .map(response => String(response.answers[question.id] ?? '').trim())
                  .filter(Boolean);
                const counts = new Map<string, number>();
                values.forEach(value => counts.set(value, (counts.get(value) || 0) + 1));

                return (
                  <section key={question.id} style={{ padding: '12px', borderRadius: '8px', background: '#f9fafb', border: '1px solid #e5e7eb' }}>
                    <h4 style={{ margin: '0 0 8px', fontSize: '14px' }}>{question.text}</h4>
                    {question.question_type === 'TEXT' ? (
                      values.length ? (
                        <ul style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '4px', fontSize: '13px' }}>
                          {values.map((value, index) => <li key={`${question.id}-${index}`}>{value}</li>)}
                        </ul>
                      ) : <p style={{ margin: 0, color: '#6b7280', fontSize: '12px' }}>Aucune réponse textuelle.</p>
                    ) : (
                      <div style={{ display: 'grid', gap: '6px' }}>
                        {Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([value, count]) => {
                          const percentage = values.length ? Math.round(count / values.length * 100) : 0;
                          return (
                            <div key={value}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                                <span>{value}</span><strong>{count} ({percentage}%)</strong>
                              </div>
                              <div style={{ height: '8px', borderRadius: '4px', background: '#e5e7eb', overflow: 'hidden' }}>
                                <div style={{ width: `${percentage}%`, height: '100%', background: '#2563eb' }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
