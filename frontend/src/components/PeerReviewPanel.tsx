import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

interface Review {
  id: string;
  reviewer_id: string;
  reviewer_name?: string;
  reviewer_email?: string;
  decision?: 'APPROVE' | 'REVISION' | 'REJECT';
  comments?: string;
  submitted_at?: string;
}

interface Submission {
  id: string;
  title: string;
  draft: string;
  status: string;
  version: number;
  author_id: string;
  created_at: string;
  reviews: Review[];
}

export const PeerReviewPanel: React.FC<{ projectId: string }> = ({ projectId }) => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [title, setTitle] = useState('');
  const [draft, setDraft] = useState('');
  const [reviewerEmails, setReviewerEmails] = useState<Record<string, string>>({});
  const [decisions, setDecisions] = useState<Record<string, { decision: string; comments: string }>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/peer-reviews/project/${projectId}`);
      setSubmissions(res.data.submissions || []);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de charger les relectures.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [projectId]);

  const createSubmission = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await api.post(`/peer-reviews/project/${projectId}`, { title, draft });
      setTitle('');
      setDraft('');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de soumettre le brouillon.');
    }
  };

  const assignReviewer = async (submissionId: string) => {
    setError('');
    try {
      await api.post(`/peer-reviews/${submissionId}/reviewers`, { email: reviewerEmails[submissionId] });
      setReviewerEmails(current => ({ ...current, [submissionId]: '' }));
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible d’assigner le relecteur.');
    }
  };

  const submitReview = async (submissionId: string) => {
    const value = decisions[submissionId];
    if (!value?.decision) return;
    setError('');
    try {
      await api.post(`/peer-reviews/${submissionId}/reviews`, value);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible d’enregistrer la relecture.');
    }
  };

  const deleteSubmission = async (submissionId: string) => {
    if (!window.confirm('Supprimer cette soumission ?')) return;
    try {
      await api.delete(`/peer-reviews/${submissionId}`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de supprimer la soumission.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {error && <div style={{ color: '#b91c1c', fontSize: '13px' }}>{error}</div>}
      <form onSubmit={createSubmission} style={{ display: 'grid', gap: '10px', padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb' }}>
        <h3 style={{ margin: 0 }}>Soumettre un brouillon</h3>
        <input required placeholder="Titre du brouillon *" value={title} onChange={e => setTitle(e.target.value)} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
        <textarea required rows={10} placeholder="Texte à relire *" value={draft} onChange={e => setDraft(e.target.value)} style={{ padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontFamily: 'inherit' }} />
        <button type="submit" style={{ justifySelf: 'start', padding: '10px 16px', border: 'none', borderRadius: '6px', background: '#2563eb', color: 'white', fontWeight: 700 }}>Soumettre</button>
      </form>

      <div>
        <h3 style={{ margin: '0 0 10px' }}>Soumissions ({submissions.length})</h3>
        {loading ? <p>Chargement...</p> : submissions.length === 0 ? <p style={{ color: '#6b7280' }}>Aucune soumission.</p> : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {submissions.map(submission => (
              <article key={submission.id} style={{ padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: 'white' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <div><strong>{submission.title}</strong><div style={{ fontSize: '12px', color: '#6b7280' }}>Version {submission.version} · {submission.status}</div></div>
                  <button type="button" onClick={() => deleteSubmission(submission.id)} style={{ border: 'none', background: 'transparent', color: '#b91c1c', cursor: 'pointer' }}>Supprimer</button>
                </div>
                <details style={{ marginTop: '8px' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '13px', fontWeight: 700 }}>Voir le brouillon</summary>
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '13px', lineHeight: 1.6 }}>{submission.draft}</pre>
                </details>

                <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                  <input type="email" placeholder="Email du relecteur" value={reviewerEmails[submission.id] || ''} onChange={e => setReviewerEmails(current => ({ ...current, [submission.id]: e.target.value }))} style={{ flex: 1, minWidth: '220px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
                  <button type="button" onClick={() => assignReviewer(submission.id)} style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer' }}>Assigner</button>
                </div>

                {submission.reviews.length > 0 && (
                  <div style={{ display: 'grid', gap: '6px', marginTop: '10px' }}>
                    {submission.reviews.map(review => (
                      <div key={review.id} style={{ padding: '8px', borderRadius: '6px', background: '#f9fafb', fontSize: '12px' }}>
                        <strong>{review.reviewer_name || review.reviewer_email || 'Relecteur'}</strong>
                        {review.decision ? ` — ${review.decision}` : ' — En attente'}
                        {review.comments && <div style={{ marginTop: '4px', whiteSpace: 'pre-wrap' }}>{review.comments}</div>}
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'grid', gap: '6px', marginTop: '10px' }}>
                  <select value={decisions[submission.id]?.decision || ''} onChange={e => setDecisions(current => ({ ...current, [submission.id]: { decision: e.target.value, comments: current[submission.id]?.comments || '' } }))} style={{ padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
                    <option value="">Décision de relecture</option>
                    <option value="APPROVE">Approuver</option>
                    <option value="REVISION">Demander une révision</option>
                    <option value="REJECT">Rejeter</option>
                  </select>
                  <textarea rows={3} placeholder="Commentaires du relecteur" value={decisions[submission.id]?.comments || ''} onChange={e => setDecisions(current => ({ ...current, [submission.id]: { decision: current[submission.id]?.decision || '', comments: e.target.value } }))} style={{ padding: '8px', border: '1px solid #d1d5db', borderRadius: '6px' }} />
                  <button type="button" onClick={() => submitReview(submission.id)} style={{ justifySelf: 'start', padding: '8px 12px', border: 'none', borderRadius: '6px', background: '#059669', color: 'white', cursor: 'pointer' }}>Soumettre ma relecture</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
