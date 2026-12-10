import { del } from '@vercel/blob';
import { verifyAdminRequest } from './_auth.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  const authResult = await verifyAdminRequest(req.headers);
  if (!authResult.authorized) {
    res.status(401).json({ error: authResult.reason || 'Não autorizado.' });
    return;
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(200).json({ deleted: 0, skipped: true });
    return;
  }

  const urls: string[] = Array.isArray(req.body?.urls) ? req.body.urls : [];
  const validBlobUrls = urls.filter(
    (u) => typeof u === 'string' && u.includes('.public.blob.vercel-storage.com')
  );

  if (validBlobUrls.length === 0) {
    res.status(200).json({ deleted: 0 });
    return;
  }

  try {
    await del(validBlobUrls);
    res.status(200).json({ deleted: validBlobUrls.length });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || 'Falha ao remover arquivos do Blob.' });
  }
}
