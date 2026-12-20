import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  FileText,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { TEST_DEMO_PROPERTIES } from '../config/demoCatalog';
import { useAppContext } from '../context/AppContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { LeadForm } from '../components/LeadForm';
import { PropertyCard } from '../components/PropertyCard';
import { recordAnalyticsEvent } from '../services/dataService';

const VirtualTourModal = React.lazy(() =>
  import('../components/VirtualTourModal').then((m) => ({ default: m.VirtualTourModal }))
);
import {
  buildWhatsappHref,
  CATEGORY_LABELS,
  formatCurrencyBRL,
  formatDuration,
  formatNumberBR,
  isRuralCategory,
  PURPOSE_LABELS,
} from '../utils/formatters';

export const PropertyDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { config, properties, loading } = useAppContext();

  const isTestProperty =
    properties.length === 0 && TEST_DEMO_PROPERTIES.some((p) => p.slug === slug);

  const property = useMemo(() => {
    const found = properties.find((p) => p.slug === slug);
    if (found) return found;
    if (properties.length === 0) {
      return TEST_DEMO_PROPERTIES.find((p) => p.slug === slug) || null;
    }
    return null;
  }, [properties, slug]);

  const sortedPhotos = useMemo(() => {
    if (!property) return [];
    return [...(property.photos || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [property]);

  const hasVideo = Boolean(property?.video?.url);
  // Media index: if video exists, index -1 represents the video first, 0..N-1 are photos
  const [activeMedia, setActiveMedia] = useState<'video' | number>(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [tourOpen, setTourOpen] = useState(false);
  const [shareFeedback, setShareFeedback] = useState('');

  useEffect(() => {
    if (property) {
      setActiveMedia(property.video?.url ? 'video' : 0);
      document.title = `${property.title} | ${config.brandName}`;
      recordAnalyticsEvent({
        type: 'page_view',
        path: `/imovel/${property.slug}`,
        targetId: property.id,
        targetType: 'imovel',
      });
    }
  }, [property, config.brandName]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && sortedPhotos.length > 0) {
        setLightboxIdx((i) => (i + 1) % sortedPhotos.length);
      }
      if (e.key === 'ArrowLeft' && sortedPhotos.length > 0) {
        setLightboxIdx((i) => (i - 1 + sortedPhotos.length) % sortedPhotos.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, sortedPhotos.length]);

  const similarProperties = useMemo(() => {
    if (!property) return [];
    return properties
      .filter((p) => p.id !== property.id && (p.category === property.category || p.city === property.city))
      .slice(0, 2);
  }, [properties, property]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-28 pb-20">
          <div className="h-96 rounded-3xl bg-[#F8F6F2] animate-pulse" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <main className="flex-1 max-w-xl mx-auto px-4 pt-36 pb-24 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
            Portfólio
          </p>
          <h1 className="text-3xl font-bold text-[#1E242B] mb-3">
            Imóvel indisponível ou não encontrado
          </h1>
          <p className="text-sm text-gray-600 mb-8">
            Este registro pode ter sido reservado ou retirado da vitrine pública.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-7 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition cursor-pointer"
          >
            Voltar ao portfólio
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  const rural = isRuralCategory(property.category);
  const currentPhotoIdx = typeof activeMedia === 'number' ? activeMedia : 0;
  const currentPhoto = sortedPhotos[currentPhotoIdx];
  const whatsappMessage = `Olá ${config.brokerName}, tenho interesse no imóvel: ${property.title} (Cód. ${property.code}).`;
  const whatsappHref = buildWhatsappHref(config.whatsappUrl, whatsappMessage);
  const hasVirtualTourMaterial =
    sortedPhotos.length > 0 || Boolean(property.tour360Url) || Boolean(property.model3dUrl);

  const handleShare = async () => {
    recordAnalyticsEvent({
      type: 'share_click',
      path: `/imovel/${property.slug}`,
      targetId: property.id,
      targetType: 'imovel',
    });
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: property.title, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareFeedback('Link copiado!');
      setTimeout(() => setShareFeedback(''), 2500);
    } catch {
      setShareFeedback(url);
    }
  };

  // Especificações reais (somente campos preenchidos)
  const specs: Array<{ label: string; value: string }> = [
    { label: 'Código', value: property.code },
    { label: 'Finalidade', value: PURPOSE_LABELS[property.purpose] },
    { label: 'Tipo', value: CATEGORY_LABELS[property.category] },
    { label: 'Cidade', value: property.city },
  ];
  if (property.neighborhood) specs.push({ label: 'Bairro / Região', value: property.neighborhood });
  if (property.builtArea) specs.push({ label: 'Área construída', value: `${formatNumberBR(property.builtArea)} m²` });
  if (property.totalArea) specs.push({ label: 'Área total', value: `${formatNumberBR(property.totalArea)} m²` });
  if (property.hectares) specs.push({ label: 'Hectares', value: `${formatNumberBR(property.hectares, 2)} ha` });
  if (property.alqueires) specs.push({ label: 'Alqueires', value: `${formatNumberBR(property.alqueires, 2)} alq.` });
  if (property.bedrooms) specs.push({ label: rural ? 'Quartos na sede' : 'Quartos', value: String(property.bedrooms) });
  if (property.suites) specs.push({ label: 'Suítes', value: String(property.suites) });
  if (property.bathrooms) specs.push({ label: 'Banheiros', value: String(property.bathrooms) });
  if (property.parkingSpaces) specs.push({ label: 'Vagas', value: String(property.parkingSpaces) });
  if (property.condoFee) specs.push({ label: 'Condomínio', value: formatCurrencyBRL(property.condoFee) });
  if (property.iptu) specs.push({ label: 'IPTU', value: formatCurrencyBRL(property.iptu) });

  if (rural && property.ruralDetails) {
    const rd = property.ruralDetails;
    if (rd.headquarters) specs.push({ label: 'Sede', value: rd.headquarters });
    if (rd.improvements) specs.push({ label: 'Benfeitorias', value: rd.improvements });
    if (rd.pasture) specs.push({ label: 'Pastagem / Cultivo', value: rd.pasture });
    if (rd.water) specs.push({ label: 'Recursos hídricos', value: rd.water });
    if (rd.energy) specs.push({ label: 'Energia', value: rd.energy });
    if (rd.access) specs.push({ label: 'Acesso / Estrada', value: rd.access });
    if (rd.distanceCity) specs.push({ label: 'Distância da cidade', value: rd.distanceCity });
    if (rd.documentation) specs.push({ label: 'Documentação', value: rd.documentation });
  }

  return (
    <div className="min-h-screen bg-white text-[#1E242B] pb-20 lg:pb-0">
      <Header />

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-28 pb-20">
        {/* Linha de ações */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-700 hover:border-[#B95636] hover:text-[#B95636] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao portfólio</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasVirtualTourMaterial && (
              <button
                type="button"
                onClick={() => setTourOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Fazer visita virtual</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-700 hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{shareFeedback || 'Compartilhar'}</span>
            </button>

            {config.whatsappConfirmed && config.whatsappUrl && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordAnalyticsEvent({
                    type: 'whatsapp_click',
                    path: `/imovel/${property.slug}`,
                    targetId: property.id,
                    targetType: 'imovel_detail',
                  })
                }
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Direto</span>
              </a>
            )}
          </div>
        </div>

        {/* Aviso quando em modo demonstração */}
        {isTestProperty && (
          <div className="mb-6 rounded-2xl bg-[#FCF8F2] border border-[#E8DFD3] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#1E242B]">
            <span>
              <strong>Imóvel Modelo para Teste:</strong> este registro de demonstração desaparece automaticamente assim que o primeiro imóvel real for publicado no painel.
            </span>
            <Link
              to="/admin"
              className="font-bold uppercase tracking-wider text-[#B95636] hover:underline shrink-0"
            >
              Cadastrar imóvel real →
            </Link>
          </div>
        )}

        {/* Duas colunas (~57% / ~43%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Esquerda: Mídia + Descrição */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#F8F6F2] border border-gray-200">
                {activeMedia === 'video' && property.video?.url ? (
                  <div className="relative w-full h-full bg-gray-100">
                    <video
                      src={property.video.url}
                      controls
                      playsInline
                      className="w-full h-full object-contain bg-white"
                    />
                    {property.video.overlayWatermark && config.logoUrl && (
                      <img
                        src={config.logoUrl}
                        alt=""
                        className="pointer-events-none absolute bottom-14 right-4 w-24 opacity-25"
                      />
                    )}
                    {property.video.isIllustrative && (
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 text-[11px] font-bold uppercase tracking-wider text-gray-700 border border-gray-200">
                        Apresentação ilustrativa a partir de fotos
                      </span>
                    )}
                    {property.video.durationSeconds && (
                      <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/90 text-[11px] font-mono-code text-gray-700 border border-gray-200">
                        {formatDuration(property.video.durationSeconds)}
                      </span>
                    )}
                  </div>
                ) : currentPhoto ? (
                  <>
                    <img
                      src={currentPhoto.publicUrl || currentPhoto.originalUrl}
                      alt={property.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />

                    {sortedPhotos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMedia(
                              (currentPhotoIdx - 1 + sortedPhotos.length) % sortedPhotos.length
                            )
                          }
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:border-[#B95636] cursor-pointer"
                          aria-label="Foto anterior"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMedia((currentPhotoIdx + 1) % sortedPhotos.length)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:border-[#B95636] cursor-pointer"
                          aria-label="Próxima foto"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    <div className="absolute bottom-4 left-4 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-xs text-xs font-semibold text-[#1E242B] border border-gray-200 tabular-nums">
                      {currentPhotoIdx + 1} / {sortedPhotos.length}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setLightboxIdx(currentPhotoIdx);
                        setLightboxOpen(true);
                      }}
                      className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 border border-gray-200 text-xs font-semibold text-[#1E242B] hover:border-[#B95636] cursor-pointer"
                    >
                      <Expand className="w-3.5 h-3.5" />
                      <span>Ampliar</span>
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
                    Mídia em preparação
                  </div>
                )}
              </div>

              {/* Miniaturas roláveis */}
              {(hasVideo || sortedPhotos.length > 1) && (
                <div className="mt-3 flex items-center gap-2.5 overflow-x-auto pb-2">
                  {hasVideo && (
                    <button
                      type="button"
                      onClick={() => setActiveMedia('video')}
                      className={`shrink-0 w-24 h-16 rounded-2xl border-2 bg-[#F8F6F2] flex flex-col items-center justify-center text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                        activeMedia === 'video'
                          ? 'border-[#B95636] text-[#B95636]'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      <span>Vídeo</span>
                      {property.video?.durationSeconds && (
                        <span className="font-mono-code text-[10px]">
                          {formatDuration(property.video.durationSeconds)}
                        </span>
                      )}
                    </button>
                  )}
                  {sortedPhotos.map((ph, idx) => (
                    <button
                      key={ph.id}
                      type="button"
                      onClick={() => setActiveMedia(idx)}
                      className={`shrink-0 w-24 h-16 rounded-2xl overflow-hidden border-2 transition cursor-pointer ${
                        activeMedia === idx ? 'border-[#B95636]' : 'border-transparent'
                      }`}
                    >
                      <img
                        src={ph.publicUrl || ph.originalUrl}
                        alt={ph.roomLabel || `Foto ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Descrição exatamente como salva */}
            {property.description && (
              <div className="rounded-3xl bg-[#F8F6F2] border border-gray-200 p-7 sm:p-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
                  Descrição
                </p>
                <div className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                  {property.description}
                </div>
              </div>
            )}

            {/* Diferenciais */}
            {property.features && property.features.length > 0 && (
              <div className="rounded-3xl bg-white border border-gray-200 p-7 sm:p-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-4">
                  Diferenciais
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700">
                  {property.features.map((feat, i) => (
                    <div
                      key={i}
                      className="py-2 border-b border-gray-100 flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B95636]" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Plantas / Documentos públicos */}
            {property.floorplans && property.floorplans.length > 0 && (
              <div className="rounded-3xl bg-white border border-gray-200 p-7 sm:p-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-4">
                  Plantas e Documentos
                </p>
                <div className="space-y-2.5">
                  {property.floorplans.map((fp) => (
                    <a
                      key={fp.id}
                      href={fp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-4 rounded-2xl bg-[#F8F6F2] hover:bg-gray-100 transition text-sm font-semibold text-[#1E242B]"
                    >
                      <span className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-[#B95636]" />
                        {fp.title}
                      </span>
                      <span className="text-xs text-[#B95636] uppercase tracking-wider">
                        Abrir
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Endereço somente quando autorizado */}
            {property.showAddressPublic && property.address && (
              <div className="rounded-3xl bg-[#F8F6F2] border border-gray-200 p-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                  Localização Autorizada
                </p>
                <p className="text-sm text-gray-700 mb-4">{property.address}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    property.address
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 bg-white text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#B95636]"
                >
                  Ver no mapa
                </a>
              </div>
            )}
          </div>

          {/* Direita: Ficha Técnica + Formulário */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#F8F6F2] border border-gray-200 p-7 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500 mb-2">
                {[property.neighborhood, property.city].filter(Boolean).join(' · ')}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1E242B] leading-tight mb-4">
                {property.title}
              </h1>
              <p className="text-3xl font-extrabold text-[#B95636] tabular-nums mb-6">
                {formatCurrencyBRL(property.price, property.priceOnRequest)}
              </p>

              <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-gray-200 pt-5">
                {specs.map((item) => (
                  <div key={item.label} className="pb-3 border-b border-gray-200/80">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      {item.label}
                    </p>
                    <p className="text-sm font-semibold text-[#1E242B] mt-0.5 break-words">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <LeadForm
              propertyId={property.id}
              propertyTitle={property.title}
              propertyCode={property.code}
              defaultGoal="Agendar visita"
              defaultMessage={`Olá ${config.brokerName}, gostaria de mais informações e simulação para "${property.title}" (Cód. ${property.code}).`}
              originPage={`/imovel/${property.slug}`}
            />
          </div>
        </div>

        {/* Imóveis semelhantes reais */}
        {similarProperties.length > 0 && (
          <section className="mt-20 pt-14 border-t border-gray-200">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
              Imóveis Relacionados
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E242B] mb-8">
              Outras oportunidades semelhantes
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {similarProperties.map((sp) => (
                <PropertyCard key={sp.id} property={sp} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Barra fixa mobile (<= 15% altura) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex items-center gap-2.5 shadow-[0_-8px_24px_rgba(30,36,43,0.06)]">
        {config.whatsappConfirmed && config.whatsappUrl && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#16A34A] text-white text-xs font-bold uppercase tracking-wider"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => {
            document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="flex-1 py-3 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          Agendar visita
        </button>
      </div>

      {/* Lightbox em tela cheia */}
      {lightboxOpen && sortedPhotos[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-white flex flex-col"
          role="dialog"
          aria-modal="true"
        >
          <div className="h-16 px-6 border-b border-gray-200 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-600 tabular-nums">
              Foto {lightboxIdx + 1} de {sortedPhotos.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#B95636] cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Fechar</span>
            </button>
          </div>
          <div className="flex-1 relative flex items-center justify-center p-4 bg-[#F8F6F2]">
            <img
              src={sortedPhotos[lightboxIdx].publicUrl || sortedPhotos[lightboxIdx].originalUrl}
              alt={property.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain rounded-2xl"
            />
            {sortedPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + sortedPhotos.length) % sortedPhotos.length
                    )
                  }
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border border-gray-200 shadow flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % sortedPhotos.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border border-gray-200 shadow flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
          <div className="p-3 border-t border-gray-200 flex items-center justify-center gap-2 overflow-x-auto bg-white">
            {sortedPhotos.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className={`w-16 h-12 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                  idx === lightboxIdx ? 'border-[#B95636]' : 'border-transparent'
                }`}
              >
                <img
                  src={p.publicUrl || p.originalUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {tourOpen && (
        <Suspense fallback={null}>
          <VirtualTourModal
            open={tourOpen}
            onClose={() => setTourOpen(false)}
            title={property.title}
            photos={sortedPhotos}
            tour360Url={property.tour360Url}
            model3dUrl={property.model3dUrl}
          />
        </Suspense>
      )}

      <Footer />
    </div>
  );
};
