import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, MessageCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { LeadForm } from '../components/LeadForm';
import { recordAnalyticsEvent } from '../services/dataService';
import { TEST_DEMO_DEVELOPMENTS } from '../config/demoCatalog';
import { buildWhatsappHref, formatCurrencyBRL, formatNumberBR } from '../utils/formatters';

export const DevelopmentDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { config, developments, loading } = useAppContext();

  const dev = useMemo(() => {
    const found = developments.find((d) => d.slug === slug);
    if (found) return found;
    if (developments.length === 0) {
      return TEST_DEMO_DEVELOPMENTS.find((d) => d.slug === slug) || null;
    }
    return null;
  }, [developments, slug]);

  const sortedPhotos = useMemo(() => {
    if (!dev) return [];
    return [...(dev.photos || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [dev]);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  useEffect(() => {
    if (dev) {
      document.title = `${dev.name} | ${config.brandName}`;
      recordAnalyticsEvent({
        type: 'page_view',
        path: `/empreendimento/${dev.slug}`,
        targetId: dev.id,
        targetType: 'empreendimento',
      });
    }
  }, [dev, config.brandName]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="max-w-[1280px] mx-auto px-4 pt-28 pb-20">
          <div className="h-96 rounded-3xl bg-[#F8F6F2] animate-pulse" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!dev) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <main className="flex-1 max-w-xl mx-auto px-4 pt-36 pb-24 text-center">
          <h1 className="text-3xl font-bold mb-3">Empreendimento indisponível</h1>
          <Link
            to="/"
            className="inline-block px-7 py-3 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider"
          >
            Voltar ao início
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const whatsappHref = buildWhatsappHref(config.whatsappUrl);

  return (
    <div className="min-h-screen bg-white text-[#1E242B]">
      <Header />
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-28 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-700 hover:border-[#B95636]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </Link>
          {config.whatsappConfirmed && config.whatsappUrl && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Receber book completo</span>
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-8">
            {dev.video?.url && (
              <div className="rounded-3xl overflow-hidden border border-gray-200 aspect-video bg-gray-100">
                <video src={dev.video.url} controls playsInline className="w-full h-full object-contain" />
              </div>
            )}

            {sortedPhotos.length > 0 && (
              <div>
                <div className="rounded-3xl overflow-hidden border border-gray-200 aspect-[16/10] bg-[#F8F6F2]">
                  <img
                    src={
                      sortedPhotos[activePhotoIdx]?.publicUrl ||
                      sortedPhotos[activePhotoIdx]?.originalUrl
                    }
                    alt={dev.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                {sortedPhotos.length > 1 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                    {sortedPhotos.map((ph, idx) => (
                      <button
                        key={ph.id}
                        type="button"
                        onClick={() => setActivePhotoIdx(idx)}
                        className={`shrink-0 w-24 h-16 rounded-2xl overflow-hidden border-2 cursor-pointer ${
                          idx === activePhotoIdx ? 'border-[#B95636]' : 'border-transparent'
                        }`}
                      >
                        <img
                          src={ph.publicUrl || ph.originalUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {dev.description && (
              <div className="rounded-3xl bg-[#F8F6F2] border border-gray-200 p-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
                  Sobre o Empreendimento
                </p>
                <div className="text-base text-gray-700 leading-relaxed whitespace-pre-line">
                  {dev.description}
                </div>
              </div>
            )}

            {dev.typologies && dev.typologies.length > 0 && (
              <div className="rounded-3xl bg-white border border-gray-200 p-7 overflow-x-auto">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-4">
                  Tipologias Disponíveis
                </p>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
                      <th className="py-3 pr-4">Planta</th>
                      <th className="py-3 pr-4">Quartos / Suítes</th>
                      <th className="py-3 pr-4">Área</th>
                      <th className="py-3">A partir de</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 tabular-nums">
                    {dev.typologies.map((typ) => (
                      <tr key={typ.id}>
                        <td className="py-3.5 pr-4 font-semibold">{typ.name}</td>
                        <td className="py-3.5 pr-4 text-gray-600">
                          {typ.bedrooms} qts · {typ.suites} suítes
                        </td>
                        <td className="py-3.5 pr-4 text-gray-600">
                          {formatNumberBR(typ.area)} m²
                        </td>
                        <td className="py-3.5 font-bold text-[#B95636]">
                          {formatCurrencyBRL(typ.startingPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {dev.floorplans && dev.floorplans.length > 0 && (
              <div className="rounded-3xl bg-white border border-gray-200 p-7 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-3">
                  Plantas
                </p>
                {dev.floorplans.map((fp) => (
                  <a
                    key={fp.id}
                    href={fp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-2xl bg-[#F8F6F2] text-sm font-semibold"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#B95636]" />
                      {fp.title}
                    </span>
                    <span className="text-xs text-[#B95636]">Abrir</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#F8F6F2] border border-gray-200 p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500 mb-2">
                {[dev.neighborhood, dev.city].filter(Boolean).join(' · ')}
              </p>
              <h1 className="text-3xl font-bold text-[#1E242B] mb-3">{dev.name}</h1>
              {dev.developer && (
                <p className="text-sm text-gray-600 mb-4">Incorporação: {dev.developer}</p>
              )}
              <p className="text-2xl font-extrabold text-[#B95636] tabular-nums mb-4">
                {dev.startingPrice
                  ? `A partir de ${formatCurrencyBRL(dev.startingPrice)}`
                  : 'Sob consulta'}
              </p>
              <div className="text-xs text-gray-600 space-y-1.5 border-t border-gray-200 pt-4">
                <p>
                  <strong>Status:</strong>{' '}
                  {dev.workStatus === 'lancamento'
                    ? 'Lançamento'
                    : dev.workStatus === 'em_obras'
                    ? 'Em obras'
                    : 'Pronto para morar'}
                </p>
                {dev.expectedDelivery && (
                  <p>
                    <strong>Entrega prevista:</strong> {dev.expectedDelivery}
                  </p>
                )}
              </div>
            </div>

            <LeadForm
              propertyId={dev.id}
              propertyTitle={dev.name}
              defaultGoal="Conhecer lançamento / empreendimento"
              defaultMessage={`Olá ${config.brokerName}, gostaria de receber informações e simulação do empreendimento "${dev.name}".`}
              originPage={`/empreendimento/${dev.slug}`}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
