import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

interface Template {
  title: string;
  description: string;
  structure: string[];
}

interface ConventionCheck {
  category: string;
  severity: 'info' | 'warning';
  message: string;
}

export const WritingAssistantPanel: React.FC = () => {
  const [templates, setTemplates] = useState<Record<string, Template>>({});
  const [activeTemplate, setActiveTemplate] = useState('introduction');
  const [text, setText] = useState('');
  const [style, setStyle] = useState('IMRAD');
  const [checks, setChecks] = useState<ConventionCheck[]>([]);
  const [abstract, setAbstract] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/writing/templates')
      .then(res => setTemplates(res.data.templates || {}))
      .catch(() => setError('Impossible de charger les modèles.'));
  }, []);

  const checkConventions = async () => {
    setError('');
    try {
      const res = await api.post('/writing/conventions', { text });
      setChecks(res.data.checks || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de vérifier le texte.');
    }
  };

  const generateAbstract = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/writing/abstract', { text, style });
      setAbstract(res.data.abstract || '');
      setKeywords(res.data.keywords || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Impossible de générer le résumé.');
    } finally {
      setLoading(false);
    }
  };

  const insertTemplate = () => {
    const template = templates[activeTemplate];
    if (!template) return;
    const content = `${template.title}\n\n${template.structure.map(item => `• ${item}\n  `).join('\n')}`;
    setText(current => current ? `${current}\n\n${content}` : content);
  };

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {error && <div style={{ color: '#b91c1c', fontSize: '13px' }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 220px) 1fr', gap: '12px' }}>
        <aside style={{ display: 'grid', alignContent: 'start', gap: '6px' }}>
          {Object.entries(templates).map(([key, template]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTemplate(key)}
              style={{
                textAlign: 'left',
                padding: '10px',
                border: '1px solid',
                borderColor: activeTemplate === key ? '#2563eb' : '#e5e7eb',
                borderRadius: '6px',
                background: activeTemplate === key ? '#eff6ff' : 'white',
                cursor: 'pointer',
              }}
            >
              <strong style={{ display: 'block', fontSize: '13px' }}>{template.title}</strong>
              <span style={{ display: 'block', marginTop: '3px', fontSize: '11px', color: '#6b7280' }}>{template.description}</span>
            </button>
          ))}
        </aside>

        {templates[activeTemplate] && (
          <div style={{ padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#f9fafb' }}>
            <h3 style={{ margin: '0 0 6px' }}>{templates[activeTemplate].title}</h3>
            <p style={{ margin: '0 0 10px', fontSize: '12px', color: '#6b7280' }}>{templates[activeTemplate].description}</p>
            <ol style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: 1.6 }}>
              {templates[activeTemplate].structure.map(item => <li key={item}>{item}</li>)}
            </ol>
            <button type="button" onClick={insertTemplate} style={{ marginTop: '10px', padding: '8px 12px', border: 'none', borderRadius: '6px', background: '#2563eb', color: 'white', cursor: 'pointer' }}>Insérer le modèle</button>
          </div>
        )}
      </div>

      <textarea
        rows={16}
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Collez ou rédigez ici le texte scientifique..."
        style={{ width: '100%', boxSizing: 'border-box', padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', fontFamily: 'inherit', lineHeight: 1.6 }}
      />

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={checkConventions} disabled={text.trim().length < 20} style={{ padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: text.trim().length >= 20 ? 'pointer' : 'not-allowed' }}>Vérifier les conventions</button>
        <select value={style} onChange={e => setStyle(e.target.value)} style={{ padding: '9px', border: '1px solid #d1d5db', borderRadius: '6px' }}>
          <option value="IMRAD">Résumé IMRAD</option>
          <option value="STRUCTURED">Résumé structuré</option>
          <option value="NARRATIVE">Résumé narratif</option>
        </select>
        <button type="button" onClick={generateAbstract} disabled={loading || text.trim().length < 100} style={{ padding: '9px 12px', border: 'none', borderRadius: '6px', background: '#7c3aed', color: 'white', cursor: text.trim().length >= 100 && !loading ? 'pointer' : 'not-allowed' }}>{loading ? 'Génération...' : 'Générer le résumé / abstract'}</button>
      </div>

      {checks.length > 0 && (
        <section style={{ padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
          <h3 style={{ margin: '0 0 8px' }}>Vérification académique</h3>
          <div style={{ display: 'grid', gap: '6px' }}>
            {checks.map((check, index) => (
              <div key={index} style={{ padding: '8px', borderLeft: `3px solid ${check.severity === 'warning' ? '#f59e0b' : '#3b82f6'}`, background: '#f9fafb', fontSize: '12px' }}>
                <strong>{check.category} :</strong> {check.message}
              </div>
            ))}
          </div>
        </section>
      )}

      {abstract && (
        <section style={{ padding: '12px', border: '1px solid #c4b5fd', borderRadius: '8px', background: '#faf5ff' }}>
          <h3 style={{ margin: '0 0 8px', color: '#5b21b6' }}>Résumé généré</h3>
          <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: '13px' }}>{abstract}</p>
          {keywords.length > 0 && <p style={{ marginBottom: 0, fontSize: '12px' }}><strong>Mots-clés :</strong> {keywords.join(', ')}</p>}
          <p style={{ marginBottom: 0, marginTop: '8px', fontSize: '11px', color: '#6b7280', fontStyle: 'italic' }}>À vérifier avant soumission scientifique.</p>
        </section>
      )}
    </div>
  );
};
