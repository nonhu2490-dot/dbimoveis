import { timingSafeCompare } from './_auth.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    res.status(200).json({
      ok: true,
      blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      aiAnalysisConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY),
      aiVideoProviderConfigured: Boolean(process.env.AI_VIDEO_PROVIDER),
      adminPasswordConfigured: Boolean(process.env.ADMIN_SENHA),
    });
    return;
  }

  if (req.method === 'POST') {
    const envPwd = process.env.ADMIN_SENHA;
    if (!envPwd) {
      res.status(503).json({
        ok: false,
        error: 'ADMIN_SENHA não definida no servidor. Utilize o botão "Entrar com Google (Admin)" conectado ao Firebase.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || !timingSafeCompare(password, envPwd)) {
      res.status(401).json({ ok: false, error: 'Senha incorreta.' });
      return;
    }

    res.status(200).json({ ok: true });
    return;
  }

  res.status(405).json({ error: 'Método não permitido.' });
}
