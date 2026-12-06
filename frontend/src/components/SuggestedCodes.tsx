import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme';
import { Button } from './ui/Button';
import { AIProvenance } from './AIProvenance';
import { Badge } from './ui/Badge';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

interface SuggestedCode {
  id: string;
  code: string;
  frequency: number;
  status: 'pending' | 'accepted' | 'rejected';
}

interface SuggestedCodesProps {
  projectId: string;
}

export const SuggestedCodes: React.FC<SuggestedCodesProps> = ({ projectId }) => {
  const { colors } = useTheme();
  const toast = useToast();
  const [codes, setCodes] = useState<SuggestedCode[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [updatingCodeId, setUpdatingCodeId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [failedAction, setFailedAction] = useState<'load' | 'generate' | 'update' | null>(null);

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (axios.isAxiosError<{ error?: string }>(error)) {
      return error.response?.data?.error ||
        (error.response ? fallback : 'Connexion impossible. Vérifiez votre réseau puis réessayez.');
    }
    return error instanceof Error ? error.message : fallback;
  };

  const fetchCodes = async () => {
    setLoading(true);
    setErrorMessage('');
    setFailedAction(null);
    try {
      const response = await api.get(`/codes/${projectId}`);
      if (!response.data.success) throw new Error(response.data.error || 'Réponse invalide du serveur.');
      setCodes(response.data.codes || []);
      return true;
    } catch (error) {
      const message = getErrorMessage(error, 'Impossible de charger les suggestions de codes.');
      setErrorMessage(message);
      setFailedAction('load');
      toast.addToast({ type: 'error', title: 'Chargement des suggestions impossible', message });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const generateSuggestions = async () => {
    setGenerating(true);
    setErrorMessage('');
    setFailedAction(null);
    try {
      const response = await api.post(`/codes/suggest/${projectId}`);
      if (!response.data.success) throw new Error(response.data.error || 'La génération a échoué.');
      const refreshed = await fetchCodes();
      if (refreshed) {
        toast.addToast({
          type: 'success',
          title: 'Suggestions actualisées',
          message: `${response.data.count ?? response.data.suggestions?.length ?? 0} piste(s) lexicale(s) générée(s).`,
        });
      }
    } catch (error) {
      const message = getErrorMessage(error, 'Impossible de générer les suggestions.');
      setErrorMessage(message);
      setFailedAction('generate');
      toast.addToast({ type: 'error', title: 'Génération impossible', message });
    } finally {
      setGenerating(false);
    }
  };

  const updateStatus = async (codeId: string, status: 'accepted' | 'rejected') => {
    setUpdatingCodeId(codeId);
    setErrorMessage('');
    setFailedAction(null);
    try {
      const response = await api.patch(`/codes/${codeId}`, { status });
      if (!response.data.success) throw new Error(response.data.error || 'La décision n’a pas été enregistrée.');
      setCodes(current => current.map(code => code.id === codeId ? { ...code, status } : code));
      toast.addToast({
        type: 'success',
        title: status === 'accepted' ? 'Suggestion acceptée' : 'Suggestion rejetée',
        message: 'Votre décision a été enregistrée.',
      });
    } catch (error) {
      const message = getErrorMessage(error, 'Impossible d’enregistrer votre décision.');
      setErrorMessage(message);
      setFailedAction('update');
      toast.addToast({ type: 'error', title: 'Décision non enregistrée', message });
    } finally {
      setUpdatingCodeId(null);
    }
  };

  useEffect(() => {
    fetchCodes();
  }, [projectId]);

  const pendingCodes = codes.filter(c => c.status === 'pending');
  const acceptedCodes = codes.filter(c => c.status === 'accepted');
  const rejectedCodes = codes.filter(c => c.status === 'rejected');

  return (
    <div style={{ marginTop: theme.spacing.md }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
        <h3 id="suggested-codes-title" style={{ margin: 0, fontSize: theme.typography.fontSize.lg, color: colors.dark }}>
          🏷️ Pistes de codes automatiques
        </h3>
        <Button variant="primary" size="sm" onClick={generateSuggestions} disabled={generating} aria-busy={generating}>
          {generating ? '⏳ Génération...' : '🔄 Générer des suggestions'}
        </Button>
      </div>

<div
  role="note"
  style={{
    marginBottom: theme.spacing.md,
    padding: theme.spacing.sm,
    borderLeft: `4px solid ${colors.info}`,
    backgroundColor: colors.gray[100],
    borderRadius: theme.borderRadius.sm,
    color: colors.gray[700],
    fontSize: '13px',
  }}
>
  <AIProvenance
    provider="heuristic"
    mode="local"
    status="suggested"
    compact
  />
  <p style={{ margin: '8px 0 0 0' }}>
    Calculées côté serveur par fréquence de mots dans les mémos, transcriptions et fichiers du projet.
    Ce ne sont pas des résultats générés par un modèle d'IA ni des codes validés scientifiquement ;
    les occurrences sont agrégées au niveau du projet et ne pointent pas vers une source individuelle.
    Vérifiez le corpus avant de retenir une piste.
  </p>
</div>

      {errorMessage && (
        <div
          role="alert"
          style={{
            marginBottom: theme.spacing.md,
            padding: theme.spacing.sm,
            border: `1px solid ${colors.danger}`,
            borderRadius: theme.borderRadius.sm,
            color: colors.danger,
            backgroundColor: colors.white,
          }}
        >
          <span>{errorMessage}</span>
          {failedAction === 'load' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => void fetchCodes()}
              style={{ marginLeft: theme.spacing.sm }}
            >
              Réessayer le chargement
            </Button>
          )}
          {failedAction === 'generate' && <p style={{ margin: '6px 0 0' }}>Vous pouvez relancer la génération.</p>}
          {failedAction === 'update' && <p style={{ margin: '6px 0 0' }}>Réessayez avec l’action sur la piste concernée.</p>}
        </div>
      )}

      {loading ? (
        <p role="status" aria-live="polite">Chargement des pistes de codes...</p>
      ) : (
        <>
          {pendingCodes.length === 0 && acceptedCodes.length === 0 && rejectedCodes.length === 0 && !errorMessage ? (
            <p style={{ color: colors.gray[500] }}>
              Aucune piste disponible. Ajoutez du contenu textuel au projet, puis générez des suggestions.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
              {/* Codes en attente */}
              {pendingCodes.length > 0 && (
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: theme.typography.fontSize.sm, color: colors.gray[600], marginBottom: theme.spacing.xs }}>
                    📌 En attente ({pendingCodes.length})
                  </div>
                  {pendingCodes.map(c => (
                    <div key={c.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: theme.spacing.sm,
                      padding: theme.spacing.sm,
                      border: `1px solid ${colors.gray[200]}`,
                      borderRadius: theme.borderRadius.md,
                      marginBottom: theme.spacing.xs,
                      backgroundColor: colors.white,
                    }}>
                      <span style={{ flex: '1 1 12rem', minWidth: 0, overflowWrap: 'anywhere' }}>
                        <strong>{c.code}</strong>
                        <span style={{ marginLeft: theme.spacing.sm, fontSize: '12px', color: colors.gray[500], whiteSpace: 'nowrap' }}>
                          ({c.frequency} occurrences)
                        </span>
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: theme.spacing.sm }}>
                        <Button size="sm" variant="success" disabled={updatingCodeId !== null} onClick={() => updateStatus(c.id, 'accepted')}>
                          ✅ Accepter
                        </Button>
                        <Button size="sm" variant="danger" disabled={updatingCodeId !== null} onClick={() => updateStatus(c.id, 'rejected')}>
                          ❌ Rejeter
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Codes acceptés */}
              {acceptedCodes.length > 0 && (
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: theme.typography.fontSize.sm, color: colors.success, marginBottom: theme.spacing.xs }}>
                    ✅ Acceptés ({acceptedCodes.length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: theme.spacing.sm }}>
                    {acceptedCodes.map(c => (
                      <Badge key={c.id} variant="success">{c.code}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Codes rejetés (optionnel) */}
              {rejectedCodes.length > 0 && (
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: theme.typography.fontSize.sm, color: colors.danger, marginBottom: theme.spacing.xs }}>
                    ❌ Rejetés ({rejectedCodes.length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: theme.spacing.sm }}>
                    {rejectedCodes.map(c => (
                      <Badge key={c.id} variant="danger">{c.code}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
