// frontend/src/components/ThematicAnalysisPanel.tsx
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { AIProvenance, type AIStatus } from './AIProvenance';

interface Theme {
  name: string;
  description: string;
  related_codes: string[];
  insight: string;
}

interface ThematicAnalysisPanelProps {
  projectId: string;
  refreshTrigger?: number;
}

interface InterCase {
  id: string;
  title: string;
  createdAt: unknown;
  counts: Record<string, number>;
}

export const ThematicAnalysisPanel: React.FC<ThematicAnalysisPanelProps> = ({ projectId, refreshTrigger = 0 }) => {
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<AIStatus>('suggested');
  const [caseCodes, setCaseCodes] = useState<string[]>([]);
  const [cases, setCases] = useState<InterCase[]>([]);
  const [casesLoading, setCasesLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchComparison = async () => {
      setCasesLoading(true);
      try {
        const res = await api.get(`/codes/cases/${projectId}`);
        setCaseCodes(Array.isArray(res.data.codes) ? res.data.codes : []);
        setCases(Array.isArray(res.data.cases) ? res.data.cases : []);
      } catch (err) {
        setCaseCodes([]);
        setCases([]);
      } finally {
        setCasesLoading(false);
      }
    };
    fetchComparison();
  }, [projectId, refreshTrigger]);

  const handleGenerate = async () => {
    setLoading(true);
    setHasGenerated(false);
    setAnalysisStatus('suggested'); // Reset à chaque régénération
    try {
      const res = await api.post(`/codes/thematic/${projectId}`);
      if (res.data.success && Array.isArray(res.data.themes)) {
        setThemes(res.data.themes);
        setHasGenerated(true);
        toast.addToast({ 
          type: 'success', 
          title: 'Analyse thématique générée !',
          message: `${res.data.themes.length} thème(s) identifié(s)`
        });
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Erreur lors de l\'analyse';
      toast.addToast({ type: 'error', title: 'Erreur', message: msg });
    } finally {
      setLoading(false);
    }
  };

  const exportComparison = async () => {
    try {
      const response = await api.get(`/codes/cases/${projectId}/export`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv;charset=utf-8' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'ebeno-inter-case-comparison.csv';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
      toast.addToast({ type: 'success', title: 'Comparaison inter-cas exportée' });
    } catch {
      toast.addToast({ type: 'error', title: 'Impossible d’exporter la comparaison' });
    }
  };

  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#111' }}>
            🤖 Analyse thématique par IA
          </h3>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#666' }}>
            L'IA analyse vos codes et notes pour proposer des regroupements thématiques.
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: loading ? '#ccc' : '#7c3aed',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'wait' : 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: loading ? 'none' : '0 4px 12px rgba(124, 58, 237, 0.3)',
          }}
        >
          {loading ? '⏳ Analyse en cours...' : hasGenerated ? '🔄 Regénérer' : '✨ Générer les thèmes'}
        </button>
      </div>

      {loading && (
        <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
          <div style={{ 
            width: '40px', height: '40px', margin: '0 auto 12px',
            border: '3px solid #e5e7eb', borderTop: '3px solid #7c3aed',
            borderRadius: '50%', animation: 'spin 1s linear infinite',
          }} />
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <p style={{ fontSize: '13px' }}>L'IA lit vos codes et notes analytiques...</p>
        </div>
      )}

      {!loading && themes.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {themes.map((theme, idx) => (
            <div
              key={idx}
              style={{
                padding: '16px',
                backgroundColor: '#faf5ff',
                border: '1px solid #e9d5ff',
                borderLeft: '4px solid #7c3aed',
                borderRadius: '8px',
              }}
            >
              <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#581c87' }}>
                💡 Thème {idx + 1} : {theme.name}
              </h4>
              <p style={{ margin: '0 0 10px 0', fontSize: '13px', color: '#374151', lineHeight: 1.6 }}>
                {theme.description}
              </p>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                {theme.related_codes.map((code) => (
                  <span
                    key={code}
                    style={{
                      padding: '4px 10px',
                      backgroundColor: '#ede9fe',
                      color: '#6d28d9',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                    }}
                  >
                    🏷️ {code}
                  </span>
                ))}
              </div>

              <div style={{
                padding: '10px 12px',
                backgroundColor: 'white',
                border: '1px dashed #c4b5fd',
                borderRadius: '6px',
                fontSize: '13px',
                fontStyle: 'italic',
                color: '#4c1d95',
                lineHeight: 1.6,
              }}>
                💬 « {theme.insight} »
              </div>
            </div>
          ))}

<AIProvenance
  provider="deepseek"
  mode="cloud"
  status={analysisStatus}
  onValidate={() => setAnalysisStatus('validated')}
  onReject={() => setAnalysisStatus('rejected')}
  onReset={() => setAnalysisStatus('suggested')}
/>

<p style={{ fontSize: '11px', color: '#999', textAlign: 'center', fontStyle: 'italic', margin: '8px 0 0 0' }}>
  ⚠️ Analyse générée par IA — les thèmes doivent être vérifiés dans les sources avant toute utilisation scientifique.
</p>
        </div>
      )}

      {!loading && !hasGenerated && themes.length === 0 && (
        <div style={{
          padding: '30px',
          textAlign: 'center',
          color: '#666',
          border: '2px dashed #e5e7eb',
          borderRadius: '8px',
          fontSize: '13px',
        }}>
          <p style={{ margin: 0 }}>Cliquez sur "Générer les thèmes" pour que l'IA analyse vos codes.</p>
        </div>
      )}

      <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e5e7eb' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#111' }}>Comparaison inter-cas</h3>
          <button
            type="button"
            onClick={() => void exportComparison()}
            disabled={cases.length === 0}
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              background: cases.length === 0 ? '#f3f4f6' : 'white',
              cursor: cases.length === 0 ? 'not-allowed' : 'pointer',
              fontSize: '12px',
            }}
          >
            Exporter la comparaison
          </button>
        </div>
        <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#666' }}>
          Nombre de segments codés par source. Ce tableau décrit les données observées ; il ne constitue pas une conclusion scientifique automatique.
        </p>
        {casesLoading ? (
          <p style={{ fontSize: '13px', color: '#666' }}>Chargement de la comparaison...</p>
        ) : cases.length === 0 || caseCodes.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#666' }}>Coder les segments de plusieurs sources pour comparer les cas.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '520px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '8px', border: '1px solid #e5e7eb', background: '#f9fafb', textAlign: 'left', fontSize: '12px' }}>Source</th>
                  {caseCodes.map(code => (
                    <th key={code} style={{ padding: '8px', border: '1px solid #e5e7eb', background: '#f9fafb', textAlign: 'center', fontSize: '12px' }}>{code}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cases.map(sourceCase => (
                  <tr key={sourceCase.id}>
                    <td style={{ padding: '8px', border: '1px solid #e5e7eb', fontSize: '12px', fontWeight: 600 }}>{sourceCase.title}</td>
                    {caseCodes.map(code => (
                      <td key={code} style={{ padding: '8px', border: '1px solid #e5e7eb', textAlign: 'center', fontSize: '12px' }}>
                        {sourceCase.counts[code] || 0}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
