import React, { useEffect, useState } from 'react';
import { Calendar, Menu, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { recordAnalyticsEvent } from '../services/dataService';
import { buildWhatsappHref } from '../utils/formatters';

const NAV_ITEMS = [
  { label: 'Comprar', target: 'acervo' },
  { label: 'Empreendimentos', target: 'empreendimentos' },
  { label: 'Assessoria', target: 'assessoria' },
  { label: 'Sobre', target: 'sobre' },
  { label: 'Atendimento', target: 'atendimento' },
];

export const Header: React.FC = () => {
  const { config } = useAppContext();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('acervo');
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      if (location.pathname === '/') {
        for (const item of [...NAV_ITEMS].reverse()) {
          const el = document.getElementById(item.target);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= 180) {
              setActiveSection(item.target);
              break;
            }
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const handleNavClick = (target: string) => {
    setMobileOpen(false);
    setActiveSection(target);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
  };

  const whatsappHref = buildWhatsappHref(config.whatsappUrl);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-20 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/92 backdrop-blur-md border-gray-200 shadow-xs'
            : 'bg-white/85 backdrop-blur-sm border-gray-100'
        }`}
      >
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zona 1: Marca (1 linha, limpa) */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B91C1C] rounded-lg"
          >
            {config.logoUrl ? (
              <img
                src={config.logoUrl}
                alt={config.brandName}
                referrerPolicy="no-referrer"
                className="h-9 w-auto object-contain max-w-[140px]"
              />
            ) : (
              <span className="w-9 h-9 rounded-xl border border-gray-200 bg-[#F7F8FA] flex items-center justify-center text-xs font-bold tracking-tight text-[#B91C1C]">
                DB
              </span>
            )}
            <span className="font-heading text-base sm:text-lg font-bold tracking-tight text-[#1F2937] whitespace-nowrap shrink-0">
              {config.brandName}
            </span>
          </a>

          {/* Zona 2: Links de navegação em linha única */}
          <nav
            className="hidden lg:flex items-center gap-7"
            aria-label="Navegação principal"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === '/' && activeSection === item.target;
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => handleNavClick(item.target)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#B91C1C]'
                      : 'text-gray-600 hover:text-[#1F2937]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#B91C1C] transition-transform duration-300 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zona 3: 1 CTA primário */}
          <div className="flex items-center gap-3 shrink-0">
            {config.whatsappConfirmed && config.whatsappUrl ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordAnalyticsEvent({
                    type: 'whatsapp_click',
                    path: location.pathname,
                    targetType: 'header_cta',
                  })
                }
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-[#B91C1C] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#991B1B] transition whitespace-nowrap shrink-0 min-h-[42px]"
              >
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Agendar Visita</span>
                <span className="sm:hidden">Agendar</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => handleNavClick('atendimento')}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-[#B91C1C] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#991B1B] transition whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Agendar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-11 h-11 rounded-full border border-gray-200 flex items-center justify-center text-gray-700 hover:border-gray-300 cursor-pointer"
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu Mobile Claro */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 pt-20 bg-white lg:hidden overflow-y-auto">
          <div className="p-6 flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavClick(item.target)}
                className="w-full text-left py-4 px-4 rounded-2xl text-base font-semibold text-[#1F2937] hover:bg-[#F7F8FA] border-b border-gray-100 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
