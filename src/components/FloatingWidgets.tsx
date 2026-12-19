import React, { useEffect, useState } from 'react';
import { ArrowRight, Instagram, MessageCircle, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TEST_DEMO_PROPERTIES } from '../config/demoCatalog';
import { useAppContext } from '../context/AppContext';
import { recordAnalyticsEvent } from '../services/dataService';
import { buildWhatsappHref, formatCurrencyBRL } from '../utils/formatters';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
}

const ASSISTANT_NAME = 'Atendimento MV';
const ASSISTANT_ROLE = 'Márcio Venâncio · Corretor';
const ASSISTANT_AVATAR_URL = '/src/assets/images/broker_marcio_avatar.jpg';

export const FloatingWidgets: React.FC = () => {
  const { config, properties, developments } = useAppContext();
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Olá! Sou ${config.brokerName} (${config.creci}). Posso mostrar os lançamentos em ${config.cityRegion}, simular financiamento com entrada zero* ou enviar informações diretas no WhatsApp.`,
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
              text: `Olá! Sou ${config.brokerName} (${config.creci}). Posso mostrar os lançamentos em ${config.cityRegion}, simular financiamento com entrada zero* ou enviar informações diretas no WhatsApp.`,
            }
          : m
      )
    );
  }, [config.brokerName, config.cityRegion, config.creci]);

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const whatsappHref = buildWhatsappHref(
    config.whatsappUrl,
    `Olá ${config.brokerName}, vim pelo site e gostaria de encontrar meu imóvel em ${config.cityRegion}.`
  );

  const handleQuickPrompt = (key: 'portfolio' | 'financing' | 'creci' | 'instagram') => {
    let userText = '';
    let replyText = '';

    if (key === 'portfolio') {
      userText = 'Ver apartamentos e lançamentos';
      const list = properties.length > 0 ? properties : TEST_DEMO_PROPERTIES;
      const preview = list
        .slice(0, 4)
        .map((p) => `• ${p.title} (${formatCurrencyBRL(p.price, p.priceOnRequest)})`)
        .join('\n');
      replyText = `Confira as principais opções disponíveis em ${config.cityRegion}${
        developments.length ? ` e ${developments.length} empreendimento(s)` : ''
      }:\n${preview}`;
    } else if (key === 'financing') {
      userText = 'Entrada zero e financiamento?';
      replyText = `Trabalhamos com simulação personalizada, renda a partir de R$ 2.000, possibilidade de entrada zero*, subsídio até R$ 55 mil* e parcelamento da entrada até a entrega (conforme análise de crédito). Chame no WhatsApp para simular!`;
    } else if (key === 'creci') {
      userText = 'CRECI e contato direto';
      const extras = [
        config.publicPhone ? `WhatsApp/Tel: ${config.publicPhone}` : '',
        config.publicEmail ? `E-mail: ${config.publicEmail}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      replyText = `${config.brokerName} · ${config.creci} · Parceiro @casaparaibananeg.imobiliarios · ${config.cityRegion}.${
        extras ? ` ${extras}` : ''
      }`;
    } else {
      userText = 'Qual o Instagram oficial?';
      replyText = `Acompanhe as novidades no Instagram ${config.instagramHandle} (${config.instagramUrl}).`;
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: userText },
      { id: `a-${Date.now() + 1}`, sender: 'assistant', text: replyText },
    ]);
  };

  return (
    <>
      {chatOpen && (
        <div className="fixed bottom-16 sm:bottom-4 left-3 right-3 sm:left-4 sm:right-auto z-50 sm:w-96 rounded-3xl bg-white border border-gray-200 shadow-2xl overflow-hidden flex flex-col max-h-[75vh] sm:max-h-[480px]">
          <div className="px-5 py-4 bg-[#F7F8FA] border-b border-gray-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={ASSISTANT_AVATAR_URL}
                alt={config.brokerName}
                decoding="async"
                className="w-11 h-11 rounded-full object-cover object-top border border-[#C59B38]/60 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0F172A] leading-tight">
                  {ASSISTANT_NAME}
                </p>
                <p className="text-[11px] font-semibold text-[#0B2545] truncate">
                  {ASSISTANT_ROLE}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-gray-200/70 flex items-center justify-center text-gray-500 cursor-pointer shrink-0"
              aria-label="Fechar atendimento"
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
                    ? 'bg-[#F7F8FA] text-[#0F172A] mr-6'
                    : 'bg-[#0B2545] text-white ml-6'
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
                Ver lançamentos
              </button>
              <button
                type="button"
                onClick={() => handleQuickPrompt('financing')}
                className="px-2.5 py-2 rounded-xl bg-[#F7F8FA] hover:bg-gray-100 text-[11px] font-semibold text-gray-700 text-left cursor-pointer"
              >
                Entrada zero e crédito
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
                className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-full border border-gray-200 text-[11px] font-semibold text-gray-700 hover:border-[#0B2545] cursor-pointer"
              >
                <span>Formulário</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {!chatOpen && (
        <div className="fixed bottom-4 left-4 z-40 hidden sm:block">
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="group inline-flex items-center gap-3 pl-1.5 pr-4 py-1.5 rounded-full bg-white/95 border border-gray-200 shadow-[0_12px_32px_rgba(11,37,69,0.14)] hover:border-[#C59B38] transition cursor-pointer"
          >
            <img
              src={ASSISTANT_AVATAR_URL}
              alt={config.brokerName}
              loading="lazy"
              decoding="async"
              className="w-10 h-10 rounded-full object-cover object-top border border-[#C59B38]/60 shrink-0"
            />
            <div className="text-left leading-tight">
              <span className="block text-xs font-extrabold text-[#0F172A] group-hover:text-[#0B2545] transition-colors">
                {config.brokerName}
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Fale comigo agora
              </span>
            </div>
          </button>
        </div>
      )}

      <div className="fixed bottom-4 right-4 z-40 hidden sm:flex flex-col gap-2.5">
        {config.instagramUrl && (
          <a
            href={config.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram oficial"
            className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-lg flex items-center justify-center text-[#0F172A] hover:border-[#0B2545] hover:text-[#0B2545] transition"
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

      <div className="fixed bottom-3 left-3 right-3 z-40 flex sm:hidden items-center justify-between gap-2 pointer-events-none">
        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white border border-gray-200 shadow-lg text-left"
        >
          <img
            src={ASSISTANT_AVATAR_URL}
            alt={config.brokerName}
            loading="lazy"
            decoding="async"
            className="w-8 h-8 rounded-full object-cover object-top border border-[#C59B38]/60 shrink-0"
          />
          <span className="text-xs font-extrabold text-[#0F172A]">Atendimento</span>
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
