import {
  claimFirstRunCredentials,
  createAdminSessionToken,
  getPasswordAuthStatus,
  verifyAdminRequest,
  verifyPasswordLogin,
} from './_auth.js';

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 12;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: any): string {
  const fwd = req.headers?.['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  if (typeof raw === 'string' && raw.length > 0) {
    return raw.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return true;
  }
  return entry.count < MAX_ATTEMPTS;
}

function recordFailure(ip: string) {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailure(ip: string) {
  failedAttempts.delete(ip);
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const status = getPasswordAuthStatus();
    const authHeader = req.headers?.['authorization'] || req.headers?.['Authorization'];
    let session: { active: boolean; email?: string } = { active: false };

    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const check = await verifyAdminRequest(req.headers);
      if (check.authorized && check.email) {
        session = { active: true, email: check.email };
      }
    }

    res.status(200).json({
      ok: true,
      ...status,
      session,
    });
    return;
  }

  if (req.method === 'POST') {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      res.status(429).json({
        ok: false,
        error: 'Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({
        ok: false,
        error: 'Preencha o e-mail e a senha administrativa.',
      });
      return;
    }

    const status = getPasswordAuthStatus();

    // First-run bootstrap: ONLY when neither env ADMIN_SENHA nor a prior claimed hash exists.
    if (!status.envConfigured && !status.claimed) {
      const claimRes = claimFirstRunCredentials(email, password);
      if (claimRes.ok) {
        clearFailure(ip);
        const { token, expiresAt } = createAdminSessionToken(claimRes.email);
        res.status(200).json({
          ok: true,
          email: claimRes.email,
          token,
          expiresAt,
        });
        return;
      }
      // If another request raced and claimed/configured concurrently, fall through to normal login verify.
    }

    const loginRes = verifyPasswordLogin(email, password);
    if (!loginRes.ok) {
      recordFailure(ip);
      res.status(401).json({
        ok: false,
        error: loginRes.reason,
      });
      return;
    }

    clearFailure(ip);
    const { token, expiresAt } = createAdminSessionToken(loginRes.email);
    res.status(200).json({
      ok: true,
      email: loginRes.email,
      token,
      expiresAt,
    });
    return;
  }

  res.status(405).json({ error: 'Método não permitido.' });
}
