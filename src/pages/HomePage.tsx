import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BedDouble,
  Building2,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  Instagram,
  MapPin,
  Maximize2,
  MessageCircle,
  Navigation,
  ShieldCheck,
  Sparkles,
  Trees,
} from 'lucide-react';
import {
  HeroSlideItem,
  TEST_DEMO_DEVELOPMENTS,
  TEST_DEMO_PROPERTIES,
  TEST_HERO_PHOTOS,
} from '../config/demoCatalog';
import { useAppContext } from '../context/AppContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SplashPreloader } from '../components/SplashPreloader';
import { HeroSlideshow } from '../components/HeroSlideshow';
import { SearchBar } from '../components/SearchBar';
import { PropertyCard } from '../components/PropertyCard';
import { LeadForm } from '../components/LeadForm';
import { recordAnalyticsEvent } from '../services/dataService';
import { PropertyCategory, SearchFilters } from '../types/realestate';
import {
  buildWhatsappHref,
  CATEGORY_LABELS,
  formatCurrencyBRL,
  formatNumberBR,
  isRuralCategory,
  PURPOSE_LABELS,
} from '../utils/formatters';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  code: '',
  purpose: '',
  category: '',
  city: '',
  neighborhood: '',
  minBedrooms: 0,
  minSuites: 0,
  minParking: 0,
  maxPrice: null,
  minHectares: null,
  sortBy: 'relevancia',
};

const ADVISORY_ITEMS = [
  {
    num: '01',
    title: 'Análise de Custos & Fluxo',
    text: 'Como bacharel em Ciências Contábeis, estruturei um método técnico para comparar tabelas, correções e taxas antes de qualquer decisão de compra.',
  },
  {
    num: '02',
    title: 'Redução de Custo de Compra',
    text: 'Estratégia personalizada de entrada, reforços e negociação para reduzir o custo total de aquisição no litoral catarinense.',
  },
  {
    num: '03',
    title: 'Decisões com Lógica e Clareza',
    text: 'Apresentação transparente de cada oportunidade em Porto Belo, Itapema e Bombinhas (SC), sem pressão e com dados objetivos.',
  },
  {
    num: '04',
    title: 'Acompanhamento Humano',
    text: 'Do primeiro estudo à escritura, tornando sua jornada de investimentos imobiliários tão emocionante quanto uma tarde ensolarada na praia.',
  },
];

export const HomePage: React.FC = () => {
  const { config, properties, developments, loading } = useAppContext();
  const [splashDone, setSplashDone] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [activeCategoryChip, setActiveCategoryChip] = useState<'' | PropertyCategory>('');
  const [exploreTab, setExploreTab] = useState<'bairros' | 'cidades' | 'tipos'>('bairros');
  const [aboutTab, setAboutTab] = useState<'visao' | 'especialidades' | 'metodo'>('visao');
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);

  const pageRef = useRef<HTMLDivElement>(null);

  const isTestMode = properties.length === 0;
  const displayProperties = useMemo(
    () => (properties.length > 0 ? properties : TEST_DEMO_PROPERTIES),
    [properties]
  );
  const displayDevelopments = useMemo(
    () => (developments.length > 0 ? developments : TEST_DEMO_DEVELOPMENTS),
    [developments]
  );

  useEffect(() => {
    recordAnalyticsEvent({
      type: 'page_view',
      path: '/',
      targetType: 'home',
    });
  }, []);

  // Lenis (apenas desktop com pointer fino) + GSAP ScrollTrigger GPU-composited
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isDesktopFinePointer =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      window.innerWidth >= 1024;

    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    if (isDesktopFinePointer) {
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
      });

      lenis.on('scroll', ScrollTrigger.update);
      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-hero-stagger',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          delay: 0.1,
          clearProps: 'transform,opacity',
        }
      );

      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.gsap-curtain').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 18, scale: 0.985, opacity: 0.65 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.gsap-stagger-grid').forEach((grid) => {
        const items = grid.querySelectorAll('.gsap-stagger-item');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: grid,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, pageRef);

    return () => {
      ctx.revert();
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (lenis) {
        lenis.destroy();
      }
    };
  }, [displayProperties.length, developments.length]);

  // Slides do Hero:
  // 1) Se houver galeria configurada manualmente no admin -> usa ela;
  // 2) Se houver imóveis cadastrados no Firestore -> recolhe as fotos reais dos imóveis;
  // 3) Enquanto não houver imóveis cadastrados -> exibe os destaques regionais de SC do perfil oficial.
  const heroSlides = useMemo<HeroSlideItem[]>(() => {
    if (config.heroGalleryUrls && config.heroGalleryUrls.length > 0) {
      return config.heroGalleryUrls.map((url, idx) => ({
        url,
        title: config.brandName,
        subtitle: `${config.specialty} · ${config.cityRegion}`,
        tag: `Seleção ${idx + 1}`,
        isTest: false,
      }));
    }

    if (properties.length > 0) {
      const seen = new Set<string>();
      const collected: HeroSlideItem[] = [];

      // Primeira passada: capas dos imóveis reais
      for (const p of properties) {
        const sorted = [...(p.photos || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        const cover = sorted.find((ph) => ph.isCover) || sorted[0];
        const url = cover?.publicUrl || cover?.originalUrl;
        if (url && !seen.has(url)) {
          seen.add(url);
          collected.push({
            url,
            title: p.title,
            subtitle: [p.neighborhood, p.city].filter(Boolean).join(' · '),
            tag: `${CATEGORY_LABELS[p.category]} · ${PURPOSE_LABELS[p.purpose]}`,
            isTest: false,
          });
        }
      }

      // Segunda passada: demais fotos reais da galeria dos imóveis para transição contínua mesmo com 1 imóvel cadastrado
      for (const p of properties) {
        const sorted = [...(p.photos || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        for (const ph of sorted) {
          const url = ph.publicUrl || ph.originalUrl;
          if (url && !seen.has(url)) {
            seen.add(url);
            collected.push({
              url,
              title: p.title,
              subtitle: ph.roomLabel
                ? `${ph.roomLabel} · ${[p.neighborhood, p.city].filter(Boolean).join(', ')}`
                : [p.neighborhood, p.city].filter(Boolean).join(' · '),
              tag: CATEGORY_LABELS[p.category],
              isTest: false,
            });
          }
          if (collected.length >= 12) break;
        }
        if (collected.length >= 12) break;
      }

      if (collected.length > 0) {
        return collected;
      }
    }

    return TEST_HERO_PHOTOS;
  }, [config.brandName, config.cityRegion, config.heroGalleryUrls, config.specialty, properties]);

  // Reset slide index cleanly when switching from test photos to real property photos
  useEffect(() => {
    setHeroSlideIdx(0);
  }, [properties.length]);

  const spotlightProperty = useMemo(() => {
    if (displayProperties.length === 0) return null;
    return displayProperties.find((p) => p.featured) || displayProperties[0];
  }, [displayProperties]);

  const availableCities = useMemo(
    () => Array.from(new Set(displayProperties.map((p) => p.city).filter(Boolean))).sort(),
    [displayProperties]
  );

  const availableNeighborhoods = useMemo(
    () =>
      Array.from(
        new Set(displayProperties.map((p) => p.neighborhood || '').filter(Boolean))
      ).sort(),
    [displayProperties]
  );

  const filteredProperties = useMemo(() => {
    const activeCat = activeCategoryChip || filters.category;
    const list = displayProperties.filter((p) => {
      if (filters.code.trim()) {
        if (!p.code.toLowerCase().includes(filters.code.trim().toLowerCase())) {
          return false;
        }
      }
      if (filters.purpose && p.purpose !== filters.purpose) return false;
      if (activeCat && p.category !== activeCat) return false;
      if (filters.city && p.city !== filters.city) return false;
      if (filters.neighborhood && p.neighborhood !== filters.neighborhood) return false;
      if (filters.minBedrooms && (p.bedrooms ?? 0) < filters.minBedrooms) return false;
      if (filters.minSuites && (p.suites ?? 0) < filters.minSuites) return false;
      if (filters.minParking && (p.parkingSpaces ?? 0) < filters.minParking) return false;
      if (filters.maxPrice && p.price && p.price > filters.maxPrice) return false;
      if (filters.minHectares && (p.hectares ?? 0) < filters.minHectares) return false;

      if (filters.query.trim()) {
        const q = filters.query.trim().toLowerCase();
        const haystack = [
          p.title,
          p.code,
          p.city,
          p.neighborhood,
          p.region,
          CATEGORY_LABELS[p.category],
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (filters.sortBy === 'menor_preco') {
      return [...list].sort((a, b) => (a.price ?? 9e15) - (b.price ?? 9e15));
    }
    if (filters.sortBy === 'maior_preco') {
      return [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }
    if (filters.sortBy === 'maior_area') {
      return [...list].sort(
        (a, b) =>
          (b.hectares ? b.hectares * 10000 : b.totalArea || b.builtArea || 0) -
          (a.hectares ? a.hectares * 10000 : a.totalArea || a.builtArea || 0)
      );
    }
    if (filters.sortBy === 'recentes') {
      return [...list].sort(
        (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
      );
    }
    return list;
  }, [displayProperties, filters, activeCategoryChip]);

  // Location & Type aggregations
  const locationGroups = useMemo(() => {
    const map = new Map<string, { label: string; count: number; cover: string }>();
    for (const p of displayProperties) {
      const key =
        exploreTab === 'bairros'
          ? p.neighborhood || p.city
          : exploreTab === 'cidades'
          ? p.city
          : CATEGORY_LABELS[p.category];
      if (!key) continue;
      const sorted = [...(p.photos || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      const cover = sorted.find((ph) => ph.isCover)?.publicUrl || sorted[0]?.publicUrl || '';
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        if (!existing.cover && cover) existing.cover = cover;
      } else {
        map.set(key, { label: key, count: 1, cover });
      }
    }
    return Array.from(map.values());
  }, [displayProperties, exploreTab]);

  const scrollToAcervo = () => {
    document.getElementById('acervo')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetAllFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setActiveCategoryChip('');
  };

  const whatsappHref = buildWhatsappHref(config.whatsappUrl);
  const hasHeroVideo = Boolean(config.heroVideoDesktopUrl || config.heroVideoMobileUrl);

  const marqueeItems = [
    config.brandName,
    config.specialty,
    config.cityRegion,
    config.phrase1,
    config.phrase2,
    config.creci,
  ];

  const spotlightPhotos = useMemo(() => {
    if (!spotlightProperty) return [];
    return [...(spotlightProperty.photos || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [spotlightProperty]);
  const spotlightCover =
    spotlightPhotos.find((ph) => ph.isCover)?.publicUrl ||
    spotlightPhotos[0]?.publicUrl ||
    spotlightPhotos[0]?.originalUrl ||
    '';

  return (
    <div ref={pageRef} className="min-h-screen bg-white text-[#1E242B]">
      {!splashDone && (
        <SplashPreloader config={config} onComplete={() => setSplashDone(true)} />
      )}

      <Header />

      {/* 3. HERO + BARRA DE BUSCA */}
      <section className="relative pt-20 min-h-[82vh] sm:min-h-[88vh] flex items-center overflow-hidden bg-white border-b border-gray-100">
        {hasHeroVideo ? (
          <>
            {config.heroVideoDesktopUrl && (
              <video
                src={config.heroVideoDesktopUrl}
                poster={config.heroPosterUrl || undefined}
                autoPlay
                muted
                loop
                playsInline
                className="hidden md:block absolute inset-0 w-full h-full object-cover"
              />
            )}
            {(config.heroVideoMobileUrl || config.heroVideoDesktopUrl) && (
              <video
                src={config.heroVideoMobileUrl || config.heroVideoDesktopUrl}
                poster={config.heroPosterUrl || undefined}
                autoPlay
                muted
                loop
                playsInline
                className="md:hidden absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r from-white/84 via-white/44 to-white/10" />
          </>
        ) : (
          <HeroSlideshow
            slides={heroSlides}
            currentIdx={heroSlideIdx}
            onChangeIdx={setHeroSlideIdx}
            isTestMode={isTestMode}
          />
        )}

        <div className="relative z-30 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <div className="gsap-hero-stagger inline-flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-block px-3 py-1 rounded-full bg-white/85 border border-white/80 text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#B95636]">
              {config.brandName} · {config.creci} · {config.cityRegion}
            </span>
          </div>

          <h1 className="gsap-hero-stagger text-[34px] sm:text-6xl lg:text-[68px] font-extrabold tracking-tight text-[#1E242B] leading-[1.05] max-w-3xl drop-shadow-[0_1px_12px_rgba(255,255,255,0.65)]">
            {config.brandName}
          </h1>

          <p className="gsap-hero-stagger mt-4 text-base sm:text-xl text-[#1E242B] max-w-2xl leading-relaxed drop-shadow-[0_1px_10px_rgba(255,255,255,0.8)]">
            {config.specialty} ·{' '}
            <span className="font-bold text-[#1E242B]">{config.phrase1}</span>
          </p>

          <div className="gsap-hero-stagger mt-8 sm:mt-10">
            <SearchBar
              filters={filters}
              onChange={setFilters}
              onSubmitSearch={scrollToAcervo}
              onReset={resetAllFilters}
              availableCities={availableCities}
              availableNeighborhoods={availableNeighborhoods}
            />
          </div>

          <div className="gsap-hero-stagger mt-10 pt-6 border-t border-gray-300/70 flex flex-wrap items-center justify-between gap-4">
            <p className="inline-block px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-xs border border-white/70 text-xs sm:text-sm font-medium text-[#1E242B]">
              {config.brokerName} · {config.creci} ·{' '}
              <span className="text-[#B95636] font-semibold">{config.phrase2}</span>
            </p>

            {/* Controles compactos mobile/tablet quando houver mais de 1 foto */}
            {heroSlides.length > 1 && !hasHeroVideo && (
              <div className="flex lg:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setHeroSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                  }
                  className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
                  aria-label="Foto anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono-code text-[11px] font-semibold text-gray-500 tabular-nums px-1">
                  {String((heroSlideIdx % heroSlides.length) + 1).padStart(2, '0')}/
                  {String(heroSlides.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length)}
                  className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
                  aria-label="Próxima foto"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAIXA EDITORIAL CONTÍNUA (MARQUEE ARQUITETÔNICO CLARO) */}
      <div className="marquee-wrapper overflow-hidden bg-[#F8F6F2] border-b border-gray-200/80 py-3.5 select-none">
        <div className="animate-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8 shrink-0">
              {marqueeItems.map((text, idx) => (
                <React.Fragment key={`${dup}-${idx}`}>
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gray-600 whitespace-nowrap">
                    {text}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B95636] shrink-0" />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* IMÓVEL ASSINATURA / DESTAQUE CINEMATOGRÁFICO */}
      {!loading && spotlightProperty && (
        <section className="py-14 sm:py-20 bg-white border-b border-gray-100">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <Link
                  to={`/imovel/${spotlightProperty.slug}`}
                  data-cursor="view"
                  data-cursor-label="Explorar destaque"
                  className="gsap-curtain group relative block aspect-[16/10] rounded-3xl overflow-hidden bg-[#F8F6F2] border border-gray-200 shadow-[0_24px_60px_rgba(15,23,42,0.08)]"
                >
                  {spotlightCover ? (
                    <img
                      src={spotlightCover}
                      alt={spotlightProperty.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
                      {spotlightProperty.title}
                    </div>
                  )}
                  <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                    <span className="px-3.5 py-1.5 rounded-full bg-[#B95636] text-white text-[11px] font-bold uppercase tracking-wider shadow-xs">
                      Destaque Editorial
                    </span>
                    {isTestMode && (
                      <span className="px-3.5 py-1.5 rounded-full bg-white/95 text-[#1E242B] border border-gray-200 text-[11px] font-bold uppercase tracking-wider">
                        Imóvel Modelo para Teste
                      </span>
                    )}
                  </div>
                </Link>
              </div>

              <div className="gsap-reveal lg:col-span-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                  {[spotlightProperty.neighborhood, spotlightProperty.city]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1E242B] leading-[1.12] mb-4">
                  {spotlightProperty.title}
                </h2>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#B95636] tabular-nums mb-5">
                  {formatCurrencyBRL(
                    spotlightProperty.price,
                    spotlightProperty.priceOnRequest
                  )}
                </p>

                {spotlightProperty.description && (
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed line-clamp-3 mb-6">
                    {spotlightProperty.description}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-3 py-4 border-y border-gray-200/80 mb-7 tabular-nums">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      {isRuralCategory(spotlightProperty.category) ? 'Extensão' : 'Área'}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-[#1E242B] mt-0.5 flex items-center gap-1.5">
                      {isRuralCategory(spotlightProperty.category) ? (
                        <>
                          <Trees className="w-3.5 h-3.5 text-[#B95636]" />
                          {spotlightProperty.hectares
                            ? `${formatNumberBR(spotlightProperty.hectares, 1)} ha`
                            : '—'}
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-3.5 h-3.5 text-[#B95636]" />
                          {spotlightProperty.builtArea || spotlightProperty.totalArea
                            ? `${formatNumberBR(
                                spotlightProperty.builtArea || spotlightProperty.totalArea
                              )} m²`
                            : '—'}
                        </>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Suítes / Dorm.
                    </p>
                    <p className="text-sm sm:text-base font-bold text-[#1E242B] mt-0.5 flex items-center gap-1.5">
                      <BedDouble className="w-3.5 h-3.5 text-[#B95636]" />
                      {spotlightProperty.suites || spotlightProperty.bedrooms || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Vagas
                    </p>
                    <p className="text-sm sm:text-base font-bold text-[#1E242B] mt-0.5 flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5 text-[#B95636]" />
                      {spotlightProperty.parkingSpaces || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={`/imovel/${spotlightProperty.slug}`}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition"
                  >
                    <span>Ver dossiê completo</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  {config.whatsappConfirmed && config.whatsappUrl && (
                    <a
                      href={buildWhatsappHref(
                        config.whatsappUrl,
                        `Olá ${config.brokerName}, gostaria de falar sobre ${spotlightProperty.title} (Cód. ${spotlightProperty.code}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-gray-300 text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#16A34A] hover:text-[#16A34A] transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Agendar</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. PORTFÓLIO / ACERVO DE IMÓVEIS E FAZENDAS */}
      <section id="acervo" className="py-16 sm:py-24 bg-[#F8F6F2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="gsap-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                Portfólio Selecionado
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E242B]">
                Oportunidades em Porto Belo, Itapema e Bombinhas
              </h2>
            </div>
            <p className="text-sm font-semibold text-gray-500 tabular-nums">
              {filteredProperties.length}{' '}
              {filteredProperties.length === 1 ? 'frente exibida' : 'frentes exibidas'}
            </p>
          </div>

          {!loading && isTestMode && (
            <div className="mb-8 rounded-2xl bg-[#FCF8F2] border border-[#E8DFD3] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#1E242B]">
              <div>
                <p className="font-bold text-[#1E242B]">
                  Apresentação carregada a partir do Instagram {config.instagramHandle}
                </p>
                <p className="text-gray-600 mt-0.5">
                  Exibindo as frentes de consultoria em Porto Belo, Itapema e Bombinhas (SC). Ao cadastrar e
                  publicar imóveis reais no painel Admin, o catálogo é atualizado em tempo real.
                </p>
              </div>
              <Link
                to="/admin"
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-gray-200 font-bold uppercase tracking-wider text-[#B95636] hover:border-[#B95636] transition"
              >
                <span>Gerenciar catálogo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Chips de filtro por tipo */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
            <button
              type="button"
              onClick={() => {
                setActiveCategoryChip('');
                setFilters((prev) => ({ ...prev, category: '' }));
              }}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
                !activeCategoryChip && !filters.category
                  ? 'bg-[#B95636] text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:border-[#B95636]'
              }`}
            >
              Todos
            </button>
            {(Object.keys(CATEGORY_LABELS) as PropertyCategory[]).map((cat) => {
              const active = (activeCategoryChip || filters.category) === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    const next = active ? '' : cat;
                    setActiveCategoryChip(next);
                    setFilters((prev) => ({ ...prev, category: next }));
                  }}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
                    active
                      ? 'bg-[#B95636] text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-[#B95636]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="h-96 rounded-3xl bg-white border border-gray-200 animate-pulse"
                />
              ))}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="rounded-3xl bg-white border border-gray-200 p-10 text-center">
              <h3 className="text-xl font-bold text-[#1E242B] mb-2">
                Nenhum imóvel encontrado para os filtros atuais
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Ajuste sua pesquisa ou limpe os filtros para visualizar todas as opções disponíveis.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-6 py-3 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isTestProperty={isTestMode}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. ASSESSORIA */}
      <section id="assessoria" className="cv-section py-16 sm:py-24 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="gsap-reveal lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
                Assessoria Completa
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E242B] leading-tight mb-4">
                {config.phrase1}
              </h2>
              <p className="text-base text-gray-600 leading-relaxed mb-6">
                Atuação dedicada em residências de alto padrão, áreas urbanas e propriedades rurais
                em {config.cityRegion}, conduzida pessoalmente por {config.brokerName}.
              </p>
              <a
                href="#atendimento"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B95636] hover:underline"
              >
                <span>Solicitar assessoria privada</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="gsap-stagger-grid lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {ADVISORY_ITEMS.map((item) => (
                <div
                  key={item.num}
                  className="gsap-stagger-item rounded-3xl bg-[#F8F6F2] border border-gray-200/80 p-7 transition-all duration-300 hover:bg-white hover:shadow-[0_18px_40px_rgba(15,23,42,0.06)] hover:-translate-y-0.5"
                >
                  <span className="block text-3xl font-extrabold text-[#B95636] tabular-nums mb-4">
                    {item.num}
                  </span>
                  <h3 className="text-lg font-bold text-[#1E242B] mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. EMPREENDIMENTOS / LANÇAMENTOS */}
      <section id="empreendimentos" className="cv-section py-16 sm:py-24 bg-[#F8F6F2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="gsap-reveal mb-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
              Empreendimentos & Lançamentos
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E242B]">
              Projetos Selecionados
            </h2>
          </div>

          {displayDevelopments.length === 0 ? (
            <div className="gsap-reveal rounded-3xl bg-white border border-gray-200 p-10 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#1E242B] mb-2">
                  Lançamentos em preparação
                </h3>
                <p className="text-sm sm:text-base text-gray-600 max-w-2xl">
                  Cadastre seu contato para receber em primeira mão lançamentos e condições
                  facilitadas em {config.cityRegion}.
                </p>
              </div>
              <a
                href="#atendimento"
                className="shrink-0 px-7 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition"
              >
                Receber novidades
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {displayDevelopments.map((dev) => {
                const sorted = [...(dev.photos || [])].sort(
                  (a, b) => (a.order ?? 0) - (b.order ?? 0)
                );
                const cover = sorted.find((p) => p.isCover)?.publicUrl || sorted[0]?.publicUrl;
                return (
                  <Link
                    key={dev.id}
                    to={`/empreendimento/${dev.slug}`}
                    data-cursor="view"
                    data-cursor-label="Ver projeto"
                    className="group bg-white rounded-3xl border border-gray-200 overflow-hidden hover:shadow-lg transition flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-gray-100 relative overflow-hidden">
                      {cover ? (
                        <img
                          src={cover}
                          alt={dev.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-widest text-gray-400">
                          {dev.name}
                        </div>
                      )}
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#B95636] text-white text-[11px] font-bold uppercase tracking-wider">
                        {dev.workStatus === 'lancamento'
                          ? 'Lançamento'
                          : dev.workStatus === 'em_obras'
                          ? 'Em obras'
                          : 'Pronto'}
                      </span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          {[dev.neighborhood, dev.city].filter(Boolean).join(' · ')}
                        </p>
                        <h3 className="text-xl font-bold text-[#1E242B] group-hover:text-[#B95636] transition-colors">
                          {dev.name}
                        </h3>
                        {dev.expectedDelivery && (
                          <p className="text-xs text-gray-500 mt-2">
                            Entrega prevista: {dev.expectedDelivery}
                          </p>
                        )}
                      </div>
                      <p className="mt-4 text-lg font-bold text-[#B95636] tabular-nums">
                        {dev.startingPrice
                          ? `A partir de ${formatCurrencyBRL(dev.startingPrice)}`
                          : 'Sob consulta'}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 7. EXPLORE POR LOCALIZAÇÃO E TIPO */}
      {locationGroups.length > 0 && (
        <section className="py-16 sm:py-24 bg-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="gsap-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                  Explore por Localização e Tipo
                </p>
                <h2 className="text-3xl font-bold text-[#1E242B]">
                  Regiões e Segmentos Disponíveis
                </h2>
              </div>

              <div className="inline-flex p-1 rounded-full bg-[#F8F6F2] border border-gray-200 self-start">
                {(
                  [
                    ['bairros', 'Bairros'],
                    ['cidades', 'Cidades'],
                    ['tipos', 'Tipos de imóvel'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setExploreTab(key)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                      exploreTab === key
                        ? 'bg-[#B95636] text-white'
                        : 'text-gray-600 hover:text-[#1E242B]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 mb-8">
              {locationGroups.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (exploreTab === 'cidades') {
                      setFilters((prev) => ({ ...prev, city: item.label }));
                    } else if (exploreTab === 'bairros') {
                      setFilters((prev) => ({ ...prev, neighborhood: item.label }));
                    } else {
                      const catEntry = (Object.keys(CATEGORY_LABELS) as PropertyCategory[]).find(
                        (k) => CATEGORY_LABELS[k] === item.label
                      );
                      if (catEntry) {
                        setActiveCategoryChip(catEntry);
                        setFilters((prev) => ({ ...prev, category: catEntry }));
                      }
                    }
                    scrollToAcervo();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F8F6F2] border border-gray-200 text-xs font-semibold text-[#1E242B] hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#B95636]" />
                  <span>{item.label}</span>
                  <span className="text-gray-400 tabular-nums">({item.count})</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {locationGroups.slice(0, 3).map((item) => (
                <button
                  key={`card-${item.label}`}
                  type="button"
                  data-cursor="view"
                  data-cursor-label="Filtrar região"
                  onClick={() => {
                    if (exploreTab === 'cidades') {
                      setFilters((prev) => ({ ...prev, city: item.label }));
                    } else if (exploreTab === 'bairros') {
                      setFilters((prev) => ({ ...prev, neighborhood: item.label }));
                    }
                    scrollToAcervo();
                  }}
                  className="group relative h-56 rounded-3xl overflow-hidden border border-gray-200 text-left cursor-pointer"
                >
                  {item.cover ? (
                    <img
                      src={item.cover}
                      alt={item.label}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[#F8F6F2]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
                  <div className="relative z-10 h-full p-6 flex flex-col justify-end text-white">
                    <p className="text-xs uppercase tracking-wider opacity-85 tabular-nums">
                      {item.count} {item.count === 1 ? 'imóvel' : 'imóveis'}
                    </p>
                    <p className="text-xl font-bold">{item.label}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. SOBRE A CORRETORA — LUCIANA MORENO */}
      <section id="sobre" className="cv-section py-16 sm:py-24 bg-[#F8F6F2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Coluna Esquerda: Retrato completo + Credenciais Oficiais */}
            <div className="lg:col-span-5 space-y-5">
              <div className="gsap-curtain relative rounded-3xl overflow-hidden border border-gray-200 bg-white flex flex-col shadow-[0_20px_50px_rgba(185,86,54,0.08)]">
                <div className="relative w-full overflow-hidden bg-[#F4F3F1]">
                  <img
                    src={config.brokerPhotoUrl || '/src/assets/images/broker_luciana_final.jpg'}
                    alt={config.brokerName}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto max-h-[600px] object-cover object-top block"
                  />
                  {config.logoUrl && (
                    <div className="absolute top-4 left-4 w-11 h-11 rounded-xl bg-[#1E242B]/95 border border-[#E5A93C]/45 shadow-md overflow-hidden flex items-center justify-center">
                      <img
                        src={config.logoUrl}
                        alt={config.brandName}
                        loading="lazy"
                        decoding="async"
                        className="w-11 h-11 object-contain"
                      />
                    </div>
                  )}
                </div>

                <div className="bg-white border-t border-gray-100 p-5 sm:p-6 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-lg text-[#1E242B] leading-tight">
                      {config.brokerName}
                    </p>
                    <p className="text-xs font-medium text-gray-500 mt-1">
                      Estrategista de Ciclo Imobiliário
                    </p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#FCF8F2] border border-[#E8DFD3] text-[11px] font-bold uppercase tracking-wider text-[#B95636] shrink-0">
                    {config.creci}
                  </span>
                </div>
              </div>

              {/* Cartão de Credenciais Verificadas */}
              <div className="gsap-reveal rounded-3xl bg-white border border-gray-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                    Identidade Profissional & Região
                  </p>
                  <span className="w-2 h-2 rounded-full bg-[#B95636]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F6F2]">
                    <Award className="w-4 h-4 text-[#B95636] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Registro Oficial
                      </p>
                      <p className="text-xs font-bold text-[#1E242B] mt-0.5">{config.creci}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F6F2]">
                    <Compass className="w-4 h-4 text-[#B95636] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Especialidade
                      </p>
                      <p className="text-xs font-bold text-[#1E242B] mt-0.5">
                        {config.specialty}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F6F2]">
                    <MapPin className="w-4 h-4 text-[#B95636] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Área de Atuação
                      </p>
                      <p className="text-xs font-bold text-[#1E242B] mt-0.5">
                        {config.cityRegion}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F8F6F2]">
                    <Instagram className="w-4 h-4 text-[#B95636] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Canal Oficial
                      </p>
                      <p className="text-xs font-bold text-[#1E242B] mt-0.5">
                        {config.instagramHandle}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 leading-relaxed pt-3 border-t border-gray-100 space-y-1.5">
                  <p>
                    <strong className="text-[#15803D]">Aberta 24 horas</strong> · Consultoria para
                    investidores na <strong>Costa Esmeralda</strong> (Itapema, Porto Belo &amp;
                    Bombinhas).
                  </p>
                  {config.publicEmail && (
                    <p>
                      E-mail:{' '}
                      <a
                        href={`mailto:${config.publicEmail}`}
                        className="font-semibold text-[#B95636] hover:underline"
                      >
                        {config.publicEmail}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Coluna Direita: Perfil Interativo da Corretora */}
            <div className="gsap-reveal lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
                Sobre a Corretora · {config.creci}
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1E242B] leading-[1.08] mb-3">
                {config.brokerName}
              </h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-7">
                <p className="font-editorial italic text-2xl sm:text-3xl text-[#B95636] font-semibold">
                  “{config.phrase1}”
                </p>
                {config.signatureUrl && (
                  <img
                    src={config.signatureUrl}
                    alt={`Assinatura de ${config.brokerName}`}
                    loading="lazy"
                    decoding="async"
                    className="h-9 sm:h-10 w-auto object-contain opacity-90"
                  />
                )}
              </div>

              <div className="inline-flex flex-wrap p-1.5 rounded-full bg-white border border-gray-200 mb-6 gap-1">
                {(
                  [
                    ['visao', 'Olá, Muito Prazer'],
                    ['especialidades', 'Especialidades'],
                    ['metodo', 'Como Funciona'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAboutTab(key)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                      aboutTab === key
                        ? 'bg-[#B95636] text-white shadow-xs'
                        : 'text-gray-600 hover:text-[#1E242B]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {aboutTab === 'visao' && (
                <div className="space-y-5">
                  <div className="rounded-3xl bg-white border border-gray-200 p-6 sm:p-8 shadow-xs space-y-5">
                    <div className="space-y-4">
                      <p className="text-sm sm:text-base text-[#1E242B] leading-relaxed">
                        <strong>{config.brokerName}</strong> ({config.creci}) é{' '}
                        <strong>Estrategista de Ciclo Imobiliário</strong>, consultora para
                        investidores, <strong>Bacharel em Ciências Contábeis</strong> e{' '}
                        <strong>especialista em custos e investimentos imobiliários</strong> na{' '}
                        <strong>{config.cityRegion}</strong>.
                      </p>
                      <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                        Com o princípio <strong className="text-[#B95636]">“Fundação é onde nasce a margem”</strong>,
                        alia rigor analítico e redução de custo de compra para tornar sua jornada de
                        investimentos tão <strong className="text-[#D99316]">emocionante</strong>{' '}
                        quanto uma tarde ensolarada na praia.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-gray-100">
                      <div className="rounded-2xl bg-[#F8F6F2] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D99316]">
                          Formação
                        </p>
                        <p className="text-sm font-bold text-[#1E242B] mt-1">
                          Ciências Contábeis
                        </p>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                          Análise financeira e visão clara dos custos envolvidos na aquisição.
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#F8F6F2] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D99316]">
                          Especialidade
                        </p>
                        <p className="text-sm font-bold text-[#1E242B] mt-1">
                          Redução de Custo de Compra
                        </p>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                          Estratégia de fluxo, taxas e negociação com lógica e clareza.
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#F8F6F2] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D99316]">
                          Essência
                        </p>
                        <p className="text-sm font-bold text-[#1E242B] mt-1">
                          Mar & Proteção Animal
                        </p>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                          Apaixonada pelo mar, protetora dos animais e atendimento humano.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-3xl bg-[#FCF8F2] border border-[#E8DFD3] p-6">
                      <ShieldCheck className="w-5 h-5 text-[#B95636] mb-3" />
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#1E242B] mb-1.5">
                        Atendimento 24h · WhatsApp &amp; E-mail
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        Fale diretamente com Luciana Moreno pelo número{' '}
                        <strong>{config.publicPhone}</strong>
                        {config.publicEmail ? (
                          <>
                            {' '}ou pelo e-mail{' '}
                            <a
                              href={`mailto:${config.publicEmail}`}
                              className="font-semibold text-[#B95636] hover:underline break-all"
                            >
                              {config.publicEmail}
                            </a>
                          </>
                        ) : null}
                        .
                      </p>
                    </div>
                    <div className="rounded-3xl bg-white border border-gray-200 p-6">
                      <FileCheck2 className="w-5 h-5 text-[#D99316] mb-3" />
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#1E242B] mb-1.5">
                        Lógica & Transparência
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        Cada proposta passa por leitura detalhada de fluxo, correções e despesas
                        para você decidir com total tranquilidade.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {aboutTab === 'especialidades' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-3xl bg-white border border-gray-200 p-6 space-y-3">
                    <Building2 className="w-5 h-5 text-[#B95636]" />
                    <h3 className="text-base font-bold text-[#1E242B]">
                      Porto Belo, Itapema e Bombinhas
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      Atuação consultiva no litoral norte catarinense com foco em Meia Praia,
                      Porto Belo e Bombinhas.
                    </p>
                    <ul className="pt-2 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
                      <li>• Imóveis na planta e prontos para morar</li>
                      <li>• Foco em valorização e qualidade de vida</li>
                    </ul>
                  </div>
                  <div className="rounded-3xl bg-white border border-gray-200 p-6 space-y-3">
                    <CheckCircle2 className="w-5 h-5 text-[#D99316]" />
                    <h3 className="text-base font-bold text-[#1E242B]">
                      Redução de Custo de Compra
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      Estruturação estratégica de pagamento e negociação com olhar contábil para
                      diminuir seu desembolso total.
                    </p>
                    <ul className="pt-2 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
                      <li>• Leitura comparativa de índices e reforços</li>
                      <li>• Planejamento claro antes da assinatura</li>
                    </ul>
                  </div>
                  <div className="rounded-3xl bg-white border border-gray-200 p-6 space-y-3">
                    <FileCheck2 className="w-5 h-5 text-[#B95636]" />
                    <h3 className="text-base font-bold text-[#1E242B]">
                      Visão Contábil Aplicada
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      Bacharel em Ciências Contábeis trazendo lógica, clareza tributária e segurança
                      nos números de cada investimento.
                    </p>
                    <ul className="pt-2 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
                      <li>• Análise de despesas de aquisição e manutenção</li>
                      <li>• Conferência documental transparente</li>
                    </ul>
                  </div>
                  <div className="rounded-3xl bg-[#FCF8F2] border border-[#E8DFD3] p-6 space-y-3">
                    <Trees className="w-5 h-5 text-[#D99316]" />
                    <h3 className="text-base font-bold text-[#1E242B]">
                      Atendimento Humano & Próximo
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      Consultoria conduzida diretamente por Luciana Moreno (CRECI-SC 64580), do
                      primeiro diálogo ao pós-venda.
                    </p>
                    <ul className="pt-2 border-t border-[#E8DFD3] space-y-1.5 text-xs text-gray-700">
                      <li>• Respeito ao seu momento e orçamento</li>
                      <li>• Comunicação objetiva e sem pressão</li>
                    </ul>
                  </div>
                </div>
              )}

              {aboutTab === 'metodo' && (
                <div className="rounded-3xl bg-white border border-gray-200 p-6 sm:p-7 space-y-4">
                  {[
                    {
                      step: '01',
                      title: 'Diagnóstico & Objetivo',
                      desc: 'Conversamos sobre seu perfil, cidade preferida (Porto Belo, Itapema ou Bombinhas) e objetivo de moradia ou investimento.',
                    },
                    {
                      step: '02',
                      title: 'Análise de Custos & Cenários',
                      desc: 'Avaliamos fluxos, correções e estratégias para redução de custo de compra com lógica e clareza.',
                    },
                    {
                      step: '03',
                      title: 'Seleção & Visita Assistida',
                      desc: 'Apresentação presencial ou online das oportunidades que fazem sentido financeiro e de estilo de vida.',
                    },
                    {
                      step: '04',
                      title: 'Negociação & Fechamento Seguro',
                      desc: 'Acompanhamento completo na negociação, documentação e assinatura até a entrega das chaves.',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-b-0 last:pb-0"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#FCF8F2] border border-[#E8DFD3] flex items-center justify-center text-xs font-extrabold text-[#B95636] tabular-nums shrink-0">
                        {item.step}
                      </span>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-[#1E242B]">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-1">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {config.signatureUrl && (
                <div className="mt-6">
                  <img
                    src={config.signatureUrl}
                    alt={`Assinatura ${config.brokerName}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-14 w-auto object-contain"
                  />
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {config.whatsappConfirmed && config.whatsappUrl && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      recordAnalyticsEvent({
                        type: 'whatsapp_click',
                        path: '/',
                        targetType: 'about_section',
                      })
                    }
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{config.ctaLabel}</span>
                  </a>
                )}

                {config.instagramUrl && (
                  <a
                    href={config.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-gray-300 bg-white text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#B95636] hover:text-[#B95636] transition"
                  >
                    <Instagram className="w-4 h-4" />
                    <span>{config.instagramHandle}</span>
                  </a>
                )}

                <a
                  href="#atendimento"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-gray-200 bg-white text-xs font-bold uppercase tracking-wider text-gray-700 hover:border-[#B95636] hover:text-[#B95636] transition"
                >
                  <span>Enviar mensagem</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Faixa Arquitetônica de Padrão de Entrega (12 colunas) */}
          <div className="gsap-reveal mt-12 rounded-3xl bg-white border border-gray-200 p-6 sm:p-8 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x md:divide-gray-200">
              <div className="md:pr-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                  01 · Estratégia & Custos
                </p>
                <h3 className="text-base font-bold text-[#1E242B] mb-1.5">
                  Redução Real do Custo de Compra
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Avaliação técnica em {config.cityRegion}, comparando fluxos e condições para
                  decisões lógicas e econômicas.
                </p>
              </div>
              <div className="md:px-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                  02 · Visitas Assistidas
                </p>
                <h3 className="text-base font-bold text-[#1E242B] mb-1.5">
                  Roteiros Personalizados Sem Pressa
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Agendamento com hora marcada e presença pessoal da corretora para avaliar cada
                  detalhe construtivo, localização e custo total.
                </p>
              </div>
              <div className="md:pl-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                  03 · Fechamento Seguro
                </p>
                <h3 className="text-base font-bold text-[#1E242B] mb-1.5">
                  Condução Completa Até a Escritura
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Transparência em propostas, conferência documental completa e suporte contínuo ao
                  longo de toda a assinatura.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. ONDE NOS ENCONTRAR / ÁREA DE ATUAÇÃO */}
      <section className="py-14 bg-white border-y border-gray-100">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          {config.officeAddress ? (
            <div className="gsap-reveal rounded-3xl bg-[#F8F6F2] border border-gray-200 p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                  Onde nos encontrar
                </p>
                <h3 className="text-2xl font-bold text-[#1E242B] mb-1">{config.brandName}</h3>
                <p className="text-sm text-gray-600">{config.officeAddress}</p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  config.officeAddress
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition shrink-0"
              >
                <Navigation className="w-4 h-4" />
                <span>Traçar rota</span>
              </a>
            </div>
          ) : (
            <div className="gsap-reveal rounded-3xl bg-[#F8F6F2] border border-gray-200 p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
                  Área de Atuação
                </p>
                <h3 className="text-2xl font-bold text-[#1E242B] mb-1">
                  Atendimento exclusivo em {config.cityRegion}
                </h3>
                <p className="text-sm text-gray-600">
                  Visitas agendadas diretamente com {config.brokerName} · {config.creci}.
                </p>
              </div>
              {config.whatsappConfirmed && config.whatsappUrl && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{config.ctaLabel}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 10. ATENDIMENTO EM 3 PASSOS + FORMULÁRIO CREME */}
      <section id="atendimento" className="cv-section py-16 sm:py-24 bg-[#F8F6F2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="gsap-reveal lg:col-span-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
                Atendimento Privado
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E242B] mb-8">
                Como funciona sua visita
              </h2>

              <div className="gsap-stagger-grid space-y-6">
                {[
                  {
                    n: '01',
                    t: 'Compartilhe seu objetivo',
                    d: 'Conte se busca investir ou morar em Porto Belo, Itapema ou Bombinhas e qual seu perfil de orçamento.',
                  },
                  {
                    n: '02',
                    t: 'Fale diretamente com Luciana Moreno',
                    d: 'Receba uma análise clara de custos, estratégias de redução de compra e opções alinhadas ao que você procura.',
                  },
                  {
                    n: '03',
                    t: 'Decisão segura e acompanhamento',
                    d: 'Condução transparente em visitas, negociação, documentação e fechamento até as chaves.',
                  },
                ].map((step) => (
                  <div
                    key={step.n}
                    className="gsap-stagger-item flex items-start gap-4 pb-6 border-b border-gray-200 last:border-b-0"
                  >
                    <span className="text-2xl font-extrabold text-[#B95636] tabular-nums shrink-0">
                      {step.n}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-[#1E242B] mb-1">{step.t}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{step.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="gsap-reveal lg:col-span-7">
              <LeadForm originPage="/" />
            </div>
          </div>
        </div>
      </section>

      {/* 11. CTA FINAL CENTRALIZADO (TEMA CLARO) */}
      <section className="py-16 sm:py-20 bg-white border-t border-gray-100">
        <div className="gsap-reveal max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <Sparkles className="w-6 h-6 text-[#D99316] mx-auto mb-4" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E242B] mb-3">
            {config.phrase2}
          </h2>
          <p className="text-base text-gray-600 mb-8">
            {config.brokerName} · {config.specialty} · {config.cityRegion}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {config.whatsappConfirmed && config.whatsappUrl && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordAnalyticsEvent({
                    type: 'whatsapp_click',
                    path: '/',
                    targetType: 'final_cta',
                  })
                }
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{config.ctaLabel}</span>
              </a>
            )}
            <a
              href="#atendimento"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-gray-300 text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#B95636] hover:text-[#B95636] transition"
            >
              <span>Enviar mensagem</span>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
