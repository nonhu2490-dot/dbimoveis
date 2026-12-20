import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BedDouble, Car, Maximize2, MessageCircle, Play, Trees } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { recordAnalyticsEvent } from '../services/dataService';
import { Property } from '../types/realestate';
import {
  buildWhatsappHref,
  CATEGORY_LABELS,
  formatCurrencyBRL,
  formatNumberBR,
  isRuralCategory,
  PURPOSE_LABELS,
} from '../utils/formatters';

interface PropertyCardProps {
  property: Property;
  isTestProperty?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, isTestProperty = false }) => {
  const { config } = useAppContext();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);

  const sortedPhotos = [...(property.photos || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );
  const coverPhoto =
    sortedPhotos.find((p) => p.isCover) || sortedPhotos[0] || null;
  const coverUrl = coverPhoto?.publicUrl || coverPhoto?.originalUrl || '';

  const hasRealVideo = Boolean(property.video?.url);
  const rural = isRuralCategory(property.category);
  const locationText = [property.neighborhood, property.city]
    .filter(Boolean)
    .join(' · ');

  const whatsappMessage = `Olá ${config.brokerName.split(' ')[0] || 'Luciana'}, gostaria de mais informações sobre: ${property.title} (Cód. ${property.code}).`;
  const whatsappHref = buildWhatsappHref(config.whatsappUrl, whatsappMessage);

  const handleMouseEnter = () => {
    setHovered(true);
    if (hasRealVideo && videoRef.current && window.matchMedia('(hover: hover)').matches) {
      videoRef.current.play().catch(() => undefined);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <article
      className="group bg-white rounded-3xl border border-gray-200 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(15,23,42,0.09)] flex flex-col"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Topo: foto 16:9 com capa selecionada e marca d'água aplicada */}
      <Link
        to={`/imovel/${property.slug}`}
        data-cursor="view"
        data-cursor-label="Ver imóvel"
        className="relative block aspect-[16/9] bg-[#F8F6F2] overflow-hidden"
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={property.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F8F6F2] to-[#ECEFF4]">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
              {CATEGORY_LABELS[property.category]}
            </span>
            <p className="text-sm font-medium text-gray-500 mt-1">{property.code}</p>
          </div>
        )}

        {/* Vídeo real no hover desktop quando cadastrado */}
        {hasRealVideo && property.video?.url && (
          <video
            ref={videoRef}
            src={property.video.url}
            muted
            loop
            playsInline
            preload="none"
            className={`hidden md:block absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              hovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        )}

        {/* Selos do topo */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-[#B95636] text-white text-[11px] font-bold uppercase tracking-wider shadow-xs">
              {PURPOSE_LABELS[property.purpose]}
            </span>
            {isTestProperty && (
              <span className="px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-xs text-[#1E242B] border border-gray-200 text-[10px] font-bold uppercase tracking-wider shadow-xs">
                Exemplo de Teste
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {hasRealVideo ? (
              <span className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-xs text-[#1E242B] flex items-center justify-center shadow-xs">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </span>
            ) : (
              <span className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-xs text-[#1E242B] flex items-center justify-center shadow-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <ArrowUpRight className="w-4 h-4 text-[#B95636]" />
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Corpo */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-gray-500 mb-2">
            <span className="truncate">{locationText}</span>
            <span className="font-mono-code text-[11px] text-gray-400 shrink-0">
              {property.code}
            </span>
          </div>

          <Link to={`/imovel/${property.slug}`}>
            <h3 className="text-lg sm:text-xl font-semibold text-[#1E242B] leading-snug group-hover:text-[#B95636] transition-colors line-clamp-2">
              {property.title}
            </h3>
          </Link>

          <p className="mt-3 text-xl sm:text-2xl font-bold text-[#B95636] tabular-nums">
            {formatCurrencyBRL(property.price, property.priceOnRequest)}
          </p>
        </div>

        {/* Rodapé do card */}
        <div className="mt-5 pt-4 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600 mb-5 tabular-nums">
            {rural ? (
              <>
                {property.hectares ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Trees className="w-3.5 h-3.5 text-gray-400" />
                    {formatNumberBR(property.hectares, 1)} ha
                  </span>
                ) : null}
                {property.alqueires ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-gray-400" />
                    {formatNumberBR(property.alqueires, 1)} alq.
                  </span>
                ) : null}
                {property.bedrooms ? (
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="w-3.5 h-3.5 text-gray-400" />
                    {property.bedrooms} dorm. sede
                  </span>
                ) : null}
              </>
            ) : (
              <>
                {property.builtArea || property.totalArea ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-gray-400" />
                    {formatNumberBR(property.builtArea || property.totalArea)} m²
                  </span>
                ) : null}
                {property.bedrooms ? (
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="w-3.5 h-3.5 text-gray-400" />
                    {property.bedrooms} quartos
                  </span>
                ) : null}
                {property.parkingSpaces ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-gray-400" />
                    {property.parkingSpaces} vagas
                  </span>
                ) : null}
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={`/imovel/${property.slug}`}
              className="flex-1 text-center py-3 px-4 rounded-full bg-[#B95636] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#9A4428] transition whitespace-nowrap"
            >
              Ver detalhes
            </Link>
            {config.whatsappConfirmed && config.whatsappUrl && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordAnalyticsEvent({
                    type: 'whatsapp_click',
                    path: window.location.pathname,
                    targetId: property.id,
                    targetType: 'property_card',
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#16A34A] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#15803D] transition whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
