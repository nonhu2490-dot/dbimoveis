import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SiteConfig } from '../types/realestate';

interface SplashPreloaderProps {
  config: SiteConfig;
  onComplete: () => void;
}

// Reproduz na carga/atualização da página e evita repetir ao navegar de volta dentro da SPA.
let introPlayedInVisit = false;

export const SplashPreloader: React.FC<SplashPreloaderProps> = ({
  config,
  onComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bg1Ref = useRef<HTMLImageElement>(null);
  const bg2Ref = useRef<HTMLImageElement>(null);
  const bg3Ref = useRef<HTMLImageElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const axisLineRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const goldRuleRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const brokerRef = useRef<HTMLParagraphElement>(null);
  const mottoRef = useRef<HTMLParagraphElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  const logoSrc =
    config.logoUrl || '/src/assets/images/logo_dblank_transparent.png';

  const finishIntro = () => {
    introPlayedInVisit = true;
    setHidden(true);
    onComplete();
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || introPlayedInVisit) {
      finishIntro();
      return;
    }

    const ctx = gsap.context(() => {
      // Abertura cinematográfica de exatamente 6.0s usando apenas compositing GPU (transform, opacity, clipPath)
      const tl = gsap.timeline({
        defaults: { force3D: true },
        onComplete: finishIntro,
      });

      // 1. Progressão contínua de 6s na barra sutil inferior
      if (progressRef.current) {
        tl.fromTo(
          progressRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 5.2, ease: 'none', transformOrigin: 'left center' },
          0
        );
      }

      // 2. Cenários arquitetônicos reais em 3 atos translúcidos (residência -> interior -> fazenda)
      if (bg1Ref.current) {
        tl.fromTo(
          bg1Ref.current,
          { scale: 1.09, opacity: 0 },
          { scale: 1.02, opacity: 0.3, duration: 2.3, ease: 'power2.out' },
          0
        );
        tl.to(bg1Ref.current, { opacity: 0, duration: 1.1, ease: 'power1.inOut' }, 2.1);
      }

      if (bg2Ref.current) {
        tl.fromTo(
          bg2Ref.current,
          { scale: 1.08, opacity: 0 },
          { scale: 1.01, opacity: 0.28, duration: 2.1, ease: 'power1.inOut' },
          1.8
        );
        tl.to(bg2Ref.current, { opacity: 0, duration: 1.1, ease: 'power1.inOut' }, 3.7);
      }

      if (bg3Ref.current) {
        tl.fromTo(
          bg3Ref.current,
          { scale: 1.08, opacity: 0 },
          { scale: 1.0, opacity: 0.3, duration: 2.0, ease: 'power1.out' },
          3.4
        );
      }

      // 3. Eixo arquitetônico vertical sutil e cabeçalho minimalista de cinema
      if (axisLineRef.current) {
        tl.fromTo(
          axisLineRef.current,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 0.55, duration: 1.4, ease: 'power3.out' },
          0.1
        );
      }

      if (topBarRef.current) {
        tl.fromTo(
          topBarRef.current,
          { y: -12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' },
          0.35
        );
      }

      // 4. Logo exclusiva grande e 100% livre (sem círculo ou quadrado) com revelação gradual GPU-only
      if (logoWrapRef.current) {
        tl.fromTo(
          logoWrapRef.current,
          {
            opacity: 0,
            scale: 0.88,
            y: 26,
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.45,
            ease: 'power3.out',
          },
          0.2
        );

        // Respiração leve e contínua no espaço aberto
        tl.to(
          logoWrapRef.current,
          { y: -7, scale: 1.025, duration: 1.65, ease: 'sine.inOut' },
          1.7
        );
        tl.to(
          logoWrapRef.current,
          { y: 0, scale: 1, duration: 1.55, ease: 'sine.inOut' },
          3.35
        );
      }

      // 5. Feixe livre de luz champagne cruzando a cena
      if (sheenRef.current) {
        tl.fromTo(
          sheenRef.current,
          { xPercent: -135, opacity: 0 },
          { xPercent: 145, opacity: 0.8, duration: 2.2, ease: 'power2.inOut' },
          1.15
        );
      }

      // 6. Traço dourado livre (sem fechar caixas)
      if (goldRuleRef.current) {
        tl.fromTo(
          goldRuleRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.95, ease: 'power3.out' },
          1.45
        );
      }

      // 7. Revelação mascarada elegante dos títulos
      if (eyebrowRef.current) {
        tl.fromTo(
          eyebrowRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
          1.75
        );
      }

      if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
          2.1
        );
      }

      if (brokerRef.current) {
        tl.fromTo(
          brokerRef.current,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
          2.55
        );
      }

      if (mottoRef.current) {
        tl.fromTo(
          mottoRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
          3.15
        );
      }

      // 8. Abertura final cinematográfica (5.15s -> 6.0s)
      tl.to(
        containerRef.current,
        {
          yPercent: -100,
          opacity: 0,
          duration: 0.85,
          ease: 'power4.inOut',
        },
        5.15
      );
    }, containerRef);

    // Garantia absoluta anti-travamento (6.4s)
    const safetyTimer = setTimeout(finishIntro, 6400);

    return () => {
      clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-white overflow-hidden flex flex-col items-center justify-center px-6 select-none"
      style={{ willChange: 'transform, opacity' }}
      aria-label={`Abertura ${config.brandName}`}
    >
      {/* Fundo em 3 atos fotográficos com véu marfim-claro luminoso */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          ref={bg1Ref}
          src="/src/assets/images/hero_luxury_villa_franca_1796934906874.jpg"
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
        <img
          ref={bg2Ref}
          src="/src/assets/images/hero_interior_living_1796934907501.jpg"
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
        <img
          ref={bg3Ref}
          src="/src/assets/images/hero_luxury_farm_franca_1796934908438.jpg"
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />

        {/* Véu claro editorial equilibrado */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF6EE]/88 via-white/76 to-white/92" />

        {/* Eixo arquitetônico central sutil (sem formar quadrado ou círculo) */}
        <div
          ref={axisLineRef}
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-[#B08D4C]/35 to-transparent opacity-0 origin-top"
          style={{ willChange: 'transform, opacity' }}
        />

        {/* Feixe livre de luz quente */}
        <div
          ref={sheenRef}
          className="absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />
      </div>

      {/* Cabeçalho editorial sutil de abertura */}
      <div
        ref={topBarRef}
        className="fixed top-6 left-6 right-6 z-20 flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-gray-500 opacity-0"
      >
        <span>{config.brandName}</span>
        <span className="hidden sm:inline">{config.cityRegion} · {config.creci}</span>
      </div>

      {/* Bloco central 100% livre (sem círculo, sem quadrado, logo ampla) */}
      <div className="relative z-10 flex flex-col items-center max-w-3xl w-full text-center">
        <div
          ref={logoWrapRef}
          className="mb-7 opacity-0 flex items-center justify-center"
          style={{ willChange: 'transform, opacity' }}
        >
          <img
            src={logoSrc}
            alt={config.brandName}
            decoding="async"
            className="w-52 sm:w-72 lg:w-80 h-auto object-contain drop-shadow-[0_20px_42px_rgba(185,28,28,0.14)]"
          />
        </div>

        <div
          ref={goldRuleRef}
          className="w-40 h-[1.5px] bg-gradient-to-r from-transparent via-[#B08D4C] to-transparent mb-6 opacity-0"
          style={{ willChange: 'transform, opacity' }}
        />

        <div className="overflow-hidden mb-2">
          <p
            ref={eyebrowRef}
            className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.3em] text-[#B91C1C] opacity-0"
          >
            {config.specialty} · {config.cityRegion}
          </p>
        </div>

        <div className="overflow-hidden">
          <h2
            ref={titleRef}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1F2937] opacity-0"
          >
            {config.brandName}
          </h2>
        </div>

        <div className="overflow-hidden mt-3">
          <p
            ref={brokerRef}
            className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-gray-600 opacity-0"
          >
            {config.brokerName} · {config.creci}
          </p>
        </div>

        <p
          ref={mottoRef}
          className="mt-5 font-editorial italic text-2xl sm:text-3xl text-[#B08D4C] opacity-0"
        >
          “{config.phrase1} · {config.phrase2}”
        </p>
      </div>

      {/* Rodapé minimalista da abertura */}
      <div className="fixed bottom-6 left-6 z-20 hidden sm:flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-gray-400">
        <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
        <span>Atendimento Privado</span>
      </div>

      {/* Linha de progresso contínua de 6s */}
      <div className="fixed bottom-0 left-0 right-0 h-[3px] bg-gray-100 z-20">
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-[#B91C1C] via-[#B08D4C] to-[#B91C1C] origin-left scale-x-0"
          style={{ willChange: 'transform' }}
        />
      </div>

      <button
        type="button"
        onClick={finishIntro}
        className="fixed bottom-6 right-6 z-20 px-5 py-2.5 rounded-full border border-gray-200 bg-white/95 backdrop-blur-xs shadow-sm text-[11px] font-bold uppercase tracking-[0.16em] text-[#1F2937] hover:border-[#B91C1C] hover:text-[#B91C1C] transition cursor-pointer"
      >
        Pular abertura
      </button>
    </div>
  );
};
