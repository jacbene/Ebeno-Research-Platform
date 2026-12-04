import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  registerOAuthClient,
  authorizeOAuth,
  exchangeOAuthCode,
  refreshOAuthToken,
  oauthUserInfo,
} from '../controllers/oauthController';

const router = Router();

router.post('/clients', authenticate, registerOAuthClient);
router.get('/authorize', authenticate, authorizeOAuth);
router.post('/authorize', authenticate, authorizeOAuth);
router.post('/token', exchangeOAuthCode);
router.post('/refresh', refreshOAuthToken);
router.get('/userinfo', authenticate, oauthUserInfo);

export default router;
