import { upload } from '@vercel/blob/client';
import { auth } from '../lib/firebase';
import { getAdminSessionToken } from '../lib/adminSession';

export interface UploadProgressInfo {
  percentage: number;
  loaded: number;
  total: number;
}

export interface DirectUploadResult {
  url: string;
  pathname: string;
  contentType: string;
}

async function getAdminAuthPayload(maxBytes: number): Promise<string> {
  const user = auth.currentUser;
  const idToken = (user ? await user.getIdToken() : null) || getAdminSessionToken() || undefined;
  return JSON.stringify({ idToken, maxBytes });
}

/**
 * Envia arquivos diretamente do navegador para o Vercel Blob via handleUpload,
 * sem passar os bytes pela função serverless (zero erro 413, suporte multipart até 500 MB).
 */
export async function uploadDirectToBlob(
  file: File,
  folder: string,
  options?: {
    maxBytes?: number;
    onProgress?: (progress: UploadProgressInfo) => void;
    multipart?: boolean;
  }
): Promise<DirectUploadResult> {
  const maxBytes = options?.maxBytes ?? 500 * 1024 * 1024;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const pathname = `${folder}/${Date.now()}-${safeName}`;
  const clientPayload = await getAdminAuthPayload(maxBytes);

  try {
    const result = await upload(pathname, file, {
      access: 'public',
      handleUploadUrl: '/api/blob-upload',
      clientPayload,
      multipart: options?.multipart ?? file.size > 4 * 1024 * 1024,
      onUploadProgress: (e) => {
        options?.onProgress?.({
          percentage: Math.round(e.percentage),
          loaded: e.loaded,
          total: e.total,
        });
      },
    });

    return {
      url: result.url,
      pathname: result.pathname,
      contentType: result.contentType || file.type,
    };
  } catch (error: any) {
    const message = error?.message || 'Falha ao enviar arquivo ao Vercel Blob.';
    if (message.includes('BLOB_READ_WRITE_TOKEN') || message.includes('503')) {
      throw new Error(
        'BLOB_READ_WRITE_TOKEN não configurado na Vercel. Conecte o Vercel Blob Storage ao projeto para habilitar uploads de mídia.'
      );
    }
    throw new Error(message);
  }
}

export async function deleteBlobUrls(urls: string[]): Promise<void> {
  if (!urls.length) return;
  const user = auth.currentUser;
  const idToken = (user ? await user.getIdToken() : null) || getAdminSessionToken() || undefined;
  if (!idToken) return;

  await fetch('/api/blob-delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ urls }),
  }).catch(() => undefined);
}
