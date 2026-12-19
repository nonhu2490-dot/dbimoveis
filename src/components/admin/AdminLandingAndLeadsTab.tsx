import React, { useState } from 'react';
import { Copy, Download, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import {
  deleteLandingPage,
  deleteLead,
  saveLandingPage,
  updateLeadStatus,
} from '../../services/dataService';
import {
  Development,
  LandingPage,
  Lead,
  LeadStatus,
  Property,
} from '../../types/realestate';
import { generateId, slugify } from '../../utils/formatters';

export const AdminLandingPagesTab: React.FC<{
  landingPages: LandingPage[];
  properties: Property[];
  developments: Development[];
  onReload: () => Promise<void>;
}> = ({ landingPages, properties, developments, onReload }) => {
  const [editing, setEditing] = useState<LandingPage | null>(null);
  const [isNew, setIsNew] = useState(false);

  const publishedProps = properties.filter((p) => p.status === 'publicado');
  const publishedDevs = developments.filter((d) => d.status === 'publicado');

  const startFromTarget = () => {
    const firstProp = publishedProps[0];
    const firstDev = publishedDevs[0];
    const targetType = firstProp ? 'imovel' : 'empreendimento';
    const targetId = firstProp?.id || firstDev?.id || '';
    const headline = firstProp?.title || firstDev?.name || 'Apresentação Exclusiva';
    setEditing({
      id: generateId('lp'),
      slug: slugify(headline),
      targetType,
      targetId,
      headline,
      subheadline: '',
      description: firstProp?.description || firstDev?.description || '',
      ctaText: 'Agendar visita privada',
      status: 'rascunho',
    });
    setIsNew(true);
  };

  if (editing) {
    return (
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await saveLandingPage(
            { ...editing, slug: slugify(editing.slug || editing.headline) },
            isNew
          );
          await onReload();
          setEditing(null);
        }}
        className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <h2 className="text-lg font-bold">Landing Page (/oferta/{editing.slug})</h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="px-4 py-2 rounded-full border border-gray-200 text-xs font-semibold cursor-pointer"
          >
            Voltar
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Registro vinculado (publicado)
            </label>
            <select
              value={`${editing.targetType}:${editing.targetId}`}
              onChange={(e) => {
                const [tType, tId] = e.target.value.split(':');
                setEditing({
                  ...editing,
                  targetType: tType as 'imovel' | 'empreendimento',
                  targetId: tId,
                });
              }}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white"
            >
              {publishedProps.map((p) => (
                <option key={p.id} value={`imovel:${p.id}`}>
                  Imóvel: {p.title} ({p.code})
                </option>
              ))}
              {publishedDevs.map((d) => (
                <option key={d.id} value={`empreendimento:${d.id}`}>
                  Empreendimento: {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Slug da URL (/oferta/...)
            </label>
            <input
              required
              type="text"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-mono-code"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Título principal (Headline)
          </label>
          <input
            required
            type="text"
            value={editing.headline}
            onChange={(e) => setEditing({ ...editing, headline: e.target.value })}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Subtítulo
          </label>
          <input
            type="text"
            value={editing.subheadline || ''}
            onChange={(e) => setEditing({ ...editing, subheadline: e.target.value })}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Texto do botão principal
            </label>
            <input
              type="text"
              value={editing.ctaText || ''}
              onChange={(e) => setEditing({ ...editing, ctaText: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Status
            </label>
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as any })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="rascunho">Rascunho</option>
              <option value="publicado">Publicado</option>
              <option value="oculto">Despublicado</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-7 py-3 rounded-full bg-[#0B2545] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Salvar Landing Page
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Gere páginas dedicadas /oferta/[slug] a partir de imóveis ou empreendimentos publicados.
        </p>
        <button
          type="button"
          disabled={publishedProps.length === 0 && publishedDevs.length === 0}
          onClick={startFromTarget}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B2545] text-white text-xs font-bold uppercase tracking-wider disabled:opacity-40 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Landing Page</span>
        </button>
      </div>

      {landingPages.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center text-sm text-gray-500">
          Nenhuma landing page criada ainda. Publique ao menos um imóvel ou empreendimento para gerar sua primeira página de oferta.
        </div>
      ) : (
        <div className="space-y-3">
          {landingPages.map((lp) => (
            <div
              key={lp.id}
              className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-mono-code text-gray-500">
                  /oferta/{lp.slug} · <span className="uppercase font-bold">{lp.status}</span>
                </p>
                <h3 className="font-bold text-[#0F172A]">{lp.headline}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/oferta/${lp.slug}`);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-gray-200 text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(lp);
                    setIsNew(false);
                  }}
                  className="px-3.5 py-2 rounded-full border border-gray-200 text-xs font-semibold cursor-pointer"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    saveLandingPage(
                      { ...lp, status: lp.status === 'publicado' ? 'oculto' : 'publicado' },
                      false
                    ).then(onReload)
                  }
                  className="p-2 rounded-full border border-gray-200 cursor-pointer"
                >
                  {lp.status === 'publicado' ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Remover "${lp.headline}"?`)) {
                      await deleteLandingPage(lp);
                      await onReload();
                    }
                  }}
                  className="p-2 rounded-full border border-gray-200 text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminLeadsTab: React.FC<{
  leads: Lead[];
  onReload: () => Promise<void>;
}> = ({ leads, onReload }) => {
  const [filterStatus, setFilterStatus] = useState<'todos' | LeadStatus>('todos');
  const [search, setSearch] = useState('');

  const filtered = leads.filter((l) => {
    if (filterStatus !== 'todos' && l.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        l.name.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        (l.propertyTitle || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const exportCsv = () => {
    const header = ['Nome', 'Telefone', 'Email', 'Objetivo', 'Imovel', 'Origem', 'Status', 'Mensagem'];
    const rows = filtered.map((l) => [
      l.name,
      l.phone,
      l.email || '',
      l.goal,
      l.propertyTitle || '',
      l.originPage,
      l.status,
      (l.message || '').replace(/\n/g, ' '),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-marcio-venancio-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar lead..."
            className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold"
          >
            <option value="todos">Todos os status</option>
            <option value="novo">Novo</option>
            <option value="em_atendimento">Em atendimento</option>
            <option value="agendado">Agendado</option>
            <option value="convertido">Convertido</option>
            <option value="perdido">Perdido</option>
          </select>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exportar CSV</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center text-sm text-gray-500">
          Nenhum lead registrado ainda. Os envios de formulários públicos aparecerão aqui com privacidade garantida.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[#0F172A]">{lead.name}</h3>
                  <p className="text-xs text-gray-600">
                    {lead.phone} {lead.email ? `· ${lead.email}` : ''} · Origem: {lead.originPage}
                  </p>
                  {lead.propertyTitle && (
                    <p className="text-xs font-semibold text-[#0B2545] mt-1">
                      Interesse: {lead.propertyTitle} {lead.propertyCode ? `(${lead.propertyCode})` : ''}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={lead.status}
                    onChange={async (e) => {
                      await updateLeadStatus(lead.id, e.target.value as LeadStatus, lead.notes);
                      await onReload();
                    }}
                    className="rounded-full border border-gray-200 px-3 py-1.5 text-xs font-bold bg-[#F7F8FA]"
                  >
                    <option value="novo">Novo</option>
                    <option value="em_atendimento">Em atendimento</option>
                    <option value="agendado">Agendado</option>
                    <option value="convertido">Convertido</option>
                    <option value="perdido">Perdido</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm(`Excluir lead de ${lead.name}?`)) {
                        await deleteLead(lead.id);
                        await onReload();
                      }
                    }}
                    className="p-2 rounded-full border border-gray-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {lead.message && (
                <p className="text-xs text-gray-600 bg-[#F7F8FA] rounded-xl p-3">
                  {lead.message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
