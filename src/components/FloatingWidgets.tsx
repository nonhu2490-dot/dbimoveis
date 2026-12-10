import React, { useEffect, useState } from 'react';
import { ArrowRight, Instagram, MessageCircle, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TEST_DEMO_PROPERTY } from '../config/demoCatalog';
import { useAppContext } from '../context/AppContext';
import { recordAnalyticsEvent } from '../services/dataService';
import { buildWhatsappHref, formatCurrencyBRL } from '../utils/formatters';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
}

const ASSISTANT_NAME = 'Helena';
const ASSISTANT_ROLE = 'Concierge Imobiliária';
const ASSISTANT_AVATAR_URL = '/src/assets/images/assistant_helena_avatar_1796934977357.jpg';

export const FloatingWidgets: React.FC = () => {
  const { config, properties, developments } = useAppContext();
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Olá! Sou a ${ASSISTANT_NAME}, da equipe ${config.brandName}. Posso apresentar nosso portfólio de ${config.specialty} em ${config.cityRegion} ou conectar você diretamente com a ${config.brokerName}.`,
    },
  ]);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome'
          ? {
              ...m,
              text: `Olá! Sou a ${ASSISTANT_NAME}, da equipe ${config.brandName}. Posso apresentar nosso portfólio de ${config.specialty} em ${config.cityRegion} ou conectar você diretamente com a ${config.brokerName}.`,
            }
          : m
      )
    );
  }, [config.brandName, config.brokerName, config.cityRegion, config.specialty]);

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const whatsappHref = buildWhatsappHref(config.whatsappUrl);

  const handleQuickPrompt = (key: 'portfolio' | 'visit' | 'creci' | 'instagram') => {
    let userText = '';
    let replyText = '';

    if (key === 'portfolio') {
      userText = 'Ver imóveis e fazendas disponíveis';
      if (properties.length === 0 && developments.length === 0) {
        replyText = `Estamos com um imóvel modelo de demonstração em Franca (${TEST_DEMO_PROPERTY.title}) para você testar toda a navegação. Para oportunidades exclusivas off-market em ${config.cityRegion}, fale direto com a ${config.brokerName} pelo WhatsApp.`;
      } else {
        const preview = properties
          .slice(0, 3)
          .map((p) => `• ${p.title} (${formatCurrencyBRL(p.price, p.priceOnRequest)})`)
          .join('\n');
        replyText = `Temos ${properties.length} imóvel(is) publicado(s) no momento${
          developments.length ? ` e ${developments.length} empreendimento(s)` : ''
        }:\n${preview}`;
      }
    } else if (key === 'visit') {
      userText = 'Como agendar uma visita?';
      replyText = `As visitas privadas são agendadas com hora marcada diretamente pelo WhatsApp oficial da ${config.brokerName} ou pelo formulário de atendimento abaixo.`;
    } else if (key === 'creci') {
      userText = 'CRECI e dados de contato';
      const extras = [
        config.publicPhone ? `Telefone: ${config.publicPhone}` : '',
        config.publicEmail ? `E-mail: ${config.publicEmail}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      replyText = `${config.brokerName} · ${config.creci} · Atendimento em ${config.cityRegion}.${
        extras ? ` ${extras}` : ''
      }`;
    } else {
      userText = 'Qual o Instagram oficial?';
      replyText = `Nosso perfil oficial no Instagram é ${config.instagramHandle} (${config.instagramUrl}).`;
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: userText },
      { id: `a-${Date.now() + 1}`, sender: 'assistant', text: replyText },
    ]);
  };

  return (
    <>
      {/* Painel de atendimento da Helena (responsivo mobile + desktop) */}
      {chatOpen && (
        <div className="fixed bottom-16 sm:bottom-4 left-3 right-3 sm:left-4 sm:right-auto z-50 sm:w-96 rounded-3xl bg-white border border-gray-200 shadow-2xl overflow-hidden flex flex-col max-h-[75vh] sm:max-h-[480px]">
          <div className="px-5 py-4 bg-[#F7F8FA] border-b border-gray-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={ASSISTANT_AVATAR_URL}
                alt={ASSISTANT_NAME}
                decoding="async"
                className="w-11 h-11 rounded-full object-cover object-top border border-gray-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#1F2937] leading-tight">
                  {ASSISTANT_NAME}
                </p>
                <p className="text-[11px] font-semibold text-[#B91C1C] truncate">
                  {ASSISTANT_ROLE} · {config.brandName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-gray-200/70 flex items-center justify-center text-gray-500 cursor-pointer shrink-0"
              aria-label={`Fechar atendimento com ${ASSISTANT_NAME}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 overflow-y-auto space-y-3 flex-1 text-xs leading-relaxed">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-2xl whitespace-pre-line ${
                  m.sender === 'assistant'
                    ? 'bg-[#F7F8FA] text-[#1F2937] mr-6'
                    : 'bg-[#B91C1C] text-white ml-6'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-gray-100 space-y-2 bg-white">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickPrompt('portfolio')}
                className="px-2.5 py-2 rounded-xl bg-[#F7F8FA] hover:bg-gray-100 text-[11px] font-semibold text-gray-700 text-left cursor-pointer"
              >
                Imóveis e fazendas
              </button>
              <button
                type="button"
                onClick={() => handleQuickPrompt('visit')}
                className="px-2.5 py-2 rounded-xl bg-[#F7F8FA] hover:bg-gray-100 text-[11px] font-semibold text-gray-700 text-left cursor-pointer"
              >
                Agendar visita
              </button>
              <button
                type="button"
                onClick={() => handleQuickPrompt('creci')}
                className="px-2.5 py-2 rounded-xl bg-[#F7F8FA] hover:bg-gray-100 text-[11px] font-semibold text-gray-700 text-left cursor-pointer"
              >
                CRECI e contato
              </button>
              <button
                type="button"
                onClick={() => handleQuickPrompt('instagram')}
                className="px-2.5 py-2 rounded-xl bg-[#F7F8FA] hover:bg-gray-100 text-[11px] font-semibold text-gray-700 text-left cursor-pointer"
              >
                Instagram oficial
              </button>
            </div>
            <div className="flex items-center gap-2 pt-1">
              {config.whatsappConfirmed && config.whatsappUrl && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#16A34A] text-white text-[11px] font-bold uppercase tracking-wider hover:bg-[#15803D] transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setChatOpen(false);
                  navigate('/');
                  setTimeout(() => {
                    document.getElementById('atendimento')?.scrollIntoView({ behavior: 'smooth' });
                  }, 120);
                }}
                className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-full border border-gray-200 text-[11px] font-semibold text-gray-700 hover:border-[#B91C1C] cursor-pointer"
              >
                <span>Formulário</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop inferior esquerdo: Botão flutuante da Helena */}
      {!chatOpen && (
        <div className="fixed bottom-4 left-4 z-40 hidden sm:block">
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="group inline-flex items-center gap-3 pl-1.5 pr-4 py-1.5 rounded-full bg-white/95 border border-gray-200 shadow-[0_12px_32px_rgba(15,23,42,0.12)] hover:border-[#B91C1C] transition cursor-pointer"
          >
            <img
              src={ASSISTANT_AVATAR_URL}
              alt={`${ASSISTANT_NAME} — ${ASSISTANT_ROLE}`}
              loading="lazy"
              decoding="async"
              className="w-10 h-10 rounded-full object-cover object-top border border-gray-200 shrink-0"
            />
            <div className="text-left leading-tight">
              <span className="block text-xs font-extrabold text-[#1F2937] group-hover:text-[#B91C1C] transition-colors">
                {ASSISTANT_NAME}
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                {ASSISTANT_ROLE}
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Desktop inferior direito: Instagram + WhatsApp */}
      <div className="fixed bottom-4 right-4 z-40 hidden sm:flex flex-col gap-2.5">
        {config.instagramUrl && (
          <a
            href={config.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram oficial"
            className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-lg flex items-center justify-center text-[#1F2937] hover:border-[#B91C1C] hover:text-[#B91C1C] transition"
          >
            <Instagram className="w-5 h-5" />
          </a>
        )}
        {config.whatsappConfirmed && config.whatsappUrl && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              recordAnalyticsEvent({
                type: 'whatsapp_click',
                path: location.pathname,
                targetType: 'floating_button',
              })
            }
            aria-label="WhatsApp oficial"
            className="w-12 h-12 rounded-full bg-[#16A34A] shadow-lg flex items-center justify-center text-white hover:bg-[#15803D] transition"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
        )}
      </div>

      {/* Mobile (< 640px): Barra compacta responsiva com Helena + WhatsApp */}
      <div className="fixed bottom-3 left-3 right-3 z-40 flex sm:hidden items-center justify-between gap-2 pointer-events-none">
        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white border border-gray-200 shadow-lg text-left"
        >
          <img
            src={ASSISTANT_AVATAR_URL}
            alt={ASSISTANT_NAME}
            loading="lazy"
            decoding="async"
            className="w-8 h-8 rounded-full object-cover object-top border border-gray-200 shrink-0"
          />
          <span className="text-xs font-extrabold text-[#1F2937]">{ASSISTANT_NAME}</span>
        </button>

        {config.whatsappConfirmed && config.whatsappUrl && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              recordAnalyticsEvent({
                type: 'whatsapp_click',
                path: location.pathname,
                targetType: 'mobile_floating_button',
              })
            }
            className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#16A34A] text-white text-xs font-bold uppercase tracking-wider shadow-lg"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
        )}
      </div>
    </>
  );
};
