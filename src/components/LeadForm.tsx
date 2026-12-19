import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { createPublicLead } from '../services/dataService';

interface LeadFormProps {
  propertyId?: string;
  propertyTitle?: string;
  propertyCode?: string;
  defaultGoal?: string;
  defaultMessage?: string;
  originPage?: string;
}

const GOALS = [
  'Agendar visita',
  'Comprar',
  'Alugar',
  'Investir',
  'Anunciar / Vender imóvel',
  'Conhecer lançamento / empreendimento',
  'Simular financiamento',
  'Solicitar informações',
];

export const LeadForm: React.FC<LeadFormProps> = ({
  propertyId,
  propertyTitle,
  propertyCode,
  defaultGoal = 'Agendar visita',
  defaultMessage = '',
  originPage,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [goal, setGoal] = useState(defaultGoal);
  const [message, setMessage] = useState(defaultMessage);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (defaultMessage) {
      setMessage(defaultMessage);
    }
  }, [defaultMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (honeypot) return; // anti-spam trap

    if (name.trim().length < 2) {
      setErrorMsg('Informe seu nome completo.');
      return;
    }
    if (phone.trim().length < 6) {
      setErrorMsg('Informe um telefone ou WhatsApp válido.');
      return;
    }
    if (!consent) {
      setErrorMsg('Confirme a Política de Privacidade (LGPD) para enviar.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await createPublicLead({
        name,
        phone,
        email: email || undefined,
        goal,
        message: message || undefined,
        propertyId,
        propertyTitle,
        propertyCode,
        originPage: originPage || window.location.pathname,
        consentLgpd: true,
      });
      setSuccessId(id);
      setName('');
      setPhone('');
      setEmail('');
      setConsent(false);
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Não foi possível enviar sua solicitação no momento. Tente novamente ou chame no WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successId) {
    return (
      <div className="rounded-3xl bg-[#FAF8F3] border border-[#E7DFCE] p-8 text-center">
        <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto mb-3" />
        <h3 className="text-xl font-bold text-[#0F172A] mb-2">
          Solicitação registrada com sucesso
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          Márcio Venâncio recebeu seus dados e retornará em breve pelo WhatsApp ou telefone.
        </p>
        <button
          type="button"
          onClick={() => setSuccessId(null)}
          className="px-6 py-2.5 rounded-full border border-gray-300 bg-white text-xs font-semibold uppercase tracking-wider text-gray-700 hover:border-[#0B2545] hover:text-[#0B2545] transition cursor-pointer"
        >
          Enviar nova mensagem
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-[#FAF8F3] border border-[#EAE2D3] p-6 sm:p-8 space-y-4"
    >
      {/* Honeypot anti-spam */}
      <input
        type="text"
        name="website_company"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-600 mb-1.5">
          Nome completo*
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome"
          className="w-full rounded-2xl bg-white border border-gray-200 px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:border-[#0B2545]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-600 mb-1.5">
            Telefone / WhatsApp*
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(83) 99655-8962"
            className="w-full rounded-2xl bg-white border border-gray-200 px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:border-[#0B2545]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-600 mb-1.5">
            E-mail
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className="w-full rounded-2xl bg-white border border-gray-200 px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:border-[#0B2545]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-600 mb-1.5">
          Objetivo
        </label>
        <select
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          className="w-full rounded-2xl bg-white border border-gray-200 px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:border-[#0B2545]"
        >
          {GOALS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-600 mb-1.5">
          Mensagem
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Conte o perfil de imóvel ou faixa de renda/financiamento desejada..."
          className="w-full rounded-2xl bg-white border border-gray-200 px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:border-[#0B2545] resize-none"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 rounded border-gray-300 text-[#0B2545] focus:ring-[#0B2545]"
        />
        <span>
          Concordo com o tratamento dos meus dados exclusivamente para atendimento imobiliário, conforme a{' '}
          <Link to="/privacidade" className="text-[#0B2545] underline">
            Política de Privacidade (LGPD)
          </Link>
          .
        </span>
      </label>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-4 px-6 rounded-full bg-[#0B2545] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#061830] transition disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Send className="w-3.5 h-3.5" />
        <span>{submitting ? 'Enviando...' : 'Enviar solicitação'}</span>
      </button>
    </form>
  );
};
