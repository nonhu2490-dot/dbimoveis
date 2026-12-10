import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { verifyAdminRequest } from './_auth.js';

export const config = {
  api: {
    bodyParser: true,
  },
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).json({
      error: 'BLOB_READ_WRITE_TOKEN não configurado na Vercel. Conecte o Vercel Blob Storage ao projeto para habilitar uploads de mídia.',
    });
    return;
  }

  const body = req.body as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        let parsedPayload: { idToken?: string; maxBytes?: number } = {};
        if (clientPayload) {
          try {
            parsedPayload = JSON.parse(clientPayload);
          } catch {
            parsedPayload = {};
          }
        }

        const authResult = await verifyAdminRequest(req.headers, parsedPayload.idToken);
        if (!authResult.authorized) {
          throw new Error(authResult.reason || 'Não autorizado.');
        }

        const maxSize =
          typeof parsedPayload.maxBytes === 'number' && parsedPayload.maxBytes > 0
            ? Math.min(parsedPayload.maxBytes, 500 * 1024 * 1024)
            : 500 * 1024 * 1024;

        return {
          allowedContentTypes: [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/avif',
            'image/x-icon',
            'video/mp4',
            'video/webm',
            'video/quicktime',
            'application/pdf',
            'model/gltf-binary',
            'model/gltf+json',
            'application/octet-stream',
          ],
          maximumSizeInBytes: maxSize,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            actor: authResult.email || 'admin',
          }),
        };
      },
      onUploadCompleted: async () => {
        // Upload finalized cleanly in Vercel Blob
      },
    });

    res.status(200).json(jsonResponse);
  } catch (error: any) {
    const message = error?.message || 'Erro ao gerar token de upload.';
    const status = message.includes('Não autorizado') || message.includes('Credenciais') || message.includes('Token') ? 401 : 400;
    res.status(status).json({ error: message });
  }
}
