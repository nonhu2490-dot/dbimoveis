import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { recordAnalyticsEvent } from '../services/dataService';
import { buildWhatsappHref } from '../utils/formatters';

export const Footer: React.FC = () => {
  const { config } = useAppContext();
  const year = new Date().getFullYear();
  const whatsappHref = buildWhatsappHref(
    config.whatsappUrl,
    `Olá ${config.brokerName}, vim pelo site e gostaria de mais informações sobre investimentos imobiliários em ${config.cityRegion}.`
  );

  return (
    <footer className="bg-white border-t border-gray-200 text-[#1E242B]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              {config.logoUrl ? (
                <span className="w-11 h-11 rounded-xl bg-[#1E242B] border border-[#E5A93C]/45 flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={config.logoUrl}
                    alt={config.brandName}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 object-contain"
                  />
                </span>
              ) : (
                <span className="w-10 h-10 rounded-xl border border-[#E5A93C]/50 bg-[#1E242B] flex items-center justify-center text-xs font-extrabold text-[#E5A93C]">
                  LM
                </span>
              )}
              <div>
                <p className="font-bold text-base text-[#1E242B]">{config.brandName}</p>
                <p className="text-xs text-gray-500">Estrategista de Ciclo Imobiliário · Consultoria para Investidores</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-2">
              {config.phrase1} · {config.cityRegion}
            </p>
            <p className="text-xs font-semibold text-[#15803D] mb-2">
              Aberta 24 horas · Atendimento consultivo direto
            </p>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B95636]">
              {config.creci} · Luciana Moreno Investimentos
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-400 mb-4">
              Contato Direto
            </p>
            <div className="space-y-3 text-sm text-gray-600">
              {config.whatsappConfirmed && config.whatsappUrl && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    recordAnalyticsEvent({
                      type: 'whatsapp_click',
                      path: window.location.pathname,
                      targetType: 'footer',
                    })
                  }
                  className="flex items-center gap-2.5 text-[#15803D] font-semibold hover:underline"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp · {config.publicPhone || 'Atendimento Direto'}</span>
                </a>
              )}

              {config.instagramUrl && (
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-[#B95636] transition"
                >
                  <Instagram className="w-4 h-4 shrink-0" />
                  <span>Instagram {config.instagramHandle}</span>
                </a>
              )}

              {config.publicPhone && (
                <a
                  href={`tel:${config.publicPhone.replace(/[^\d+]/g, '')}`}
                  className="flex items-center gap-2.5 hover:text-[#B95636] transition"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{config.publicPhone}</span>
                </a>
              )}

              {config.publicEmail && (
                <a
                  href={`mailto:${config.publicEmail}`}
                  className="flex items-center gap-2.5 hover:text-[#B95636] transition"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>{config.publicEmail}</span>
                </a>
              )}

              {config.officeAddress && (
                <p className="flex items-start gap-2.5 text-gray-600">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{config.officeAddress}</span>
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-400 mb-4">
              Navegação
            </p>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-gray-600">
              <a href="/#acervo" className="hover:text-[#B95636] transition">
                Oportunidades
              </a>
              <a href="/#empreendimentos" className="hover:text-[#B95636] transition">
                Regiões
              </a>
              <a href="/#assessoria" className="hover:text-[#B95636] transition">
                Consultoria
              </a>
              <a href="/#sobre" className="hover:text-[#B95636] transition">
                Sobre a Corretora
              </a>
              <a href="/#atendimento" className="hover:text-[#B95636] transition">
                Atendimento
              </a>
              <Link to="/privacidade" className="hover:text-[#B95636] transition flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Privacidade (LGPD)</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 bg-[#F8F6F2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 pb-24 lg:pb-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>
            © {year} {config.brandName}. {config.phrase1}.
          </p>
          <div className="flex items-center gap-5">
            <span>{config.creci}</span>
            <Link
              to="/admin"
              className="font-semibold uppercase tracking-[0.14em] text-gray-400 hover:text-[#B95636] transition"
            >
              Painel Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
