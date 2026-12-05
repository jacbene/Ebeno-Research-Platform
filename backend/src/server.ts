// backend/src/server.ts
// ✅ IMPORT SENTRY EN PREMIER (avant tout le reste)
import './instrument';
import * as Sentry from '@sentry/node';

// ✅ Validation des secrets AVANT tout
import { validateAllSecrets } from './config/secrets';
validateAllSecrets();

//Validation des abonnements
import { handlePaddleWebhook } from './controllers/paddleController';
import { handleLemonSqueezyWebhook } from './controllers/paymentWebhookController';
import { handleDodoWebhook } from './controllers/dodoController';

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import requestIp from 'request-ip';
import { sanitizeBody } from './middleware/sanitize';
import { auditLogger } from './middleware/auditLogger';
import { startCleanupCron } from './services/cleanupService';
import { verifyEmailConnection } from './services/emailService';
import { startAuditPurgeCron } from './services/auditPurgeService';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec, swaggerUiOptions } from './swagger/swagger.config';

// ✅ Chantier D — CSP stricte
import { cspOptions, cspOptionsDev } from './config/csp';

// Routes
import uploadRoutes from './routes/uploadRoutes';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import memoRoutes from './routes/memoRoutes';
import projectRoutes from './routes/projectRoutes';
import collaborationRoutes from './routes/collaborationRoutes';
import transcriptionRoutes from './routes/transcriptionRoutes';
import analysisRoutes from './routes/analysisRoutes';
import textRoutes from './routes/textRoutes';
import commentRoutes from './routes/commentRoutes';
import versionRoutes from './routes/versionRoutes';
import projectMembersRoutes from './routes/projectMembersRoutes';
import fileRoutes from './routes/fileRoutes';
import summaryRoutes from './routes/summaryRoutes';
import entityRoutes from './routes/entityRoutes';
import codeRoutes from './routes/codeRoutes';
import activityRoutes from './routes/activityRoutes';
import healthRoutes from './routes/healthRoutes';
import searchRoutes from './routes/searchRoutes';
import statsRoutes from './routes/statsRoutes';
import languageRoutes from './routes/languageRoutes';
import adminRoutes from './routes/adminRoutes';
import twoFactorRoutes from './routes/twoFactorRoutes';
import translationRoutes from './routes/translationRoutes';
import pushRoutes from './routes/pushRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import webhookRoutes from './routes/webhookRoutes';
import chatRoutes from './routes/chatRoutes';
import organizationRoutes from './routes/organizationRoutes';
import paymentRoutes from './routes/paymentRoutes';
import bibliographyRoutes from './routes/bibliographyRoutes';
import surveyRoutes from './routes/surveyRoutes';
import fieldDataRoutes from './routes/fieldDataRoutes';
import peerReviewRoutes from './routes/peerReviewRoutes';
import writingAssistantRoutes from './routes/writingAssistantRoutes';
import oauthRoutes from './routes/oauthRoutes';
import integrationRoutes from './routes/integrationRoutes';
import codingRoutes from './routes/codingRoutes';

// Socket + DB + Services
import { CollaborationSocketHandler } from './sockets/collaborationSocket';
import { setupChatSocket } from './sockets/chatSocket';
import { setIO } from './socketManager';
import { db } from './db/knex';

// ✅ Middleware de rate limiting
import {
  globalLimiter,
  authLimiter,
  uploadLimiter,
  aiLimiter,
} from './middleware/rateLimiter';

// ✅ Middleware de logs + logger
import { requestLogger } from './middleware/requestLogger';
import { logger, logError } from './utils/logger';
import { invalidateStatsOnWrite } from './middleware/invalidateStatsCache';

// Chargement des variables d'environnement
dotenv.config();

// ============================================================
// ✅ ENVIRONNEMENT
// ============================================================
const isProd = process.env.NODE_ENV === 'production';

// ============================================================
// ✅ CORS STRICT (whitelist)
// ============================================================
// backend/src/server.ts

const ALLOWED_ORIGINS = [
  'https://ebenoresearch.com',       // ✅ NOUVEAU DOMAINE
  'https://www.ebenoresearch.com',   // ✅ NOUVEAU DOMAINE (avec www)
  'https://ebeno-frontend.onrender.com',
  'http://localhost:3000',
  'http://localhost:5173',
];

const isOriginAllowed = (origin: string | undefined): boolean => {
  if (!origin) return true; // curl, Postman, apps mobiles
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  // Preview deploys Render : ebeno-frontend-xyz123.onrender.com
  if (/^https:\/\/ebeno-frontend-[a-z0-9]+\.onrender\.com$/.test(origin)) return true;
  return false;
};

// ============================================================
// GESTION DES ERREURS NON CAPTURÉES
// ============================================================

process.on('uncaughtException', async (err) => {
  logError('❌ Uncaught Exception', err);
  Sentry.captureException(err);
  await Sentry.close(2000);
  process.exit(1);
});

process.on('unhandledRejection', async (reason, promise) => {
  logError('❌ Unhandled Rejection', reason, { promise: String(promise) });
  if (reason instanceof Error) {
    Sentry.captureException(reason);
  } else {
    Sentry.captureMessage(`Unhandled Rejection: ${String(reason)}`, 'error');
  }
  await Sentry.close(2000);
  process.exit(1);
});

// ============================================================
// INITIALISATION EXPRESS
// ============================================================

const app = express();
const port = Number(process.env.PORT) || 5001;

// ============================================================
// ✅ HELMET / CSP — TOUT PREMIER MIDDLEWARE
// ============================================================
// Doit être placé avant CORS, rate-limiting, routes, body-parsers.
// En dev : CSP désactivée (cspOptionsDev), les autres protections restent actives.
app.use(helmet(isProd ? cspOptions : cspOptionsDev));

// ✅ Trust proxy : uniquement les plages connues (Cloudflare + Render)
app.set('trust proxy', (ip: string) => {
  if (ip === '127.0.0.1' || ip === '::1') return true;
  if (ip.startsWith('172.') || ip.startsWith('10.') || ip.startsWith('192.168.')) return true;
  // Cloudflare
  if (
    ip.startsWith('173.245.') || ip.startsWith('103.21.') || ip.startsWith('103.22.') ||
    ip.startsWith('103.31.') || ip.startsWith('141.101.') || ip.startsWith('108.162.') ||
    ip.startsWith('190.93.') || ip.startsWith('188.114.') || ip.startsWith('197.234.') ||
    ip.startsWith('198.41.') || ip.startsWith('162.158.') || ip.startsWith('104.16.') ||
    ip.startsWith('104.17.') || ip.startsWith('104.18.') || ip.startsWith('104.19.') ||
    ip.startsWith('104.20.') || ip.startsWith('104.21.') || ip.startsWith('104.22.') ||
    ip.startsWith('104.23.') || ip.startsWith('104.24.') || ip.startsWith('104.25.') ||
    ip.startsWith('104.26.') || ip.startsWith('104.27.')
  ) return true;
  return false;
});

const httpServer = createServer(app);

// ============================================================
// SOCKET.IO
// ============================================================

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) return callback(null, true);
      callback(new Error(`Socket CORS bloqué: ${origin}`));
    },
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

new CollaborationSocketHandler(io);
setIO(io);
setupChatSocket(io);

// ============================================================
// MIDDLEWARES
// ============================================================

// ✅ CORS STRICT (APRÈS Helmet)
app.use(cors({
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) return callback(null, true);
    logger.warn(`🚫 [CORS] Origin bloquée: ${origin}`);
    callback(new Error(`CORS bloqué pour origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Token'],
  exposedHeaders: ['Content-Disposition'],
  maxAge: 86400,
}));

// ⚠️ Route Webhook Paddle DOIT être déclarée AVANT express.json() pour conserver le corps brut (raw)
// ⚠️ Capture brute de tout Content-Type pour Paddle
app.post('/api/webhooks/paddle', express.raw({ type: '*/*', limit: '10mb' }), handlePaddleWebhook);
// ✅ NOUVEAU : Route Webhook Lemon Squeezy DOIT aussi être AVANT express.json()
app.post('/api/webhooks/payments/lemonsqueezy', express.raw({ type: 'application/json' }), handleLemonSqueezyWebhook);
app.post(
  '/api/webhooks/dodo', 
  express.raw({ type: 'application/json' }), 
  handleDodoWebhook
);

app.use(express.json({
  verify: (req: any, res, buf) => { req.rawBody = buf.toString(); }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use(requestLogger);
app.use(requestIp.mw());
app.use('/api', auditLogger);

app.use('/api', (req, res, next) => {
  const excluded = ['/collaboration', '/summaries', '/deepseek'];
  if (excluded.some((p) => req.path.startsWith(p))) return next();
  return sanitizeBody(req, res, next);
});

app.use('/api', invalidateStatsOnWrite);

// ============================================================
// RATE LIMITING
// ============================================================

const exemptedPaths = ['/codes/segments', '/codes/memos', '/codes/project', '/codes/cooccurrence', '/codes/thematic'];

app.use('/api', globalLimiter);

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/resend-verification', authLimiter);
app.use('/api/upload', uploadLimiter);

app.use('/api/summaries', aiLimiter);
app.use('/api/analysis', aiLimiter);
app.use('/api/entities', aiLimiter);
app.use('/api/codes', aiLimiter);
app.use('/api/translations', aiLimiter);
app.use('/api/analytics', aiLimiter);

// app.use('/api/webhooks', aiLimiter);

app.use('/api/chat', aiLimiter);
app.use('/api/organizations', organizationRoutes);

// ============================================================
// ROUTES
// ============================================================

app.use('/api/health', healthRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/memos', memoRoutes);
app.use('/api/projects', projectRoutes);
//app.use('/api/deepseek', deepseekRoutes);
app.use('/api/collaboration', collaborationRoutes);
app.use('/api/transcriptions', transcriptionRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/texts', textRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/projects', projectMembersRoutes);
app.use('/api/versions', versionRoutes);
app.use('/api/projects/:projectId/files', fileRoutes);
app.use('/api/summaries', summaryRoutes);
app.use('/api/entities', entityRoutes);
app.use('/api/codes', codeRoutes);
app.use('/api/codes', codingRoutes);
app.use('/api/bibliography', bibliographyRoutes);
app.use('/api/surveys', surveyRoutes);
app.use('/api/field-data', fieldDataRoutes);
app.use('/api/peer-reviews', peerReviewRoutes);
app.use('/api/writing', writingAssistantRoutes);
app.use('/api/oauth', oauthRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/language', languageRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/2fa', twoFactorRoutes);
app.use('/api/translations', translationRoutes);
app.use('/api/push', pushRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/payments', paymentRoutes);

// ============================================================
// ROUTES UTILITAIRES
// ============================================================

const publicSwaggerSpec = {
  ...swaggerSpec,
  servers: [
    { url: '/api', description: 'API courante' },
  ],
  security: [{ BearerAuth: [] }],
};

app.get('/api/openapi.json', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(publicSwaggerSpec);
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(publicSwaggerSpec, swaggerUiOptions));

app.get('/', (req, res) => {
  res.json({
    name: 'Ebeno Research Platform API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      memos: '/api/memos',
      projects: '/api/projects',
      deepseek: '/api/deepseek',
      collaboration: '/api/collaboration',
      activity: '/api/activity',
      health: '/api/health',
      breakers: '/api/health/breakers',
      analytics: '/api/analytics',
      webhooks: '/api/webhooks',
    },
  });
});

// ============================================================
// GESTION 404
// ============================================================

app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route non trouvée', path: req.originalUrl });
});

// ============================================================
// GESTION D'ERREURS
// ============================================================

Sentry.setupExpressErrorHandler(app);

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  // ✅ CORS : erreur spécifique → réponse 403 propre
  if (err.message && err.message.startsWith('CORS bloqué')) {
    return res.status(403).json({ error: 'Origine non autorisée' });
  }

  logError('❌ Erreur serveur', err, {
    method: req.method,
    url: req.originalUrl,
    userId: (req as any).user?.id,
  });

  const message = isProd ? 'Erreur interne du serveur' : err.message;

  res.status(err.status || 500).json({ error: message });
});

// ✅ WEBHOOK RETRY WORKER
const startWebhookRetryWorker = () => {
  setInterval(async () => {
    try {
      const now = new Date();
      const pendingRetries = await db('webhook_deliveries')
        .where('next_retry_at', '<=', now)
        .where('is_dead', false)
        .where('success', false)
        .limit(10); // Traiter par lots de 10

      for (const delivery of pendingRetries) {
        const hook = await db('webhooks').where({ id: delivery.webhookId }).first();
        if (!hook || !hook.active) continue;
        
        // On rappelle la fonction d'envoi du webhookService
        const { attemptDelivery } = require('./services/webhookService');
        await attemptDelivery(delivery.id, hook, delivery.event, delivery.payload, delivery.attempt + 1);
      }
    } catch (err) {
      logger.error('❌ [webhook-worker] Erreur:', err);
    }
  }, 60000); // Toutes les minutes
  logger.info('✅ [webhook-worker] Retry worker activé (toutes les 60s)');
};

// ============================================================
// DÉMARRAGE DU SERVEUR
// ============================================================
const startServer = async () => {
  try {
    logger.info('⏳ Connexion à la base de données...');
    await db.raw('SELECT 1');
    logger.info('✅ Base de données connectée');

// ✅ Synchronisation automatique des extensions de migration
try {
  if (isProd) {
    // Sur Render : on force les .js
    const res = await db.raw(`UPDATE knex_migrations SET name = REPLACE(name, '.ts', '.js') WHERE name LIKE '%.ts'`);
    if (res.rowCount > 0) logger.info(`🔄 ${res.rowCount} migrations converties en .js`);
  } else {
    // Sur Termux (dev) : on force les .ts
    const res = await db.raw(`UPDATE knex_migrations SET name = REPLACE(name, '.js', '.ts') WHERE name LIKE '%.js'`);
    if (res.rowCount > 0) logger.info(`🔄 ${res.rowCount} migrations converties en .ts`);
  }
} catch (err: any) {
  logger.warn(`⚠️ Sync migrations échouée: ${err.message}`);
}

logger.info('⏳ Exécution des migrations...');
await db.migrate.latest();
logger.info('✅ Migrations appliquées avec succès');
    
    logger.info(`⏳ Démarrage du serveur sur le port ${port}...`);
    httpServer.listen(port, '0.0.0.0', () => {
      logger.info(`🚀 Serveur démarré sur le port ${port}`);
      logger.info(`📁 Environnement: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🛡️  CSP: ${isProd ? 'STRICTE (Helmet)' : 'désactivée (dev)'}`);
    });
// ⚠️ Supprimé : on ne force plus le renommage .ts → .js
// Raison : cela cassait les migrations locales en dev (Termux)
// Les migrations sont compilées automatiquement en .js par tsc au build
    httpServer.on('listening', () => {
      const addr = httpServer.address();
      if (addr && typeof addr !== 'string') {
        logger.info(`✅ Serveur en écoute sur le port ${addr.port}`);
      }
    });

    httpServer.on('error', (err) => {
      logError('❌ Erreur du serveur HTTP', err);
    });

    startCleanupCron();
    startAuditPurgeCron();
    startWebhookRetryWorker();

    verifyEmailConnection()
      .then(() => logger.info('✅ [email] SMTP opérationnel'))
      .catch((err: Error) =>
        logger.warn(
          `⚠️ [email] SMTP indisponible — les emails ne partiront pas: ${err.message || '(timeout)'}`
        )
      );

  } catch (err) {
    logError('❌ Erreur lors du démarrage', err);
    Sentry.captureException(err);
    await Sentry.close(2000);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { io };
export default app;
