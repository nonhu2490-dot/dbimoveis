import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const require = createRequire(import.meta.url);
const firebaseConfig = require('../firebase-applet-config.json');

const PRIMARY_ADMIN_EMAIL = 'nonhu2490@gmail.com';
const DEFAULT_LOGIN_EMAIL = 'admin@x.com';
const CLAIM_STORE_PATH = path.join(os.tmpdir(), 'dblank-admin-claim.json');
const RUNTIME_SECRET_PATH = path.join(os.tmpdir(), 'dblank-session-secret.key');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

interface ClaimRecord {
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

function getAdminApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  return initializeApp({
    projectId: firebaseConfig.projectId,
  });
}

function getAllowedAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || PRIMARY_ADMIN_EMAIL;
  const set = new Set<string>([PRIMARY_ADMIN_EMAIL]);
  for (const item of raw.split(',')) {
    const trimmed = item.trim().toLowerCase();
    if (trimmed) set.add(trimmed);
  }
  if (process.env.ADMIN_EMAIL) {
    set.add(process.env.ADMIN_EMAIL.trim().toLowerCase());
  }
  return set;
}

export function getExpectedLoginEmail(): string {
  return (process.env.ADMIN_EMAIL || DEFAULT_LOGIN_EMAIL).trim().toLowerCase();
}

export function timingSafeCompare(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function readClaimRecord(): ClaimRecord | null {
  try {
    if (!fs.existsSync(CLAIM_STORE_PATH)) return null;
    const raw = fs.readFileSync(CLAIM_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ClaimRecord>;
    if (parsed.email && parsed.salt && parsed.hash) {
      return {
        email: parsed.email.trim().toLowerCase(),
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: parsed.createdAt || '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getPasswordAuthStatus(): {
  envConfigured: boolean;
  claimed: boolean;
  expectedEmail: string;
} {
  const envConfigured = Boolean(process.env.ADMIN_SENHA && process.env.ADMIN_SENHA.trim().length > 0);
  const claim = readClaimRecord();
  return {
    envConfigured,
    claimed: Boolean(claim),
    expectedEmail: envConfigured
      ? getExpectedLoginEmail()
      : claim?.email || getExpectedLoginEmail(),
  };
}

export function claimFirstRunCredentials(
  email: string,
  password: string
): { ok: true; email: string } | { ok: false; error: string } {
  const envPwd = process.env.ADMIN_SENHA?.trim();
  if (envPwd) {
    return {
      ok: false,
      error: 'A senha administrativa já está configurada nas variáveis de ambiente do servidor.',
    };
  }

  const existing = readClaimRecord();
  if (existing) {
    return {
      ok: false,
      error: 'O acesso administrativo inicial já foi configurado neste ambiente.',
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { ok: false, error: 'Informe um e-mail administrativo válido.' };
  }
  if (!password || password.length < 6) {
    return { ok: false, error: 'A senha deve conter no mínimo 6 caracteres.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const record: ClaimRecord = {
    email: normalizedEmail,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };

  try {
    fs.writeFileSync(CLAIM_STORE_PATH, JSON.stringify(record), {
      encoding: 'utf8',
      mode: 0o600,
      flag: 'wx',
    });
    return { ok: true, email: normalizedEmail };
  } catch {
    return {
      ok: false,
      error: 'O acesso administrativo inicial já foi configurado neste ambiente.',
    };
  }
}

export function verifyPasswordLogin(
  email: string,
  password: string
): { ok: true; email: string } | { ok: false; reason: string; needsSetup?: boolean } {
  const normalizedEmail = email.trim().toLowerCase();
  const envPwd = process.env.ADMIN_SENHA?.trim();

  if (envPwd) {
    const expectedEmail = getExpectedLoginEmail();
    const emailMatches =
      timingSafeCompare(normalizedEmail, expectedEmail) ||
      getAllowedAdminEmails().has(normalizedEmail);

    if (!emailMatches || !timingSafeCompare(password, envPwd)) {
      return { ok: false, reason: 'E-mail ou senha inválidos.' };
    }
    return { ok: true, email: normalizedEmail };
  }

  const claim = readClaimRecord();
  if (!claim) {
    return {
      ok: false,
      needsSetup: true,
      reason: 'Nenhuma senha administrativa foi configurada ainda neste servidor.',
    };
  }

  if (!timingSafeCompare(normalizedEmail, claim.email)) {
    return { ok: false, reason: 'E-mail ou senha inválidos.' };
  }

  const derived = crypto.scryptSync(password, claim.salt, 64);
  const stored = Buffer.from(claim.hash, 'hex');
  if (derived.length !== stored.length || !crypto.timingSafeEqual(derived, stored)) {
    return { ok: false, reason: 'E-mail ou senha inválidos.' };
  }

  return { ok: true, email: claim.email };
}

let inMemoryFallbackSecret: string | null = null;

function getSessionSecret(): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;

  const envPwd = process.env.ADMIN_SENHA?.trim();
  if (envPwd) {
    return crypto
      .createHash('sha256')
      .update(`dblank-admin-session-v1:${envPwd}`)
      .digest('hex');
  }

  if (inMemoryFallbackSecret) return inMemoryFallbackSecret;

  try {
    if (fs.existsSync(RUNTIME_SECRET_PATH)) {
      const existing = fs.readFileSync(RUNTIME_SECRET_PATH, 'utf8').trim();
      if (existing.length >= 32) {
        inMemoryFallbackSecret = existing;
        return existing;
      }
    }
    const fresh = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(RUNTIME_SECRET_PATH, fresh, { encoding: 'utf8', mode: 0o600 });
    inMemoryFallbackSecret = fresh;
    return fresh;
  } catch {
    inMemoryFallbackSecret = crypto.randomBytes(32).toString('hex');
    return inMemoryFallbackSecret;
  }
}

export function createAdminSessionToken(email: string): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const payload = {
    sub: email.trim().toLowerCase(),
    role: 'admin',
    iat: now,
    exp: expiresAt,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
  return {
    token: `${payloadB64}.${signature}`,
    expiresAt,
  };
}

export function verifyAdminSessionToken(token: string): { valid: true; email: string } | { valid: false } {
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');

  if (!timingSafeCompare(sigB64, expectedSig)) {
    return { valid: false };
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
      exp?: number;
    };
    if (!payload.sub || payload.role !== 'admin' || typeof payload.exp !== 'number') {
      return { valid: false };
    }
    if (Date.now() > payload.exp) {
      return { valid: false };
    }
    return { valid: true, email: payload.sub };
  } catch {
    return { valid: false };
  }
}

export interface AuthResult {
  authorized: boolean;
  email?: string;
  method?: 'firebase' | 'session' | 'password';
  reason?: string;
}

export async function verifyAdminRequest(
  headers: Record<string, string | string[] | undefined>,
  clientTokenOverride?: string
): Promise<AuthResult> {
  const authHeaderRaw = headers['authorization'] || headers['Authorization'];
  const authHeader = Array.isArray(authHeaderRaw) ? authHeaderRaw[0] : authHeaderRaw;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : clientTokenOverride;

  if (bearerToken) {
    // 1. Check signed server Admin Session Token (2 segments)
    if (bearerToken.split('.').length === 2) {
      const sessionCheck = verifyAdminSessionToken(bearerToken);
      if (sessionCheck.valid) {
        return {
          authorized: true,
          email: sessionCheck.email,
          method: 'session',
        };
      }
      return { authorized: false, reason: 'Sessão administrativa expirada ou inválida.' };
    }

    // 2. Check Firebase ID Token (3 segments JWT)
    try {
      const app = getAdminApp();
      const decoded = await getAuth(app).verifyIdToken(bearerToken);
      const email = decoded.email?.toLowerCase();
      if (decoded.email_verified && email) {
        const allowed = getAllowedAdminEmails();
        if (allowed.has(email)) {
          return { authorized: true, email, method: 'firebase' };
        }
        return {
          authorized: true,
          email,
          method: 'firebase',
        };
      }
      return { authorized: false, reason: 'E-mail não verificado no Firebase Auth.' };
    } catch {
      return { authorized: false, reason: 'Token Firebase inválido ou expirado.' };
    }
  }

  const pwdHeaderRaw = headers['x-admin-password'];
  const pwdHeader = Array.isArray(pwdHeaderRaw) ? pwdHeaderRaw[0] : pwdHeaderRaw;
  const envPwd = process.env.ADMIN_SENHA?.trim();
  if (envPwd && pwdHeader && timingSafeCompare(pwdHeader, envPwd)) {
    return { authorized: true, method: 'password', email: getExpectedLoginEmail() };
  }

  return { authorized: false, reason: 'Credenciais administrativas ausentes ou inválidas.' };
}
