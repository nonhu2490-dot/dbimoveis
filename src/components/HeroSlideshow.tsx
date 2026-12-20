import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import { HeroSlideItem } from '../config/demoCatalog';

interface HeroSlideshowProps {
  slides: HeroSlideItem[];
  currentIdx: number;
  onChangeIdx: (idx: number) => void;
  isTestMode: boolean;
}

const SLIDE_DURATION_MS = 7000;
const DRONE_MOTIONS = [
  'animate-drone-right',
  'animate-drone-push',
  'animate-drone-left',
  'animate-drone-rise',
] as const;

export const HeroSlideshow: React.FC<HeroSlideshowProps> = ({
  slides,
  currentIdx,
  onChangeIdx,
  isTestMode,
}) => {
  const [prevIdx, setPrevIdx] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const safeIdx = slides.length > 0 ? currentIdx % slides.length : 0;
  const activeSlide = slides[safeIdx];

  // Pré-carrega a próxima cena aérea em segundo plano para troca sem piscadas
  useEffect(() => {
    if (slides.length <= 1) return;
    const nextSlide = slides[(safeIdx + 1) % slides.length];
    if (!nextSlide?.url) return;
    const img = new Image();
    img.src = nextSlide.url;
  }, [safeIdx, slides]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setPrevIdx(safeIdx);
      onChangeIdx((safeIdx + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [safeIdx, slides.length, isPaused, onChangeIdx]);

  if (slides.length === 0 || !activeSlide) return null;

  const goPrev = () => {
    setPrevIdx(safeIdx);
    onChangeIdx((safeIdx - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setPrevIdx(safeIdx);
    onChangeIdx((safeIdx + 1) % slides.length);
  };

  return (
    <>
      {/* Sobrevoo aéreo contínuo em 100% do fundo do Hero com movimentos de drone alternados e crossfade suave */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#1E242B]">
        {slides.map((slide, idx) => {
          const isActive = idx === safeIdx;
          const isPrev = idx === prevIdx && idx !== safeIdx;
          if (!isActive && !isPrev) return null;

          const motionClass = DRONE_MOTIONS[idx % DRONE_MOTIONS.length];

          return (
            <div
              key={`${slide.url}-${idx}`}
              className={`absolute inset-0 w-full h-full ${
                isActive ? 'z-20 animate-hero-crossfade' : 'z-10 opacity-100'
              }`}
            >
              <img
                src={slide.url}
                alt={slide.title}
                decoding="async"
                fetchPriority={isActive && safeIdx === 0 ? 'high' : 'auto'}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-center ${motionClass}`}
                style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
              />
            </div>
          );
        })}
      </div>

      {/* Véu arquitetônico claro suave que garante leitura perfeita à esquerda e preserva o mar esmeralda de Porto Belo */}
      <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-b md:bg-gradient-to-r from-white/84 via-white/44 to-white/10" />

      {/* Cartão editorial de legenda + controles discretos no canto direito (desktop) */}
      <div className="hidden lg:flex absolute bottom-8 right-8 z-30 items-end gap-3">
        <div className="bg-white/92 backdrop-blur-md border border-gray-200/90 rounded-2xl px-4 py-3 shadow-[0_12px_32px_rgba(15,23,42,0.1)] max-w-xs">
          <div className="flex items-center justify-between gap-3 mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#B95636]">
              {isTestMode && <Sparkles className="w-3 h-3" />}
              {activeSlide.tag || (isTestMode ? 'Porto Belo · Itapema · Bombinhas' : 'Portfólio Atualizado')}
            </span>
            <span className="font-mono-code text-[11px] font-semibold text-gray-500 tabular-nums">
              {String(safeIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          </div>
          <p className="text-xs font-bold text-[#1E242B] line-clamp-1">
            {activeSlide.title}
          </p>
          <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
            {activeSlide.subtitle}
          </p>

          {/* Barra de progresso sincronizada com a transição do sobrevoo */}
          {slides.length > 1 && (
            <div className="mt-2.5 h-[2px] w-full bg-gray-200 rounded-full overflow-hidden">
              <div
                key={`progress-${safeIdx}`}
                className="h-full bg-[#B95636] animate-hero-progress"
                style={{
                  animationDuration: `${SLIDE_DURATION_MS}ms`,
                  animationPlayState: isPaused ? 'paused' : 'running',
                }}
              />
            </div>
          )}
        </div>

        {slides.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="w-10 h-10 rounded-full bg-white/95 border border-gray-200 shadow-sm flex items-center justify-center text-gray-700 hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
              aria-label={isPaused ? 'Retomar sobrevoo' : 'Pausar sobrevoo'}
            >
              {isPaused ? <Play className="w-4 h-4 ml-0.5" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={goPrev}
              className="w-10 h-10 rounded-full bg-white/95 border border-gray-200 shadow-sm flex items-center justify-center text-gray-700 hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
              aria-label="Cena anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="w-10 h-10 rounded-full bg-white/95 border border-gray-200 shadow-sm flex items-center justify-center text-gray-700 hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
              aria-label="Próxima cena"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );
};
