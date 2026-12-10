import { PropertyCategory, PropertyPurpose } from '../types/realestate';

export function formatCurrencyBRL(value?: number | null, onRequest?: boolean): string {
  if (onRequest || value === null || value === undefined || Number.isNaN(value) || value <= 0) {
    return 'Sob consulta';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumberBR(value?: number | null, decimals = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || `item-${Date.now()}`;
}

export function generateId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export const PURPOSE_LABELS: Record<PropertyPurpose, string> = {
  venda: 'Venda',
  locacao: 'Locação',
  lancamento: 'Lançamento',
  permuta: 'Troca / Permuta',
};

export const CATEGORY_LABELS: Record<PropertyCategory, string> = {
  casa: 'Casa',
  apartamento: 'Apartamento',
  cobertura: 'Cobertura',
  terreno: 'Terreno',
  comercial: 'Comercial',
  fazenda: 'Fazenda',
  sitio: 'Sítio',
  chacara: 'Chácara',
};

export function isRuralCategory(category?: PropertyCategory): boolean {
  return category === 'fazenda' || category === 'sitio' || category === 'chacara';
}

export function formatDuration(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function getUtmParams(): {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
} {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source')?.slice(0, 120) || undefined;
  const utmMedium = params.get('utm_medium')?.slice(0, 120) || undefined;
  const utmCampaign = params.get('utm_campaign')?.slice(0, 120) || undefined;
  return { utmSource, utmMedium, utmCampaign };
}

export function buildWhatsappHref(baseUrl: string, text?: string): string {
  if (!baseUrl) return '#contato';
  if (!text) return baseUrl;
  // Links wa.me/message/... do not accept ?text= reliably, preserve official bio link
  if (baseUrl.includes('wa.me/message/')) {
    return baseUrl;
  }
  const sep = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${sep}text=${encodeURIComponent(text)}`;
}

export function formatAdminError(err: unknown, fallback = 'Ocorreu um erro ao salvar.'): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  if (!raw) return fallback;
  if (
    raw.includes('Missing or insufficient permissions') ||
    raw.includes('permission-denied') ||
    raw.includes('PERMISSION_DENIED')
  ) {
    return 'Para gravar no banco Firebase Firestore, clique em "Conectar Firestore" no topo do painel e entre com sua conta Google autorizada.';
  }
  if (raw.startsWith('{') && raw.endsWith('}')) {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.error === 'string' && parsed.error) {
        return parsed.error;
      }
    } catch {
      // Ignore parse failure
    }
  }
  return raw;
}
