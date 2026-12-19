import React, { useState } from 'react';
import { Eye, EyeOff, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { deleteDevelopment, saveDevelopment } from '../../services/dataService';
import { uploadDirectToBlob } from '../../services/uploadService';
import { processPhotoWithWatermark } from '../../services/watermarkEngine';
import {
  Development,
  DevelopmentTypology,
  DevelopmentWorkStatus,
  PublishStatus,
  SiteConfig,
} from '../../types/realestate';
import { formatCurrencyBRL, generateId, slugify } from '../../utils/formatters';

interface Props {
  config: SiteConfig;
  developments: Development[];
  onReload: () => Promise<void>;
}

export const AdminDevelopmentsTab: React.FC<Props> = ({
  config,
  developments,
  onReload,
}) => {
  const [editing, setEditing] = useState<Development | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const startNew = () => {
    setEditing({
      id: generateId('dev'),
      slug: '',
      name: '',
      developer: '',
      city: 'Campina Grande',
      neighborhood: '',
      workStatus: 'lancamento',
      expectedDelivery: '',
      startingPrice: null,
      description: '',
      features: [],
      typologies: [],
      photos: [],
      video: null,
      floorplans: [],
      applyWatermark: true,
      featured: false,
      order: developments.length + 1,
      status: 'rascunho',
    });
    setIsNew(true);
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || !editing) return;
    setUploading(true);
    try {
      const nextPhotos = [...editing.photos];
      for (const file of Array.from(files)) {
        const processed = await processPhotoWithWatermark(file, file.name, {
          logoUrl: config.logoUrl,
          logoHasTransparency: config.logoHasTransparency,
          settings: config.watermark,
          applyWatermark: editing.applyWatermark,
        });
        const orig = await uploadDirectToBlob(file, `empreendimentos/${editing.id}/originais`);
        const pub = await uploadDirectToBlob(
          processed.publicFile,
          `empreendimentos/${editing.id}/publicas`
        );
        nextPhotos.push({
          id: generateId('dph'),
          originalUrl: orig.url,
          publicUrl: pub.url,
          watermarked: processed.watermarked,
          isCover: nextPhotos.length === 0,
          order: nextPhotos.length,
        });
      }
      setEditing({ ...editing, photos: nextPhotos });
    } finally {
      setUploading(false);
    }
  };

  const addTypology = () => {
    if (!editing) return;
    const item: DevelopmentTypology = {
      id: generateId('typ'),
      name: 'Planta Padrão',
      bedrooms: 3,
      suites: 1,
      area: 120,
      startingPrice: null,
    };
    setEditing({ ...editing, typologies: [...editing.typologies, item] });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await saveDevelopment(
        {
          ...editing,
          slug: editing.slug ? slugify(editing.slug) : slugify(editing.name),
        },
        isNew
      );
      await onReload();
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <h2 className="text-lg font-bold">
            {isNew ? 'Novo Empreendimento' : editing.name}
          </h2>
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
              Nome do empreendimento*
            </label>
            <input
              required
              type="text"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Construtora / Incorporadora
            </label>
            <input
              type="text"
              value={editing.developer || ''}
              onChange={(e) => setEditing({ ...editing, developer: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Cidade*
            </label>
            <input
              required
              type="text"
              value={editing.city}
              onChange={(e) => setEditing({ ...editing, city: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Bairro
            </label>
            <input
              type="text"
              value={editing.neighborhood || ''}
              onChange={(e) => setEditing({ ...editing, neighborhood: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Status da obra
            </label>
            <select
              value={editing.workStatus}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  workStatus: e.target.value as DevelopmentWorkStatus,
                })
              }
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="lancamento">Lançamento</option>
              <option value="em_obras">Em obras</option>
              <option value="pronto">Pronto</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Entrega prevista
            </label>
            <input
              type="text"
              value={editing.expectedDelivery || ''}
              onChange={(e) =>
                setEditing({ ...editing, expectedDelivery: e.target.value })
              }
              placeholder="Ex.: Dezembro/2027"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              A partir de (R$)
            </label>
            <input
              type="number"
              value={editing.startingPrice ?? ''}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  startingPrice: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Publicação
            </label>
            <select
              value={editing.status}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as PublishStatus })
              }
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white"
            >
              <option value="rascunho">Rascunho</option>
              <option value="publicado">Publicado</option>
              <option value="oculto">Oculto</option>
            </select>
          </div>
        </div>

        {/* Tipologias */}
        <div className="rounded-2xl bg-[#F7F8FA] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider">Tipologias</span>
            <button
              type="button"
              onClick={addTypology}
              className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-bold cursor-pointer"
            >
              + Tipologia
            </button>
          </div>
          {editing.typologies.map((t, idx) => (
            <div key={t.id} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
              <input
                type="text"
                value={t.name}
                onChange={(e) => {
                  const next = [...editing.typologies];
                  next[idx] = { ...t, name: e.target.value };
                  setEditing({ ...editing, typologies: next });
                }}
                placeholder="Nome"
                className="sm:col-span-2 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                value={t.bedrooms}
                onChange={(e) => {
                  const next = [...editing.typologies];
                  next[idx] = { ...t, bedrooms: Number(e.target.value) };
                  setEditing({ ...editing, typologies: next });
                }}
                placeholder="Quartos"
                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                value={t.area}
                onChange={(e) => {
                  const next = [...editing.typologies];
                  next[idx] = { ...t, area: Number(e.target.value) };
                  setEditing({ ...editing, typologies: next });
                }}
                placeholder="m²"
                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                value={t.startingPrice ?? ''}
                onChange={(e) => {
                  const next = [...editing.typologies];
                  next[idx] = {
                    ...t,
                    startingPrice: e.target.value ? Number(e.target.value) : null,
                  };
                  setEditing({ ...editing, typologies: next });
                }}
                placeholder="Valor"
                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    typologies: editing.typologies.filter((_, i) => i !== idx),
                  })
                }
                className="text-red-600 text-xs font-semibold cursor-pointer"
              >
                Remover
              </button>
            </div>
          ))}
        </div>

        {/* Fotos */}
        <div className="space-y-3">
          <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F7F8FA] border border-gray-200 text-xs font-bold cursor-pointer">
            <ImagePlus className="w-4 h-4 text-[#0B2545]" />
            <span>{uploading ? 'Enviando...' : 'Enviar fotos do empreendimento'}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handlePhotoUpload(e.target.files)}
            />
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {editing.photos.map((ph) => (
              <div key={ph.id} className="relative rounded-xl overflow-hidden border border-gray-200 aspect-square">
                <img src={ph.publicUrl} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Descrição</label>
          <textarea
            rows={4}
            value={editing.description || ''}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3 rounded-full bg-[#0B2545] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            {saving ? 'Salvando...' : 'Salvar Empreendimento'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B2545] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Empreendimento</span>
        </button>
      </div>

      {developments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center text-sm text-gray-500">
          Nenhum empreendimento cadastrado ainda.
        </div>
      ) : (
        <div className="space-y-3">
          {developments.map((dev) => (
            <div
              key={dev.id}
              className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">
                  {dev.status} · {dev.city}
                </p>
                <h3 className="font-bold text-[#0F172A]">{dev.name}</h3>
                <p className="text-xs font-bold text-[#0B2545]">
                  {dev.startingPrice
                    ? `A partir de ${formatCurrencyBRL(dev.startingPrice)}`
                    : 'Sob consulta'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(dev);
                    setIsNew(false);
                  }}
                  className="px-3.5 py-2 rounded-full border border-gray-200 text-xs font-semibold cursor-pointer"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    saveDevelopment(
                      {
                        ...dev,
                        status: dev.status === 'publicado' ? 'oculto' : 'publicado',
                      },
                      false
                    ).then(onReload)
                  }
                  className="p-2 rounded-full border border-gray-200 cursor-pointer"
                >
                  {dev.status === 'publicado' ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Remover "${dev.name}"?`)) {
                      await deleteDevelopment(dev);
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
