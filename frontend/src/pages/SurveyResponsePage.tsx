import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';

interface Question {
  id: string;
  text: string;
  question_type: 'TEXT' | 'MULTIPLE_CHOICE' | 'SCALE';
  options: string[];
  required: boolean;
}

export default function SurveyResponsePage() {
  const { shareLink } = useParams<{ shareLink: string }>();
  const [survey, setSurvey] = useState<{ title: string; description?: string; questions: Question[] } | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/surveys/public/${shareLink}`)
      .then(res => setSurvey(res.data.survey))
      .catch(err => setError(err.response?.data?.error || 'Sondage introuvable.'))
      .finally(() => setLoading(false));
  }, [shareLink]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await api.post(`/surveys/public/${shareLink}/responses`, { answers });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible d’envoyer les réponses.');
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Chargement...</div>;
  if (submitted) return <div style={{ maxWidth: '620px', margin: '60px auto', padding: '24px', textAlign: 'center' }}><h2>Merci !</h2><p>Votre réponse a été enregistrée.</p></div>;
  if (error && !survey) return <div style={{ maxWidth: '620px', margin: '60px auto', padding: '24px', textAlign: 'center', color: '#b91c1c' }}>{error}</div>;
  if (!survey) return null;

  return (
    <main style={{ maxWidth: '620px', margin: '40px auto', padding: '16px' }}>
      <form onSubmit={submit} style={{ display: 'grid', gap: '16px', padding: '24px', border: '1px solid #e5e7eb', borderRadius: '12px', background: 'white' }}>
        <h1 style={{ margin: 0 }}>{survey.title}</h1>
        {survey.description && <p style={{ color: '#4b5563', margin: 0 }}>{survey.description}</p>}
        {error && <div style={{ color: '#b91c1c', fontSize: '13px' }}>{error}</div>}
        {survey.questions.map(question => (
          <fieldset key={question.id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px' }}>
            <legend style={{ padding: '0 6px', fontWeight: 700 }}>{question.text}{question.required ? ' *' : ''}</legend>
            {question.question_type === 'TEXT' && (
              <textarea required={question.required} value={answers[question.id] || ''} onChange={e => setAnswers(current => ({ ...current, [question.id]: e.target.value }))} rows={3} style={{ width: '100%', boxSizing: 'border-box', padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
            )}
            {question.question_type === 'MULTIPLE_CHOICE' && (
              <div style={{ display: 'grid', gap: '6px' }}>
                {question.options.map(option => (
                  <label key={option} style={{ display: 'flex', gap: '8px' }}>
                    <input type="radio" required={question.required} name={question.id} value={option} checked={answers[question.id] === option} onChange={e => setAnswers(current => ({ ...current, [question.id]: e.target.value }))} />
                    {option}
                  </label>
                ))}
              </div>
            )}
            {question.question_type === 'SCALE' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '320px' }}>
                {[1, 2, 3, 4, 5].map(value => (
                  <label key={value} style={{ display: 'grid', justifyItems: 'center', gap: '4px' }}>
                    <input type="radio" required={question.required} name={question.id} value={String(value)} checked={answers[question.id] === String(value)} onChange={e => setAnswers(current => ({ ...current, [question.id]: e.target.value }))} />
                    {value}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
        ))}
        <button type="submit" style={{ padding: '12px', border: 'none', borderRadius: '8px', background: '#2563eb', color: 'white', fontWeight: 700 }}>Envoyer mes réponses</button>
      </form>
    </main>
  );
}
