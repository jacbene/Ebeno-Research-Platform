import { Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db/knex';
import { requireSecret } from '../config/secrets';

const JWT_SECRET = requireSecret('JWT_SECRET');

const parseJsonArray = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return String(value).split(/[,\s]+/).filter(Boolean);
  }
};

const hashValue = (value: string) =>
  crypto.createHash('sha256').update(value).digest('hex');

const getClientCredentials = (req: Request) => {
  const authorization = req.headers.authorization;
  if (authorization?.startsWith('Basic ')) {
    try {
      const decoded = Buffer.from(authorization.slice(6), 'base64').toString('utf8');
      const separator = decoded.indexOf(':');
      return {
        clientId: separator >= 0 ? decodeURIComponent(decoded.slice(0, separator)) : '',
        clientSecret: separator >= 0 ? decodeURIComponent(decoded.slice(separator + 1)) : '',
      };
    } catch {
      return { clientId: '', clientSecret: '' };
    }
  }
  return {
    clientId: String(req.body.client_id || ''),
    clientSecret: String(req.body.client_secret || ''),
  };
};

export const registerOAuthClient = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const name = String(req.body.name || '').trim();
    const redirectUris = Array.isArray(req.body.redirect_uris)
      ? req.body.redirect_uris.map((uri: unknown) => String(uri).trim()).filter(Boolean)
      : [];
    const allowedScopes = Array.isArray(req.body.scopes)
      ? req.body.scopes.map((scope: unknown) => String(scope).trim()).filter(Boolean)
      : ['read'];

    if (!name || redirectUris.length === 0) {
      return res.status(400).json({ error: 'Nom et URI de redirection requis' });
    }

    for (const uri of redirectUris) {
      try {
        const parsed = new URL(uri);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          return res.status(400).json({ error: 'URI de redirection invalide' });
        }
      } catch {
        return res.status(400).json({ error: 'URI de redirection invalide' });
      }
    }

    const clientId = `eb_${crypto.randomBytes(12).toString('hex')}`;
    const clientSecret = crypto.randomBytes(32).toString('hex');
    await db('oauth_clients').insert({
      id: crypto.randomUUID(),
      client_id: clientId,
      client_secret_hash: await bcrypt.hash(clientSecret, 10),
      name,
      owner_id: userId,
      redirect_uris: JSON.stringify(redirectUris),
      allowed_scopes: JSON.stringify([...new Set(['read', ...allowedScopes])]),
    });

    res.status(201).json({
      success: true,
      client: { client_id: clientId, client_secret: clientSecret, name, redirect_uris: redirectUris },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const authorizeOAuth = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const clientId = String(req.query.client_id || '');
    const redirectUri = String(req.query.redirect_uri || '');
    const responseType = String(req.query.response_type || '');
    const scopes = String(req.query.scope || 'read').split(/\s+/).filter(Boolean);

    if (responseType !== 'code') {
      return res.status(400).json({ error: 'response_type doit être code' });
    }
    const client = await db('oauth_clients').where({ client_id: clientId }).first();
    if (!client) return res.status(400).json({ error: 'Client OAuth invalide' });
    const redirectUris = parseJsonArray(client.redirect_uris);
    if (!redirectUris.includes(redirectUri)) {
      return res.status(400).json({ error: 'URI de redirection non autorisée' });
    }
    const allowedScopes = parseJsonArray(client.allowed_scopes);
    if (scopes.some(scope => !allowedScopes.includes(scope))) {
      return res.status(400).json({ error: 'Scope OAuth non autorisé' });
    }

    if (req.method === 'GET') {
      return res.json({
        success: true,
        consent_required: true,
        client: { id: client.client_id, name: client.name },
        redirect_uri: redirectUri,
        scopes,
        state: req.query.state ? String(req.query.state) : null,
      });
    }
    if (!req.body.approve) {
      const deniedUrl = new URL(redirectUri);
      deniedUrl.searchParams.set('error', 'access_denied');
      if (req.query.state) deniedUrl.searchParams.set('state', String(req.query.state));
      return res.json({ success: false, redirect_url: deniedUrl.toString() });
    }

    const code = crypto.randomBytes(32).toString('hex');
    await db('oauth_authorization_codes').insert({
      id: crypto.randomUUID(),
      code_hash: hashValue(code),
      client_id: clientId,
      user_id: userId,
      redirect_uri: redirectUri,
      scopes: JSON.stringify(scopes),
      expires_at: new Date(Date.now() + 10 * 60 * 1000),
    });

    const url = new URL(redirectUri);
    url.searchParams.set('code', code);
    if (req.query.state) url.searchParams.set('state', String(req.query.state));
    res.json({ success: true, redirect_url: url.toString() });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const exchangeOAuthCode = async (req: Request, res: Response) => {
  try {
    if (req.body.grant_type !== 'authorization_code') {
      return res.status(400).json({ error: 'grant_type non pris en charge' });
    }
    const { clientId, clientSecret } = getClientCredentials(req);
    const redirectUri = String(req.body.redirect_uri || '');
    const code = String(req.body.code || '');
    if (!clientId || !clientSecret || !code) {
      return res.status(400).json({ error: 'Informations OAuth requises' });
    }

    const client = await db('oauth_clients').where({ client_id: clientId }).first();
    if (!client || !(await bcrypt.compare(clientSecret, client.client_secret_hash))) {
      return res.status(401).json({ error: 'Identifiants OAuth invalides' });
    }
    const authCode = await db('oauth_authorization_codes')
      .where({ code_hash: hashValue(code), client_id: clientId, redirect_uri: redirectUri })
      .first();
    if (!authCode) return res.status(400).json({ error: 'Code OAuth invalide' });
    if (new Date(authCode.expires_at).getTime() < Date.now()) {
      await db('oauth_authorization_codes').where({ id: authCode.id }).delete();
      return res.status(400).json({ error: 'Code OAuth expiré' });
    }

    const scopes = parseJsonArray(authCode.scopes);
    await db('oauth_authorization_codes').where({ id: authCode.id }).delete();
    const accessToken = jwt.sign(
      { id: authCode.user_id, oauth_client_id: clientId, scope: scopes.join(' ') },
      JWT_SECRET,
      { expiresIn: '1h' },
    );
    const refreshToken = crypto.randomBytes(48).toString('hex');
    await db('oauth_refresh_tokens').insert({
      id: crypto.randomUUID(),
      token_hash: hashValue(refreshToken),
      client_id: clientId,
      user_id: authCode.user_id,
      scopes: JSON.stringify(scopes),
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    res.json({
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: 3600,
      scope: scopes.join(' '),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const refreshOAuthToken = async (req: Request, res: Response) => {
  try {
    if (req.body.grant_type !== 'refresh_token') {
      return res.status(400).json({ error: 'grant_type non pris en charge' });
    }
    const { clientId, clientSecret } = getClientCredentials(req);
    const refreshToken = String(req.body.refresh_token || '');
    if (!clientId || !clientSecret || !refreshToken) {
      return res.status(400).json({ error: 'Informations OAuth requises' });
    }

    const client = await db('oauth_clients').where({ client_id: clientId }).first();
    if (!client || !(await bcrypt.compare(clientSecret, client.client_secret_hash))) {
      return res.status(401).json({ error: 'Identifiants OAuth invalides' });
    }
    const stored = await db('oauth_refresh_tokens')
      .where({ token_hash: hashValue(refreshToken), client_id: clientId })
      .first();
    if (!stored) return res.status(400).json({ error: 'Refresh token invalide' });
    if (new Date(stored.expires_at).getTime() < Date.now()) {
      await db('oauth_refresh_tokens').where({ id: stored.id }).delete();
      return res.status(400).json({ error: 'Refresh token expiré' });
    }

    const scopes = parseJsonArray(stored.scopes);
    await db('oauth_refresh_tokens').where({ id: stored.id }).delete();
    const accessToken = jwt.sign(
      { id: stored.user_id, oauth_client_id: clientId, scope: scopes.join(' ') },
      JWT_SECRET,
      { expiresIn: '1h' },
    );
    const nextRefreshToken = crypto.randomBytes(48).toString('hex');
    await db('oauth_refresh_tokens').insert({
      id: crypto.randomUUID(),
      token_hash: hashValue(nextRefreshToken),
      client_id: clientId,
      user_id: stored.user_id,
      scopes: JSON.stringify(scopes),
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
    res.json({
      access_token: accessToken,
      refresh_token: nextRefreshToken,
      token_type: 'Bearer',
      expires_in: 3600,
      scope: scopes.join(' '),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const oauthUserInfo = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const user = await db('users').where({ id: userId }).first();
    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
    res.json({
      sub: user.id,
      name: user.name || null,
      email: user.email || null,
      scope: (req as any).user?.scope || 'read',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
