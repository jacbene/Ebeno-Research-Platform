import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Button } from './ui/Button';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

interface SummaryButtonProps {
  documentId: string;
  type: 'transcription' | 'memo' | 'file';
  onSummaryGenerated: (summary: string) => void;
  existingSummary?: string | null;
}

export const SummaryButton: React.FC<SummaryButtonProps> = ({
  documentId,
  type,
  onSummaryGenerated,
  existingSummary,
}) => {
  const { colors } = useTheme();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(existingSummary || null);
  const [expanded, setExpanded] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);
  const [mode, setMode] = useState<string | null>(null);
  const [status, setStatus] = useState<'suggested' | 'validated' | 'rejected'>('suggested');

  useEffect(() => {
    let active = true;
    api.get(`/summaries/${type}/${documentId}`)
      .then((response) => {
        if (!active) return;
        if (response.data.summary) setSummary(response.data.summary);
        setProvider(response.data.provider || null);
        setMode(response.data.mode || null);
        setStatus(response.data.status || 'suggested');
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [documentId, type]);

  const generateSummary = async () => {
    setLoading(true);
    try {
      const response = await api.post(`/summaries/${type}/${documentId}`);
      if (response.data.success) {
        setSummary(response.data.summary);
        setProvider(response.data.provider || null);
        setMode(response.data.mode || null);
        setStatus(response.data.status || 'suggested');
        onSummaryGenerated(response.data.summary);
        setExpanded(true);
      } else {
       toast.addToast({ type: 'error', title: response.data.error || 'Erreur lors de la génération du résumé' });
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.addToast({ type: 'error', title: 'Erreur de connexion au serveur' });
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (nextStatus: 'suggested' | 'validated' | 'rejected') => {
    try {
      const response = await api.patch(`/summaries/${type}/${documentId}/status`, { status: nextStatus });
      if (response.data.success) {
        setStatus(nextStatus);
        toast.addToast({
          type: 'success',
          title: nextStatus === 'validated'
            ? 'Résultat marqué comme vérifié'
            : 'Résultat rejeté',
        });
      }
    } catch {
      toast.addToast({ type: 'error', title: 'Impossible de mettre à jour le statut du résumé' });
    }
  };

  if (!summary) {
    return (
      <Button variant="outline" size="sm" onClick={generateSummary} disabled={loading}>
        {loading ? '⏳ Génération...' : '📝 Résumer'}
      </Button>
    );
  }

  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Button variant="outline" size="sm" onClick={() => setExpanded(!expanded)}>
          {expanded ? '🙈 Masquer' : '👁️ Voir le résumé'}
        </Button>
        <Button variant="outline" size="sm" onClick={generateSummary} disabled={loading}>
          {loading ? '⏳...' : '🔄 Régénérer'}
        </Button>
      </div>
      {expanded && (
        <div style={{
          marginTop: '8px',
          padding: '12px',
          backgroundColor: colors.gray[100],
          borderRadius: '8px',
          border: `1px solid ${colors.gray[200]}`,
          fontSize: '14px',
          lineHeight: '1.6',
          color: colors.dark,
        }}>
          <strong>📋 Résumé :</strong>
          <div style={{ marginTop: '6px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            <span style={{ fontWeight: 600 }}>
              {status === 'validated' ? '✓ Vérifié par l’utilisateur' : status === 'rejected' ? '✕ Rejeté' : '⚠ Suggestion automatique'}
            </span>
            {(provider || mode) && (
              <span>
                {provider ? `Fournisseur : ${provider}` : ''}
                {provider && mode ? ' · ' : ''}
                {mode ? `Traitement : ${mode}` : ''}
              </span>
            )}
          </div>
          {status === 'suggested' && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <Button variant="outline" size="sm" onClick={() => void updateStatus('validated')}>
                Marquer vérifié
              </Button>
              <Button variant="outline" size="sm" onClick={() => void updateStatus('rejected')}>
                Rejeter
              </Button>
            </div>
          )}
          <p style={{ margin: '4px 0 0 0' }}>{summary}</p>
          <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: colors.gray[600] }}>
            Cette suggestion doit être vérifiée dans le document source. Elle ne constitue pas une conclusion scientifique validée automatiquement.
          </p>
        </div>
      )}
    </div>
  );
};
