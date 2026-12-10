export type PropertyPurpose = 'venda' | 'locacao' | 'lancamento' | 'permuta';
export type PropertyCategory =
  | 'casa'
  | 'apartamento'
  | 'cobertura'
  | 'terreno'
  | 'comercial'
  | 'fazenda'
  | 'sitio'
  | 'chacara';

export type PublishStatus = 'rascunho' | 'publicado' | 'oculto';
export type DevelopmentWorkStatus = 'lancamento' | 'em_obras' | 'pronto';
export type LeadStatus = 'novo' | 'em_atendimento' | 'agendado' | 'convertido' | 'perdido';
export type WatermarkPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left'
  | 'center';

export type ThemePresetId =
  | 'modelo-clean-red'
  | 'luxo-contemporaneo'
  | 'minimalista-premium'
  | 'elegancia-classica'
  | 'arquitetura-editorial';

export interface ThemeSettings {
  preset: ThemePresetId;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  formCardColor: string;
  textColor: string;
  headingFont: 'Manrope' | 'Cormorant Garamond';
  bodyFont: 'Manrope';
  buttonStyle: 'pill' | 'editorial';
  cardStyle: 'rounded' | 'sharp';
}

export interface WatermarkSettings {
  enabled: boolean;
  position: WatermarkPosition;
  opacity: number; // 12 - 35
  sizePercent: number; // 10 - 20
  marginPercent: number; // default 3.5
  shadow: boolean;
}

export interface SiteIntegrations {
  ga4Id?: string;
  gtmId?: string;
  searchConsoleVerification?: string;
  googleAdsId?: string;
}

export interface SiteSeoSettings {
  title?: string;
  description?: string;
  ogImageUrl?: string;
}

export interface SiteConfig {
  id: 'main';
  brokerName: string;
  displayName: string;
  brandName: string;
  specialty: string;
  cityRegion: string;
  creci: string;
  phrase1: string;
  phrase2: string;
  ctaLabel: string;
  bio: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappUrl: string;
  whatsappConfirmed: boolean;
  publicPhone: string;
  publicEmail: string;
  officeAddress: string;
  showOfficeMap: boolean;
  brokerPhotoUrl: string;
  signatureUrl: string;
  logoUrl: string;
  logoHasTransparency: boolean;
  faviconUrl: string;
  heroVideoDesktopUrl: string;
  heroVideoMobileUrl: string;
  heroPosterUrl: string;
  heroGalleryUrls: string[];
  theme: ThemeSettings;
  watermark: WatermarkSettings;
  integrations?: SiteIntegrations;
  seo?: SiteSeoSettings;
  updatedAt?: any;
}

export interface WatermarkSnapshot {
  position: WatermarkPosition;
  opacity: number;
  sizePercent: number;
  marginPercent: number;
  shadow: boolean;
  processedAt: string;
}

export interface PhotoAsset {
  id: string;
  originalUrl: string;
  publicUrl: string;
  watermarked: boolean;
  isCover: boolean;
  order: number;
  roomLabel?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  watermarkMeta?: WatermarkSnapshot;
}

export interface VideoAsset {
  url: string;
  durationSeconds?: number;
  fileName?: string;
  sizeBytes?: number;
  overlayWatermark: boolean;
  isAiGenerated?: boolean;
  isIllustrative?: boolean;
}

export interface FloorplanAsset {
  id: string;
  title: string;
  url: string;
}

export interface RuralDetails {
  headquarters?: string;
  improvements?: string;
  pasture?: string;
  water?: string;
  energy?: string;
  access?: string;
  distanceCity?: string;
  documentation?: string;
}

export interface Property {
  id: string;
  slug: string;
  code: string;
  title: string;
  purpose: PropertyPurpose;
  category: PropertyCategory;
  price: number | null;
  priceOnRequest?: boolean;
  city: string;
  neighborhood?: string;
  region?: string;
  address?: string;
  showAddressPublic?: boolean;
  builtArea?: number | null;
  totalArea?: number | null;
  hectares?: number | null;
  alqueires?: number | null;
  bedrooms?: number | null;
  suites?: number | null;
  bathrooms?: number | null;
  parkingSpaces?: number | null;
  condoFee?: number | null;
  iptu?: number | null;
  ruralDetails?: RuralDetails;
  description?: string;
  features: string[];
  photos: PhotoAsset[];
  video?: VideoAsset | null;
  tour360Url?: string;
  model3dUrl?: string;
  floorplans?: FloorplanAsset[];
  applyWatermark: boolean;
  featured: boolean;
  order: number;
  status: PublishStatus;
  createdAt?: any;
  updatedAt?: any;
}

export interface DevelopmentTypology {
  id: string;
  name: string;
  bedrooms: number;
  suites: number;
  area: number;
  startingPrice: number | null;
}

export interface Development {
  id: string;
  slug: string;
  name: string;
  developer?: string;
  city: string;
  neighborhood?: string;
  workStatus: DevelopmentWorkStatus;
  expectedDelivery?: string;
  startingPrice?: number | null;
  description?: string;
  features: string[];
  typologies: DevelopmentTypology[];
  photos: PhotoAsset[];
  video?: VideoAsset | null;
  floorplans?: FloorplanAsset[];
  applyWatermark: boolean;
  featured: boolean;
  order: number;
  status: PublishStatus;
  createdAt?: any;
  updatedAt?: any;
}

export interface LandingPage {
  id: string;
  slug: string;
  targetType: 'imovel' | 'empreendimento';
  targetId: string;
  headline: string;
  subheadline?: string;
  description?: string;
  bannerUrl?: string;
  ctaText?: string;
  seoTitle?: string;
  seoDescription?: string;
  status: PublishStatus;
  createdAt?: any;
  updatedAt?: any;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  goal: string;
  message?: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyCode?: string;
  originPage: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  consentLgpd: boolean;
  status: LeadStatus;
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface AnalyticsEvent {
  id?: string;
  type: 'page_view' | 'whatsapp_click' | 'share_click' | 'lead_submit';
  path: string;
  targetId?: string;
  targetType?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  createdAt?: any;
}

export interface AdminAccess {
  email: string;
  name?: string;
  role: 'admin' | 'editor';
  createdAt?: any;
}

export interface BackupRecord {
  id: string;
  scope: 'siteConfig' | 'properties' | 'developments' | 'landingPages';
  payload: Record<string, any>;
  createdBy: string;
  createdAt?: any;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId?: string;
  actorEmail: string;
  summary?: string;
  createdAt?: any;
}

export interface AiJob {
  id: string;
  kind: 'photo_analysis' | 'cinematic_video';
  propertyId?: string;
  status: 'aguardando' | 'processando' | 'concluida' | 'falhou' | 'cancelada';
  provider?: string;
  resultSummary?: string;
  outputUrl?: string;
  isIllustrative?: boolean;
  createdAt?: any;
}

export interface SearchFilters {
  query: string;
  code: string;
  purpose: '' | PropertyPurpose;
  category: '' | PropertyCategory;
  city: string;
  neighborhood: string;
  minBedrooms: number;
  minSuites: number;
  minParking: number;
  maxPrice: number | null;
  minHectares: number | null;
  sortBy: 'relevancia' | 'menor_preco' | 'maior_preco' | 'maior_area' | 'recentes';
}
