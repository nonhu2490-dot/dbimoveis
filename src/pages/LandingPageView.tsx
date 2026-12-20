import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { LeadForm } from '../components/LeadForm';
import { fetchPublishedLandingBySlug, recordAnalyticsEvent } from '../services/dataService';
import { LandingPage } from '../types/realestate';
import { buildWhatsappHref, formatCurrencyBRL } from '../utils/formatters';

export const LandingPageView: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { config, properties, developments } = useAppContext();
  const [landing, setLanding] = useState<LandingPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const lp = await fetchPublishedLandingBySlug(slug);
        if (active) {
          setLanding(lp);
          if (lp) {
            document.title = lp.seoTitle || `${lp.headline} | ${config.brandName}`;
            recordAnalyticsEvent({
              type: 'page_view',
              path: `/oferta/${lp.slug}`,
              targetId: lp.id,
              targetType: 'landing_page',
            });
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, config.brandName]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="max-w-[1280px] mx-auto px-4 pt-32 pb-20">
          <div className="h-96 rounded-3xl bg-[#F8F6F2] animate-pulse" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!landing) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <main className="flex-1 max-w-xl mx-auto px-4 pt-36 pb-24 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
            Oferta
          </p>
          <h1 className="text-3xl font-bold mb-3">Página de oferta indisponível</h1>
          <p className="text-sm text-gray-600 mb-6">
            Esta campanha foi encerrada ou ainda não está publicada.
          </p>
          <Link
            to="/"
            className="inline-block px-7 py-3 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider"
          >
            Ver portfólio completo
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const targetProperty =
    landing.targetType === 'imovel'
      ? properties.find((p) => p.id === landing.targetId)
      : undefined;
  const targetDev =
    landing.targetType === 'empreendimento'
      ? developments.find((d) => d.id === landing.targetId)
      : undefined;

  const targetPhotos = targetProperty?.photos || targetDev?.photos || [];
  const sortedPhotos = [...targetPhotos].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const bannerUrl =
    landing.bannerUrl ||
    sortedPhotos.find((p) => p.isCover)?.publicUrl ||
    sortedPhotos[0]?.publicUrl ||
    '';

  const whatsappHref = buildWhatsappHref(config.whatsappUrl);

  return (
    <div className="min-h-screen bg-white text-[#1E242B]">
      <Header />
      <main className="pt-20">
        <section className="bg-[#F8F6F2] border-b border-gray-200 py-14 sm:py-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-[#B95636] mb-5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao portal</span>
              </Link>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
                {config.brandName} · Apresentação Exclusiva
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1E242B] leading-tight mb-4">
                {landing.headline}
              </h1>
              {landing.subheadline && (
                <p className="text-base sm:text-lg text-gray-600 mb-5 leading-relaxed">
                  {landing.subheadline}
                </p>
              )}
              {targetProperty && (
                <p className="text-2xl font-extrabold text-[#B95636] tabular-nums mb-6">
                  {formatCurrencyBRL(targetProperty.price, targetProperty.priceOnRequest)}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                {config.whatsappConfirmed && config.whatsappUrl && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{landing.ctaText || config.ctaLabel}</span>
                  </a>
                )}
                {targetProperty && (
                  <Link
                    to={`/imovel/${targetProperty.slug}`}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-gray-300 bg-white text-xs font-bold uppercase tracking-wider text-[#1E242B]"
                  >
                    Ver ficha completa
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              {bannerUrl ? (
                <div className="rounded-3xl overflow-hidden border border-gray-200 aspect-[4/3] bg-white">
                  <img
                    src={bannerUrl}
                    alt={landing.headline}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <section className="py-16 max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl font-bold text-[#1E242B]">Detalhes da Oportunidade</h2>
            <p className="text-base text-gray-600 leading-relaxed whitespace-pre-line">
              {landing.description ||
                targetProperty?.description ||
                targetDev?.description ||
                ''}
            </p>
            {sortedPhotos.length > 1 && (
              <div className="grid grid-cols-2 gap-4 pt-4">
                {sortedPhotos.slice(0, 4).map((ph) => (
                  <div
                    key={ph.id}
                    className="rounded-2xl overflow-hidden border border-gray-200 aspect-[4/3]"
                  >
                    <img
                      src={ph.publicUrl || ph.originalUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <LeadForm
              propertyId={landing.targetId}
              propertyTitle={landing.headline}
              propertyCode={targetProperty?.code}
              defaultGoal="Agendar visita"
              defaultMessage={`Olá ${config.brokerName}, vi a página "${landing.headline}" e gostaria de mais informações.`}
              originPage={`/oferta/${landing.slug}`}
            />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
