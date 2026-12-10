import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

export const PrivacyPolicyPage: React.FC = () => {
  const { config } = useAppContext();

  return (
    <div className="min-h-screen bg-white text-[#1F2937]">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-[#B91C1C] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao site</span>
        </Link>

        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B91C1C] mb-2">
          LGPD · Privacidade e Transparência
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mb-6">Política de Privacidade</h1>

        <div className="space-y-5 text-sm sm:text-base text-gray-600 leading-relaxed">
          <p>
            A plataforma <strong>{config.brandName}</strong> ({config.brokerName}, {config.creci})
            trata os dados pessoais fornecidos voluntariamente nos formulários de contato em
            conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
          </p>
          <h2 className="text-lg font-bold text-[#1F2937] pt-2">1. Dados coletados e finalidade</h2>
          <p>
            Coletamos apenas nome completo, telefone/WhatsApp, e-mail (opcional) e mensagem para
            responder às solicitações de atendimento, agendamento de visitas e informações sobre
            imóveis ou empreendimentos.
          </p>
          <h2 className="text-lg font-bold text-[#1F2937] pt-2">2. Segurança e não compartilhamento</h2>
          <p>
            Os registros de leads são armazenados com acesso restrito exclusivo à administração da
            corretora, não sendo vendidos, cedidos ou expostos publicamente. Metadados de
            localização (EXIF/GPS) de fotografias publicadas são removidos antes da exibição.
          </p>
          <h2 className="text-lg font-bold text-[#1F2937] pt-2">
            3. Solicitação de acesso, correção ou exclusão
          </h2>
          <p>
            A qualquer momento você pode solicitar a atualização ou exclusão definitiva dos seus
            dados de contato entrando em contato diretamente pelos canais oficiais exibidos no site
            {config.publicEmail ? ` (${config.publicEmail})` : ''}.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};
