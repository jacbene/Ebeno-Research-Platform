// frontend/src/pages/FieldDataPage.tsx
import { ConfirmModal } from '../components/ui/ConfirmModal';
// URL: /projects/:projectId/field-data
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  CircularProgress,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  LocationOn,
  PhotoCamera,
  Mic,
  Description,
  Map,
  List,
  FilterList,
  CloudDone,
  CloudOff,
  Sync
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { api } from '@/services/api';

interface PendingFieldNote {
  id: string;
  title: string;
  content: string;
  type: string;
  location: { lat: number; lng: number } | null;
  createdAt: string;
  syncVersion: number;
  deviceId: string;
  projectId?: string;
}

const isPendingFieldNote = (value: unknown): value is PendingFieldNote => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const note = value as Record<string, unknown>;
  const location = note.location;
  const validLocation =
    location === undefined ||
    location === null ||
    (typeof location === 'object' &&
      !Array.isArray(location) &&
      location !== null &&
      typeof (location as Record<string, unknown>).lat === 'number' &&
      typeof (location as Record<string, unknown>).lng === 'number');

  return typeof note.id === 'string' &&
    typeof note.title === 'string' &&
    typeof note.content === 'string' &&
    typeof note.type === 'string' &&
    typeof note.createdAt === 'string' &&
    typeof note.syncVersion === 'number' &&
    typeof note.deviceId === 'string' &&
    validLocation;
};

// Fix pour les icônes Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href
});

export const FieldDataPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [fieldNotes, setFieldNotes] = useState<any[]>([]);
  const [pendingNotes, setPendingNotes] = useState<PendingFieldNote[]>([]);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    type: '',
    startDate: '',
    endDate: '',
    tags: []
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });
  const syncInProgress = useRef(false);

  const pendingNotesKey = `ebeno-field-sync-${projectId}`;
  const lastSyncKey = `ebeno-field-last-sync-${projectId}`;

  const getDeviceId = () => {
    const storedId = localStorage.getItem('ebeno-device-id');
    if (storedId) return storedId;
    const deviceId = crypto.randomUUID();
    localStorage.setItem('ebeno-device-id', deviceId);
    return deviceId;
  };

  const readPendingNotes = (): PendingFieldNote[] => {
    const raw = localStorage.getItem(pendingNotesKey);
    if (!raw) return [];
    const notes: unknown = JSON.parse(raw);
    if (!Array.isArray(notes) || !notes.every(isPendingFieldNote)) {
      throw new Error('La file locale contient des notes invalides. Elle a été conservée pour éviter toute perte.');
    }
    return notes;
  };

  const savePendingNotes = (notes: PendingFieldNote[]) => {
    localStorage.setItem(pendingNotesKey, JSON.stringify(notes));
    setPendingNotes(notes);
  };

  const syncPendingNotes = async () => {
    if (!projectId) return;
    if (syncInProgress.current) return;
    let pending: PendingFieldNote[];
    try {
      pending = readPendingNotes();
      setPendingNotes(pending);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : 'Impossible de lire la file locale.');
      return;
    }
    if (pending.length === 0) {
      setSyncError('');
      return;
    }
    if (!navigator.onLine) return;

    syncInProgress.current = true;
    setSyncing(true);
    setSyncError('');
    try {
      const response = await api.post(`/field-data/sync/${projectId}`, { notes: pending });
      if (!response.data.success) throw new Error(response.data.error || 'La synchronisation a échoué.');
      if (response.data.imported !== pending.length) {
        throw new Error(`${response.data.imported} note(s) sur ${pending.length} ont été prises en compte. Les notes locales sont conservées.`);
      }
      const syncedAt = new Date().toISOString();
      localStorage.setItem(lastSyncKey, syncedAt);
      localStorage.removeItem(pendingNotesKey);
      setLastSync(syncedAt);
      setPendingNotes([]);
      setFieldNotes(current => current.map(note =>
        pending.some(pendingNote => pendingNote.id === note.id)
          ? { ...note, isPendingSync: false }
          : note
      ));
      setSyncError('');
      setSnackbar({ open: true, message: `${response.data.imported} note(s) synchronisée(s)`, severity: 'success' });
      await loadFieldNotes();
    } catch (error) {
      const message = axios.isAxiosError(error) && !error.response
        ? 'Réseau indisponible : les notes restent enregistrées sur cet appareil.'
        : error instanceof Error
          ? error.message
          : 'La synchronisation a échoué. Les notes locales sont conservées.';
      setSyncError(message);
    } finally {
      syncInProgress.current = false;
      setSyncing(false);
    }
  };

  const loadFieldNotes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await api.get(`/field-data/project/${projectId}?${params}`);
      const notes = response.data.data.fieldNotes || [];
      let pending: PendingFieldNote[];
      try {
        pending = readPendingNotes();
      } catch (error) {
        setFieldNotes(notes);
        setSyncError(error instanceof Error ? error.message : 'Impossible de lire la file locale.');
        return;
      }
      setPendingNotes(pending);
      const pendingIds = new Set(pending.map(note => note.id));
      setFieldNotes([
        ...pending.map(note => ({ ...note, isPendingSync: true })),
        ...notes.filter((note: any) => !pendingIds.has(note.id)),
      ]);
    } catch (error) {
      console.error('Erreur:', error);
      setSnackbar({
        open: true,
        message: 'Erreur lors du chargement',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFieldNote = async (data: any) => {
    let note: PendingFieldNote;
    try {
      const rawLocation = data.location;
      const location = rawLocation &&
        Number.isFinite(rawLocation.lat) &&
        Number.isFinite(rawLocation.lng)
        ? rawLocation
        : null;
      note = {
        ...data,
        projectId,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        syncVersion: 1,
        deviceId: getDeviceId(),
        location,
      };
    } catch (error) {
      setSnackbar({ open: true, message: 'Impossible de préparer la note sur cet appareil.', severity: 'error' });
      return;
    }

    const queueLocally = () => {
      try {
        const pending = readPendingNotes();
        if (!pending.some(item => item.id === note.id)) savePendingNotes([...pending, note]);
        setFieldNotes(current => [
          { ...note, isPendingSync: true },
          ...current.filter(item => item.id !== note.id),
        ]);
        setShowCreateDialog(false);
        setSnackbar({
          open: true,
          message: 'Note enregistrée sur cet appareil ; elle sera synchronisée au retour du réseau.',
          severity: 'success',
        });
      } catch (error) {
        setSyncError(error instanceof Error ? error.message : 'Impossible d’enregistrer la note hors ligne.');
        setSnackbar({ open: true, message: 'La note n’a pas pu être enregistrée localement.', severity: 'error' });
      }
    };

    if (!navigator.onLine) {
      queueLocally();
      return;
    }

    try {
      const response = await api.post('/field-data', note);
      if (!response.data.success) throw new Error(response.data.error || 'La création de la note a échoué.');
      setShowCreateDialog(false);
      setSnackbar({ open: true, message: 'Note créée avec succès', severity: 'success' });
      await loadFieldNotes();
    } catch (error) {
      if (!navigator.onLine || (axios.isAxiosError(error) && !error.response)) {
        queueLocally();
        return;
      }
      const message = axios.isAxiosError<{ error?: string }>(error)
        ? error.response?.data?.error || 'Le serveur n’a pas accepté la note. Vos champs restent disponibles.'
        : error instanceof Error
          ? error.message
          : 'La note n’a pas pu être créée. Vos champs restent disponibles.';
      setSnackbar({ open: true, message, severity: 'error' });
    }
  };

  useEffect(() => {
    if (!projectId) return;
    setLastSync(localStorage.getItem(lastSyncKey));
    try {
      setPendingNotes(readPendingNotes());
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : 'Impossible de lire la file locale.');
    }
    void loadFieldNotes();
    void syncPendingNotes();

    const handleOnline = () => {
      setIsOnline(true);
      void syncPendingNotes();
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [projectId]);

  const handleDeleteFieldNote = (id: string) => {
    setPendingDeleteId(id);
  };

  const confirmDeleteFieldNote = async () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    if (pendingNotes.some(note => note.id === id)) {
      try {
        savePendingNotes(readPendingNotes().filter(note => note.id !== id));
        setFieldNotes(current => current.filter(note => note.id !== id));
        setSnackbar({ open: true, message: 'Brouillon local supprimé', severity: 'success' });
      } catch (error) {
        setSyncError(error instanceof Error ? error.message : 'Impossible de supprimer le brouillon local.');
        setSnackbar({ open: true, message: 'Le brouillon local n’a pas pu être supprimé.', severity: 'error' });
      }
      return;
    }
    try {
      await api.delete(`/field-data/${id}`);
      setSnackbar({
        open: true,
        message: 'Note supprimée',
        severity: 'success'
      });
      loadFieldNotes();
    } catch (error) {
      console.error('Erreur:', error);
      setSnackbar({
        open: true,
        message: 'Erreur lors de la suppression',
        severity: 'error'
      });
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'OBSERVATION': return <Description />;
      case 'INTERVIEW': return <Mic />;
      case 'PHOTO': return <PhotoCamera />;
      default: return <Description />;
    }
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      OBSERVATION: '#3f51b5',
      INTERVIEW: '#f50057',
      REFLECTION: '#4caf50',
      PHOTO: '#ff9800',
      AUDIO: '#9c27b0',
      VIDEO: '#00bcd4',
      DOCUMENT: '#795548'
    };
    return colors[type] || '#757575';
  };

  if (!projectId) {
    return (
      <Container>
        <Alert severity="error">
          Projet non spécifié
        </Alert>
      </Container>
    );
  }

  const pendingCount = pendingNotes.length;

  return (
    <Container maxWidth="xl" sx={{ mt: { xs: 2, md: 4 }, mb: { xs: 2, md: 4 }, px: { xs: 1, sm: 2 } }}>
      {/* En-tête */}
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item xs={12} md={7}>
            <Typography variant="h4" component="h1" gutterBottom>
              Données de Terrain
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Gérez vos observations, entretiens et notes de terrain
            </Typography>
          </Grid>

          <Grid item xs={12} md="auto">
            <Box display="flex" flexWrap="wrap" gap={1} sx={{ justifyContent: { xs: 'stretch', md: 'flex-end' }, mt: { xs: 1, md: 0 } }}>
              <Button
                variant={showMap ? 'outlined' : 'contained'}
                startIcon={<List />}
                onClick={() => setShowMap(false)}
                sx={{ minHeight: 44, flex: { xs: '1 1 5rem', md: '0 0 auto' } }}
              >
                Liste
              </Button>

              <Button
                variant={showMap ? 'contained' : 'outlined'}
                startIcon={<Map />}
                onClick={() => setShowMap(true)}
                sx={{ minHeight: 44, flex: { xs: '1 1 5rem', md: '0 0 auto' } }}
              >
                Carte
              </Button>

              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setShowCreateDialog(true)}
                sx={{ minHeight: 44, flex: { xs: '1 1 100%', sm: '1 1 auto', md: '0 0 auto' } }}
              >
                Nouvelle note
              </Button>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 2 }}>
          <Chip
            icon={isOnline ? <CloudDone /> : <CloudOff />}
            label={isOnline ? 'En ligne' : 'Hors ligne'}
            color={isOnline ? 'success' : 'warning'}
            variant="outlined"
          />
          {pendingCount > 0 && (
            <Chip color="warning" label={`${pendingCount} note(s) en attente`} />
          )}
          {lastSync && (
            <Typography variant="caption" color="textSecondary">
              Dernière synchronisation : {new Date(lastSync).toLocaleString()}
            </Typography>
          )}
          {pendingCount > 0 && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<Sync />}
              disabled={!isOnline || syncing}
              onClick={() => void syncPendingNotes()}
              sx={{ minHeight: 44, ml: { sm: 'auto' }, flex: { xs: '1 1 100%', sm: '0 0 auto' } }}
            >
              {syncing ? 'Synchronisation…' : `Synchroniser (${pendingCount})`}
            </Button>
          )}
          {!isOnline && pendingCount > 0 && (
            <Alert severity="warning" sx={{ width: '100%' }}>
              Les notes en attente restent enregistrées sur cet appareil jusqu’au retour du réseau.
            </Alert>
          )}
          {syncError && (
            <Alert severity="error" role="alert" sx={{ width: '100%' }}>
              {syncError}
            </Alert>
          )}
        </Box>

        {/* Filtres */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  label="Type"
                >
                  <MenuItem value="">Tous les types</MenuItem>
                  <MenuItem value="OBSERVATION">Observation</MenuItem>
                  <MenuItem value="INTERVIEW">Entretien</MenuItem>
                  <MenuItem value="REFLECTION">Réflexion</MenuItem>
                  <MenuItem value="PHOTO">Photo</MenuItem>
                  <MenuItem value="AUDIO">Audio</MenuItem>
                  <MenuItem value="VIDEO">Vidéo</MenuItem>
                  <MenuItem value="DOCUMENT">Document</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                label="Date de début"
                type="date"
                size="small"
                fullWidth
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                label="Date de fin"
                type="date"
                size="small"
                fullWidth
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <Button
                variant="outlined"
                startIcon={<FilterList />}
                fullWidth
                onClick={loadFieldNotes}
              >
                Filtrer
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Contenu */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="400px">
          <CircularProgress />
        </Box>
      ) : showMap ? (
        // Vue carte
        <FieldDataMap fieldNotes={fieldNotes} />
      ) : (
        // Vue liste
        <Grid container spacing={3}>
          {fieldNotes.length === 0 ? (
            <Grid item xs={12}>
              <Paper sx={{ p: 5, textAlign: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  Aucune note de terrain
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Créez votre première note pour documenter vos observations
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setShowCreateDialog(true)}
                >
                  Créer une note
                </Button>
              </Paper>
            </Grid>
          ) : (
            fieldNotes.map((note) => (
              <Grid item xs={12} md={6} lg={4} key={note.id}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Box
                        sx={{
                          bgcolor: getTypeColor(note.type),
                          color: 'white',
                          borderRadius: '50%',
                          p: 1,
                          mr: 2
                        }}
                      >
                        {getTypeIcon(note.type)}
                      </Box>

                      <Box flexGrow={1}>
                        <Typography variant="h6">
                          {note.title}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography variant="body2" paragraph sx={{ mb: 2 }}>
                      {note.content.length > 150
                        ? `${note.content.substring(0, 150)}...`
                        : note.content}
                    </Typography>

                    <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                      <Chip
                        label={note.type}
                        size="small"
                        sx={{ bgcolor: getTypeColor(note.type), color: 'white' }}
                      />
                      {note.isPendingSync && (
                        <Chip label="En attente de synchronisation" size="small" color="warning" variant="outlined" />
                      )}

                      {note.location && (
                        <Chip
                          icon={<LocationOn />}
                          label="Localisé"
                          size="small"
                          variant="outlined"
                        />
                      )}

                      {note.media && note.media.length > 0 && (
                        <Chip
                          label={`${note.media.length} média(s)`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>

                    {note.tags && note.tags.length > 0 && (
                      <Box display="flex" flexWrap="wrap" gap={0.5}>
                        {note.tags.slice(0, 3).map((tag: any) => (
                          <Chip
                            key={tag.id}
                            label={tag.name}
                            size="small"
                            sx={{ bgcolor: tag.color || '#e0e0e0' }}
                          />
                        ))}
                        {note.tags.length > 3 && (
                          <Chip
                            label={`+${note.tags.length - 3}`}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    )}
                  </CardContent>

                  <CardActions sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                    <Button
                      size="small"
                      onClick={() => navigate(`/field-notes/${note.id}`)}
                    >
                      Voir
                    </Button>
                    <Button
                      size="small"
                      startIcon={<Edit />}
                      onClick={() => navigate(`/field-notes/${note.id}/edit`)}
                    >
                      Modifier
                    </Button>
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteFieldNote(note.id)}
                      sx={{ ml: 'auto' }}
                    >
                      <Delete />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      )}

      {/* Dialogs */}
      <CreateFieldNoteDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        projectId={projectId}
        onCreate={handleCreateFieldNote}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      >
        <Alert severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
      <ConfirmModal
        isOpen={!!pendingDeleteId}
        title="Supprimer la note"
        message="Êtes-vous sûr de vouloir supprimer cette note de terrain ?"
        isDanger
        onConfirm={confirmDeleteFieldNote}
        onCancel={() => setPendingDeleteId(null)}
      />
    </Container>
  );
};

// Composant carte
const FieldDataMap: React.FC<{ fieldNotes: any[] }> = ({ fieldNotes }) => {
  const notesWithLocation = fieldNotes.filter(
    note => note.location && note.location.lat && note.location.lng
  );

  if (notesWithLocation.length === 0) {
    return (
      <Paper sx={{ p: 5, textAlign: 'center', height: 500 }}>
        <Typography variant="h6" gutterBottom>
          Aucune donnée géographique
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Ajoutez des localisations à vos notes pour les voir sur la carte
        </Typography>
      </Paper>
    );
  }

  // Calculer le centre de la carte
  const center = notesWithLocation.reduce(
    (acc, note) => ({
      lat: acc.lat + note.location.lat,
      lng: acc.lng + note.location.lng
    }),
    { lat: 0, lng: 0 }
  );

  center.lat /= notesWithLocation.length;
  center.lng /= notesWithLocation.length;

  return (
    <Paper sx={{ height: 600, overflow: 'hidden' }}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {notesWithLocation.map((note) => (
          <Marker
            key={note.id}
            position={[note.location.lat, note.location.lng]}
          >
            <Popup>
              <Box sx={{ minWidth: 200 }}>
                <Typography variant="subtitle1" gutterBottom>
                  {note.title}
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  {note.type} • {new Date(note.createdAt).toLocaleDateString()}
                </Typography>
                <Typography variant="body2">
                  {note.content.length > 100
                    ? `${note.content.substring(0, 100)}...`
                    : note.content}
                </Typography>
                <Button
                  size="small"
                  fullWidth
                  sx={{ mt: 1 }}
                  onClick={() => window.location.href = `/field-notes/${note.id}`}
                >
                  Voir les détails
                </Button>
              </Box>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </Paper>
  );
};

// Composant pour créer une note
const CreateFieldNoteDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  projectId: string;
  onCreate: (data: any) => void;
}> = ({ open, onClose, projectId, onCreate }) => {
  const isMobile = useMediaQuery('(max-width:600px)');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'OBSERVATION',
    location: null as { lat: number; lng: number } | null
  });

  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Obtenir la position actuelle
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });

          if (!formData.location) {
            setFormData(prev => ({
              ...prev,
              location: {
                lat: position.coords.latitude,
                lng: position.coords.longitude
              }
            }));
          }
        },
        (error) => {
          console.error('Erreur de géolocalisation:', error);
        }
      );
    }
  }, []);

  const handleSubmit = () => {
    onCreate({
      ...formData,
      projectId
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth fullScreen={isMobile} scroll="paper">
      <DialogTitle>Nouvelle note de terrain</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                label="Titre *"
                fullWidth
                required
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Type *</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                  label="Type *"
                >
                  <MenuItem value="OBSERVATION">Observation</MenuItem>
                  <MenuItem value="INTERVIEW">Entretien</MenuItem>
                  <MenuItem value="REFLECTION">Réflexion</MenuItem>
                  <MenuItem value="PHOTO">Photo</MenuItem>
                  <MenuItem value="AUDIO">Enregistrement audio</MenuItem>
                  <MenuItem value="VIDEO">Vidéo</MenuItem>
                  <MenuItem value="DOCUMENT">Document</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Contenu *"
                fullWidth
                multiline
                rows={8}
                required
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Décrivez vos observations..."
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Localisation
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    label="Latitude"
                    type="number"
                    fullWidth
                    value={Number.isFinite(formData.location?.lat) ? formData.location?.lat : ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      location: {
                        ...prev.location!,
                        lat: parseFloat(e.target.value)
                      }
                    }))}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Longitude"
                    type="number"
                    fullWidth
                    value={Number.isFinite(formData.location?.lng) ? formData.location?.lng : ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      location: {
                        ...prev.location!,
                        lng: parseFloat(e.target.value)
                      }
                    }))}
                  />
                </Grid>
              </Grid>

              {currentLocation && (
                <Button
                  startIcon={<LocationOn />}
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      location: currentLocation
                    }));
                  }}
                  size="small"
                  sx={{ mt: 1 }}
                >
                  Utiliser ma position actuelle
                </Button>
              )}
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1, p: 2 }}>
        <Button onClick={onClose} sx={{ minHeight: 44, flex: { xs: '1 1 40%', sm: '0 0 auto' } }}>Annuler</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!formData.title.trim() || !formData.content.trim()}
          sx={{ minHeight: 44, flex: { xs: '1 1 40%', sm: '0 0 auto' } }}
        >
          Créer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FieldDataPage;
