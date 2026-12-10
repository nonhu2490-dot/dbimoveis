import { WatermarkPosition, WatermarkSettings } from '../types/realestate';

export interface TransparencyCheckResult {
  hasTransparency: boolean;
  width: number;
  height: number;
  transparentRatio: number;
  warning?: string;
}

export interface ProcessedPhotoOutput {
  publicBlob: Blob;
  publicFile: File;
  width: number;
  height: number;
  watermarked: boolean;
  previewDataUrl: string;
}

async function loadImageFromSource(source: File | Blob | string): Promise<{
  image: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup?: () => void;
}> {
  if (typeof source !== 'string' && typeof createImageBitmap !== 'undefined') {
    try {
      const bitmap = await createImageBitmap(source, {
        imageOrientation: 'from-image',
      });
      return {
        image: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let objectUrl: string | undefined;

    img.onload = () => {
      resolve({
        image: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
        },
      });
    };

    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível decodificar a imagem no navegador.'));
    };

    if (typeof source === 'string') {
      img.src = source;
    } else {
      objectUrl = URL.createObjectURL(source);
      img.src = objectUrl;
    }
  });
}

/**
 * Analisa o canal alfa real do arquivo PNG/WebP enviado para logo.
 */
export async function checkLogoTransparency(file: File): Promise<TransparencyCheckResult> {
  const loaded = await loadImageFromSource(file);
  try {
    const sampleSize = 256;
    const scale = Math.min(1, sampleSize / Math.max(loaded.width, loaded.height));
    const w = Math.max(1, Math.round(loaded.width * scale));
    const h = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        hasTransparency: false,
        width: loaded.width,
        height: loaded.height,
        transparentRatio: 0,
        warning: 'Não foi possível verificar o canal alfa desta imagem.',
      };
    }

    ctx.drawImage(loaded.image, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    let transparentPixels = 0;
    const totalPixels = w * h;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 248) {
        transparentPixels++;
      }
    }

    const transparentRatio = totalPixels > 0 ? transparentPixels / totalPixels : 0;
    const hasTransparency = transparentRatio > 0.02;

    return {
      hasTransparency,
      width: loaded.width,
      height: loaded.height,
      transparentRatio,
      warning: hasTransparency
        ? undefined
        : 'Esta logo não tem fundo transparente; a marca vai aparecer com um retângulo atrás dela. Envie um PNG ou WebP com fundo transparente.',
    };
  } finally {
    loaded.cleanup?.();
  }
}

function computeWatermarkCoords(
  canvasW: number,
  canvasH: number,
  logoW: number,
  logoH: number,
  position: WatermarkPosition,
  marginPercent: number
): { x: number; y: number } {
  const margin = Math.round(Math.min(canvasW, canvasH) * (marginPercent / 100));

  switch (position) {
    case 'top-left':
      return { x: margin, y: margin };
    case 'top-right':
      return { x: canvasW - logoW - margin, y: margin };
    case 'bottom-left':
      return { x: margin, y: canvasH - logoH - margin };
    case 'center':
      return {
        x: Math.round((canvasW - logoW) / 2),
        y: Math.round((canvasH - logoH) / 2),
      };
    case 'bottom-right':
    default:
      return { x: canvasW - logoW - margin, y: canvasH - logoH - margin };
  }
}

/**
 * Processa foto original no navegador:
 * - Corrige orientação EXIF
 * - Remove todos os metadados EXIF/GPS via re-renderização Canvas
 * - Aplica logo transparente configurada (nunca dupla marca; sempre parte do original)
 * - Gera WebP de alta qualidade (fallback JPEG) sem ampliar fotos pequenas
 */
export async function processPhotoWithWatermark(
  source: File | Blob | string,
  baseFileName: string,
  options: {
    logoUrl?: string;
    logoHasTransparency?: boolean;
    settings: WatermarkSettings;
    applyWatermark: boolean;
  }
): Promise<ProcessedPhotoOutput> {
  const loadedPhoto = await loadImageFromSource(source);

  try {
    const maxDim = 2048;
    const scale = Math.min(1, maxDim / Math.max(loadedPhoto.width, loadedPhoto.height));
    const targetW = Math.max(1, Math.round(loadedPhoto.width * scale));
    const targetH = Math.max(1, Math.round(loadedPhoto.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D indisponível neste navegador.');

    ctx.drawImage(loadedPhoto.image, 0, 0, targetW, targetH);

    let watermarkApplied = false;
    const canApplyWatermark =
      options.applyWatermark &&
      options.settings.enabled &&
      Boolean(options.logoUrl) &&
      options.logoHasTransparency !== false;

    if (canApplyWatermark && options.logoUrl) {
      try {
        const loadedLogo = await loadImageFromSource(options.logoUrl);
        try {
          const logoWidth = Math.max(
            48,
            Math.round(targetW * (options.settings.sizePercent / 100))
          );
          const logoAspect = loadedLogo.height / Math.max(1, loadedLogo.width);
          const logoHeight = Math.max(16, Math.round(logoWidth * logoAspect));

          const { x, y } = computeWatermarkCoords(
            targetW,
            targetH,
            logoWidth,
            logoHeight,
            options.settings.position,
            options.settings.marginPercent
          );

          ctx.save();
          ctx.globalAlpha = Math.min(0.35, Math.max(0.12, options.settings.opacity / 100));
          if (options.settings.shadow) {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
            ctx.shadowBlur = Math.max(4, Math.round(targetW * 0.004));
            ctx.shadowOffsetX = 1;
            ctx.shadowOffsetY = 2;
          }
          ctx.drawImage(loadedLogo.image, x, y, logoWidth, logoHeight);
          ctx.restore();
          watermarkApplied = true;
        } finally {
          loadedLogo.cleanup?.();
        }
      } catch (err) {
        console.warn('Falha ao aplicar logo transparente na foto:', err);
      }
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) {
            resolve(b);
          } else {
            canvas.toBlob(
              (jb) => {
                if (jb) resolve(jb);
                else reject(new Error('Falha ao exportar imagem processada.'));
              },
              'image/jpeg',
              0.9
            );
          }
        },
        'image/webp',
        0.88
      );
    });

    const cleanName = baseFileName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-');
    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const publicFile = new File([blob], `publica-${cleanName}.${ext}`, {
      type: blob.type,
    });
    const previewDataUrl = canvas.toDataURL(blob.type, 0.72);

    return {
      publicBlob: blob,
      publicFile,
      width: targetW,
      height: targetH,
      watermarked: watermarkApplied,
      previewDataUrl,
    };
  } finally {
    loadedPhoto.cleanup?.();
  }
}

export async function readVideoDuration(file: File): Promise<number | undefined> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    const url = URL.createObjectURL(file);
    video.onloadedmetadata = () => {
      const dur = Number.isFinite(video.duration) ? Math.round(video.duration) : undefined;
      URL.revokeObjectURL(url);
      resolve(dur);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(undefined);
    };
    video.src = url;
  });
}
