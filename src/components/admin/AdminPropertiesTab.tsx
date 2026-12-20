import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FileText,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import { getAdminSessionToken } from '../../lib/adminSession';
import { deleteProperty, saveProperty } from '../../services/dataService';
import { deleteBlobUrls, uploadDirectToBlob } from '../../services/uploadService';
import { processPhotoWithWatermark, readVideoDuration } from '../../services/watermarkEngine';
import {
  PhotoAsset,
  Property,
  PropertyCategory,
  PropertyPurpose,
  PublishStatus,
  SiteConfig,
} from '../../types/realestate';
import {
  CATEGORY_LABELS,
  formatAdminError,
  formatCurrencyBRL,
  formatDuration,
  generateId,
  isRuralCategory,
  PURPOSE_LABELS,
  slugify,
} from '../../utils/formatters';

interface AdminPropertiesTabProps {
  config: SiteConfig;
  properties: Property[];
  onReload: () => Promise<void>;
}

function createEmptyProperty(order: number): Property {
  return {
    id: generateId('prop'),
    slug: '',
    code: `LM-${100 + order}`,
    title: '',
    purpose: 'venda',
    category: 'apartamento',
    price: null,
    priceOnRequest: false,
    city: 'Itapema',
    neighborhood: '',
    region: '',
    address: '',
    showAddressPublic: false,
    builtArea: null,
    totalArea: null,
    hectares: null,
    alqueires: null,
    bedrooms: null,
    suites: null,
    bathrooms: null,
    parkingSpaces: null,
    condoFee: null,
    iptu: null,
    ruralDetails: {},
    description: '',
    features: [],
    photos: [],
    video: null,
    tour360Url: '',
    model3dUrl: '',
    floorplans: [],
    applyWatermark: configDefaultWatermark(),
    featured: false,
    order,
    status: 'publicado',
  };
}

function configDefaultWatermark(): boolean {
  return true;
}

export const AdminPropertiesTab: React.FC<AdminPropertiesTabProps> = ({
  config,
  properties,
  onReload,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | PublishStatus>('todos');
  const [editing, setEditing] = useState<Property | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [featureInput, setFeatureInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    active: boolean;
    label: string;
    progress: number;
  }>({ active: false, label: '', progress: 0 });
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [comparePhoto, setComparePhoto] = useState<PhotoAsset | null>(null);

  const filtered = properties.filter((p) => {
    if (statusFilter !== 'todos' && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        (p.neighborhood || '').toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handlePhotoFiles = async (files: FileList | null) => {
    if (!files || !files.length || !editing) return;
    setMessage(null);
    const list = Array.from(files);
    const addedPhotos: PhotoAsset[] = [];
    const errors: string[] = [];

    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      try {
        setUploadStatus({
          active: true,
          label: `Processando foto ${i + 1} de ${list.length}: ${file.name}`,
          progress: Math.round(((i + 0.2) / list.length) * 100),
        });

        const processed = await processPhotoWithWatermark(file, file.name, {
          logoUrl: config.logoUrl,
          logoHasTransparency: config.logoHasTransparency,
          settings: config.watermark,
          applyWatermark: editing.applyWatermark,
        });

        setUploadStatus({
          active: true,
          label: `Enviando original e pública (${i + 1}/${list.length})...`,
          progress: Math.round(((i + 0.5) / list.length) * 100),
        });

        const origUpload = await uploadDirectToBlob(file, `imoveis/${editing.id}/originais`, {
          maxBytes: 25 * 1024 * 1024,
        });

        const pubUpload = await uploadDirectToBlob(
          processed.publicFile,
          `imoveis/${editing.id}/publicas`,
          {
            maxBytes: 25 * 1024 * 1024,
            onProgress: (p) => {
              setUploadStatus({
                active: true,
                label: `Enviando foto ${i + 1}/${list.length} (${p.percentage}%)`,
                progress: Math.round(((i + p.percentage / 100) / list.length) * 100),
              });
            },
          }
        );

        addedPhotos.push({
          id: generateId('ph'),
          originalUrl: origUpload.url,
          publicUrl: pubUpload.url,
          watermarked: processed.watermarked,
          isCover: editing.photos.length === 0 && addedPhotos.length === 0,
          order: editing.photos.length + addedPhotos.length,
          width: processed.width,
          height: processed.height,
          sizeBytes: processed.publicBlob.size,
          watermarkMeta: processed.watermarked
            ? {
                position: config.watermark.position,
                opacity: config.watermark.opacity,
                sizePercent: config.watermark.sizePercent,
                marginPercent: config.watermark.marginPercent,
                shadow: config.watermark.shadow,
                processedAt: new Date().toISOString(),
              }
            : undefined,
        });
      } catch (err: any) {
        errors.push(`${file.name}: ${err?.message || 'Erro ao enviar'}`);
      }
    }

    setUploadStatus({ active: false, label: '', progress: 0 });
    if (addedPhotos.length > 0) {
      setEditing((prev) =>
        prev ? { ...prev, photos: [...prev.photos, ...addedPhotos] } : prev
      );
    }
    if (errors.length > 0) {
      setMessage({ type: 'err', text: errors.join(' | ') });
    } else if (addedPhotos.length > 0) {
      const noLogoNotice =
        editing.applyWatermark && (!config.logoUrl || !config.logoHasTransparency)
          ? ' (Sem marca d’água: configure uma logo transparente em Configurações.)'
          : '';
      setMessage({
        type: 'ok',
        text: `${addedPhotos.length} foto(s) enviada(s) com original preservado.${noLogoNotice}`,
      });
    }
  };

  const handleTogglePhotoWatermark = async (photo: PhotoAsset, targetApply: boolean) => {
    if (!editing) return;
    setMessage(null);
    try {
      setUploadStatus({
        active: true,
        label: targetApply
          ? 'Reaplicando marca d’água a partir do original...'
          : 'Restaurando versão limpa a partir do original...',
        progress: 35,
      });

      const processed = await processPhotoWithWatermark(
        photo.originalUrl,
        `${photo.id}.jpg`,
        {
          logoUrl: config.logoUrl,
          logoHasTransparency: config.logoHasTransparency,
          settings: config.watermark,
          applyWatermark: targetApply,
        }
      );

      const pubUpload = await uploadDirectToBlob(
        processed.publicFile,
        `imoveis/${editing.id}/publicas`,
        { maxBytes: 25 * 1024 * 1024 }
      );

      setEditing((prev) =>
        prev
          ? {
              ...prev,
              photos: prev.photos.map((p) =>
                p.id === photo.id
                  ? {
                      ...p,
                      publicUrl: pubUpload.url,
                      watermarked: processed.watermarked,
                      watermarkMeta: processed.watermarked
                        ? {
                            position: config.watermark.position,
                            opacity: config.watermark.opacity,
                            sizePercent: config.watermark.sizePercent,
                            marginPercent: config.watermark.marginPercent,
                            shadow: config.watermark.shadow,
                            processedAt: new Date().toISOString(),
                          }
                        : undefined,
                    }
                  : p
              ),
            }
          : prev
      );
      setMessage({
        type: 'ok',
        text: targetApply
          ? 'Marca d’água reaplicada a partir do original.'
          : 'Marca removida da versão pública; original preservado.',
      });
    } catch (err: any) {
      setMessage({
        type: 'err',
        text: err?.message || 'Erro ao reprocessar foto.',
      });
    } finally {
      setUploadStatus({ active: false, label: '', progress: 0 });
    }
  };

  const handleVideoFile = async (file: File | null) => {
    if (!file || !editing) return;
    setMessage(null);
    try {
      setUploadStatus({
        active: true,
        label: `Lendo duração e enviando vídeo (${(file.size / (1024 * 1024)).toFixed(1)} MB)...`,
        progress: 5,
      });
      const durationSeconds = await readVideoDuration(file);
      const uploaded = await uploadDirectToBlob(file, `imoveis/${editing.id}/videos`, {
        maxBytes: 500 * 1024 * 1024,
        multipart: true,
        onProgress: (p) => {
          setUploadStatus({
            active: true,
            label: `Enviando vídeo direto ao Blob: ${p.percentage}%`,
            progress: p.percentage,
          });
        },
      });
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              video: {
                url: uploaded.url,
                durationSeconds,
                fileName: file.name,
                sizeBytes: file.size,
                overlayWatermark: true,
                isAiGenerated: false,
                isIllustrative: false,
              },
            }
          : prev
      );
      setMessage({ type: 'ok', text: 'Vídeo enviado diretamente ao Blob com sucesso!' });
    } catch (err: any) {
      setMessage({ type: 'err', text: err?.message || 'Falha no upload do vídeo.' });
    } finally {
      setUploadStatus({ active: false, label: '', progress: 0 });
    }
  };

  const handleAiAnalyze = async () => {
    if (!editing || editing.photos.length === 0) {
      setMessage({ type: 'err', text: 'Envie ao menos uma foto antes de usar análise por IA.' });
      return;
    }
    setAiLoading(true);
    setMessage(null);
    try {
      const token = (await auth.currentUser?.getIdToken()) || getAdminSessionToken();
      const resp = await fetch('/api/ai-analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          imageUrls: editing.photos.slice(0, 4).map((p) => p.publicUrl || p.originalUrl),
          context: {
            category: editing.category,
            purpose: editing.purpose,
            city: editing.city,
            neighborhood: editing.neighborhood,
            builtArea: editing.builtArea,
            hectares: editing.hectares,
            bedrooms: editing.bedrooms,
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setMessage({ type: 'err', text: data.error || 'Análise por IA indisponível.' });
        return;
      }

      const sug = data.suggestion || {};
      setEditing((prev) => {
        if (!prev) return prev;
        const nextPhotos = prev.photos.map((ph, idx) => ({
          ...ph,
          roomLabel: sug.roomClassifications?.[idx] || ph.roomLabel,
        }));
        return {
          ...prev,
          title: prev.title || sug.suggestedTitle || prev.title,
          description: sug.suggestedDescription || prev.description,
          photos: nextPhotos,
        };
      });
      setMessage({
        type: 'ok',
        text: 'Sugestão de IA aplicada como rascunho editável. Revise antes de publicar.',
      });
    } catch (err: any) {
      setMessage({ type: 'err', text: err?.message || 'Erro ao consultar análise por IA.' });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.title.trim().length < 3) {
      setMessage({ type: 'err', text: 'Informe um título para o imóvel.' });
      return;
    }
    if (editing.city.trim().length < 2) {
      setMessage({ type: 'err', text: 'Informe a cidade.' });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const finalSlug = editing.slug.trim()
        ? slugify(editing.slug)
        : slugify(`${editing.title}-${editing.code}`);
      const payload: Property = {
        ...editing,
        slug: finalSlug,
        photos: editing.photos.map((p, idx) => ({ ...p, order: idx })),
      };
      await saveProperty(payload, isNew);
      await onReload();
      setEditing(null);
      setIsNew(false);
      setMessage({ type: 'ok', text: 'Imóvel salvo e sincronizado com o site.' });
    } catch (err: any) {
      setMessage({ type: 'err', text: formatAdminError(err, 'Erro ao salvar imóvel.') });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (prop: Property, status: PublishStatus) => {
    try {
      await saveProperty({ ...prop, status }, false);
      await onReload();
    } catch (err: any) {
      setMessage({ type: 'err', text: formatAdminError(err, 'Erro ao atualizar status.') });
    }
  };

  const handleQuickDelete = async (prop: Property) => {
    if (!window.confirm(`Remover definitivamente "${prop.title}"?`)) return;
    const urlsToClean: string[] = [];
    for (const ph of prop.photos || []) {
      if (ph.originalUrl) urlsToClean.push(ph.originalUrl);
      if (ph.publicUrl) urlsToClean.push(ph.publicUrl);
    }
    if (prop.video?.url) urlsToClean.push(prop.video.url);
    await deleteProperty(prop);
    await deleteBlobUrls(urlsToClean);
    await onReload();
  };

  if (editing) {
    const rural = isRuralCategory(editing.category);
    return (
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B95636]">
              {isNew ? 'Novo Cadastro' : `Editando · ${editing.code}`}
            </p>
            <h2 className="text-xl font-bold text-[#1E242B]">
              {editing.title || 'Novo Imóvel'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setIsNew(false);
            }}
            className="px-4 py-2 rounded-full border border-gray-200 text-xs font-semibold text-gray-600 cursor-pointer"
          >
            Voltar à lista
          </button>
        </div>

        {message && (
          <div
            className={`p-4 rounded-2xl text-xs font-medium ${
              message.type === 'err'
                ? 'bg-red-50 border border-red-200 text-red-700'
                : 'bg-green-50 border border-green-200 text-green-800'
            }`}
          >
            {message.text}
          </div>
        )}

        {uploadStatus.active && (
          <div className="p-4 rounded-2xl bg-[#F8F6F2] border border-gray-200">
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#B95636]" />
                {uploadStatus.label}
              </span>
              <span className="tabular-nums">{uploadStatus.progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full bg-[#B95636] transition-all"
                style={{ width: `${uploadStatus.progress}%` }}
              />
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Título comercial*
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Ex.: Residência contemporânea no Condomínio Villa"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Código*
              </label>
              <input
                type="text"
                required
                value={editing.code}
                onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-mono-code"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Finalidade
              </label>
              <select
                value={editing.purpose}
                onChange={(e) =>
                  setEditing({ ...editing, purpose: e.target.value as PropertyPurpose })
                }
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white"
              >
                {(Object.keys(PURPOSE_LABELS) as PropertyPurpose[]).map((p) => (
                  <option key={p} value={p}>
                    {PURPOSE_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Tipo (Urbano / Rural)
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as PropertyCategory })
                }
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white"
              >
                {(Object.keys(CATEGORY_LABELS) as PropertyCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Preço (R$)
              </label>
              <input
                type="number"
                value={editing.price ?? ''}
                disabled={Boolean(editing.priceOnRequest)}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    price: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="Ex.: 2800000"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm disabled:bg-gray-100"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.priceOnRequest)}
                  onChange={(e) =>
                    setEditing({ ...editing, priceOnRequest: e.target.checked })
                  }
                />
                <span>Sob consulta</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Cidade*
              </label>
              <input
                type="text"
                required
                value={editing.city}
                onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Bairro / Região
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
                Status de publicação
              </label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as PublishStatus })
                }
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="rascunho">Rascunho (privado)</option>
                <option value="publicado">Publicado (visível no site)</option>
                <option value="oculto">Oculto (privado)</option>
              </select>
            </div>
          </div>

          {/* Medidas & Cômodos */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Área construída (m²)
              </label>
              <input
                type="number"
                value={editing.builtArea ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    builtArea: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Área total (m²)
              </label>
              <input
                type="number"
                value={editing.totalArea ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    totalArea: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Quartos
              </label>
              <input
                type="number"
                value={editing.bedrooms ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    bedrooms: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Suítes
              </label>
              <input
                type="number"
                value={editing.suites ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    suites: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Banheiros
              </label>
              <input
                type="number"
                value={editing.bathrooms ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    bathrooms: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Vagas
              </label>
              <input
                type="number"
                value={editing.parkingSpaces ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    parkingSpaces: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Campos Rurais específicos */}
          {rural && (
            <div className="rounded-2xl bg-[#F8F6F2] border border-gray-200 p-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#B95636]">
                Dados Rurais (Fazenda / Sítio / Chácara)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Hectares (ha)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editing.hectares ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        hectares: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Alqueires (alq.)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editing.alqueires ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        alqueires: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Sede
                  </label>
                  <input
                    type="text"
                    value={editing.ruralDetails?.headquarters || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        ruralDetails: {
                          ...editing.ruralDetails,
                          headquarters: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Benfeitorias
                  </label>
                  <input
                    type="text"
                    value={editing.ruralDetails?.improvements || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        ruralDetails: {
                          ...editing.ruralDetails,
                          improvements: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Pastagem / Cultivo
                  </label>
                  <input
                    type="text"
                    value={editing.ruralDetails?.pasture || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        ruralDetails: {
                          ...editing.ruralDetails,
                          pasture: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Água / Nascentes
                  </label>
                  <input
                    type="text"
                    value={editing.ruralDetails?.water || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        ruralDetails: {
                          ...editing.ruralDetails,
                          water: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Energia / Acesso
                  </label>
                  <input
                    type="text"
                    value={editing.ruralDetails?.access || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        ruralDetails: {
                          ...editing.ruralDetails,
                          access: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Distância cidade / Documentação
                  </label>
                  <input
                    type="text"
                    value={editing.ruralDetails?.documentation || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        ruralDetails: {
                          ...editing.ruralDetails,
                          documentation: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Fotos + Marca d'Água Automática */}
          <div className="rounded-2xl bg-[#F8F6F2] border border-gray-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1E242B]">
                  Fotos do Imóvel (Original Preservado + Marca D’Água Automática)
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {config.logoUrl && config.logoHasTransparency
                    ? 'Logo transparente ativa: fotos recebem marca d’água automática ao enviar.'
                    : 'Sem logo transparente configurada: fotos serão publicadas limpas até configurar uma logo em Configurações.'}
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.applyWatermark}
                  onChange={(e) =>
                    setEditing({ ...editing, applyWatermark: e.target.checked })
                  }
                />
                <span>Aplicar marca d’água neste imóvel</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>Enviar fotos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handlePhotoFiles(e.target.files)}
                />
              </label>

              <button
                type="button"
                onClick={handleAiAnalyze}
                disabled={aiLoading || editing.photos.length === 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 bg-white text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#B95636] disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#D99316]" />
                <span>{aiLoading ? 'Analisando...' : 'Sugerir descrição com IA'}</span>
              </button>
            </div>

            {editing.photos.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {editing.photos.map((ph, idx) => (
                  <div
                    key={ph.id}
                    className="rounded-2xl bg-white border border-gray-200 overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[4/3] bg-gray-100">
                      <img
                        src={ph.publicUrl || ph.originalUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {ph.isCover && (
                        <span className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-[#B95636] text-white text-[10px] font-bold uppercase">
                          Capa
                        </span>
                      )}
                      <span className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-white/90 text-[10px] font-semibold text-gray-700">
                        {ph.watermarked ? 'Com marca' : 'Sem marca'}
                      </span>
                    </div>
                    <div className="p-3 space-y-2 text-xs">
                      <input
                        type="text"
                        value={ph.roomLabel || ''}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            photos: editing.photos.map((item) =>
                              item.id === ph.id
                                ? { ...item, roomLabel: e.target.value }
                                : item
                            ),
                          })
                        }
                        placeholder="Ambiente (Sala, Cozinha, Sede...)"
                        className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        {!ph.isCover && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                photos: editing.photos.map((item) => ({
                                  ...item,
                                  isCover: item.id === ph.id,
                                })),
                              })
                            }
                            className="px-2 py-1 rounded-lg bg-[#F8F6F2] hover:bg-gray-200 font-semibold cursor-pointer"
                          >
                            Capa
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setComparePhoto(ph)}
                          className="px-2 py-1 rounded-lg bg-[#F8F6F2] hover:bg-gray-200 font-semibold cursor-pointer"
                        >
                          Antes/Depois
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePhotoWatermark(ph, !ph.watermarked)}
                          className="px-2 py-1 rounded-lg bg-[#F8F6F2] hover:bg-gray-200 font-semibold cursor-pointer"
                        >
                          {ph.watermarked ? 'Remover marca' : 'Reaplicar marca'}
                        </button>
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...editing.photos];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              setEditing({ ...editing, photos: next });
                            }}
                            className="p-1 rounded-lg bg-[#F8F6F2] cursor-pointer"
                            aria-label="Mover para cima"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {idx < editing.photos.length - 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...editing.photos];
                              [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                              setEditing({ ...editing, photos: next });
                            }}
                            className="p-1 rounded-lg bg-[#F8F6F2] cursor-pointer"
                            aria-label="Mover para baixo"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              photos: editing.photos.filter((item) => item.id !== ph.id),
                            })
                          }
                          className="p-1 rounded-lg text-red-600 hover:bg-red-50 ml-auto cursor-pointer"
                          aria-label="Excluir foto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Vídeo Real & Visita 360/3D */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#F8F6F2] border border-gray-200 p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1E242B]">
                Vídeo Real do Imóvel (até 500 MB direto ao Blob)
              </p>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-gray-300 text-xs font-semibold cursor-pointer hover:border-[#B95636]">
                <Video className="w-4 h-4 text-[#B95636]" />
                <span>Enviar vídeo (MP4/MOV/WebM)</span>
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => handleVideoFile(e.target.files?.[0] || null)}
                />
              </label>
              {editing.video?.url && (
                <div className="space-y-2 pt-2">
                  <video
                    src={editing.video.url}
                    controls
                    className="w-full rounded-xl max-h-44 bg-white"
                  />
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>
                      Duração: {formatDuration(editing.video.durationSeconds)} · Sobreposição no
                      player
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, video: null })}
                      className="text-red-600 font-semibold cursor-pointer"
                    >
                      Remover vídeo
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#F8F6F2] border border-gray-200 p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1E242B]">
                Panorâmica 360° & Plantas
              </p>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-300 text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Foto 360° real</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadDirectToBlob(f, `imoveis/${editing.id}/360`);
                      setEditing({ ...editing, tour360Url: res.url });
                    }}
                  />
                </label>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-300 text-xs font-semibold cursor-pointer">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Planta PDF/Imagem</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadDirectToBlob(f, `imoveis/${editing.id}/plantas`);
                      setEditing({
                        ...editing,
                        floorplans: [
                          ...(editing.floorplans || []),
                          { id: generateId('fp'), title: f.name, url: res.url },
                        ],
                      });
                    }}
                  />
                </label>
              </div>
              {editing.tour360Url && (
                <p className="text-xs text-green-700 font-medium truncate">
                  Panorâmica 360° vinculada
                </p>
              )}
            </div>
          </div>

          {/* Descrição e Diferenciais */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Descrição completa
            </label>
            <textarea
              rows={5}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Diferenciais
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && featureInput.trim()) {
                    e.preventDefault();
                    setEditing({
                      ...editing,
                      features: [...editing.features, featureInput.trim()],
                    });
                    setFeatureInput('');
                  }
                }}
                placeholder="Ex.: Piscina aquecida, Energia solar..."
                className="flex-1 rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (featureInput.trim()) {
                    setEditing({
                      ...editing,
                      features: [...editing.features, featureInput.trim()],
                    });
                    setFeatureInput('');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#F8F6F2] border border-gray-200 text-xs font-bold cursor-pointer"
              >
                Adicionar
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {editing.features.map((f, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8F6F2] border border-gray-200 text-xs"
                >
                  {f}
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        features: editing.features.filter((_, idx) => idx !== i),
                      })
                    }
                    className="text-gray-400 hover:text-red-600 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Destaque & Endereço Público */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
              <span>Destacar na vitrine</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.showAddressPublic)}
                onChange={(e) =>
                  setEditing({ ...editing, showAddressPublic: e.target.checked })
                }
              />
              <span>Exibir endereço na ficha pública</span>
            </label>
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Ordem de exibição
              </label>
              <input
                type="number"
                value={editing.order}
                onChange={(e) =>
                  setEditing({ ...editing, order: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-1.5 text-sm"
              />
            </div>
          </div>

          {editing.showAddressPublic && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Endereço completo autorizado
              </label>
              <input
                type="text"
                value={editing.address || ''}
                onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Salvando...' : 'Salvar Imóvel'}
            </button>
          </div>
        </form>

        {/* Modal Antes / Depois da Marca D'Água */}
        {comparePhoto && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-4xl w-full p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg">
                  Comparativo: Original Preservado vs Versão Pública
                </h3>
                <button
                  type="button"
                  onClick={() => setComparePhoto(null)}
                  className="px-4 py-1.5 rounded-full border border-gray-200 text-xs font-bold cursor-pointer"
                >
                  Fechar
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500 mb-2">
                    Original (Sem Marca)
                  </p>
                  <img
                    src={comparePhoto.originalUrl}
                    alt="Original"
                    className="w-full rounded-2xl border border-gray-200 aspect-[4/3] object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#B95636] mb-2">
                    Pública ({comparePhoto.watermarked ? 'Com Marca D’Água' : 'Sem Marca'})
                  </p>
                  <img
                    src={comparePhoto.publicUrl}
                    alt="Pública"
                    className="w-full rounded-2xl border border-gray-200 aspect-[4/3] object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, código, bairro ou cidade..."
            className="w-full sm:w-72 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="rounded-full border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold"
          >
            <option value="todos">Todos os status</option>
            <option value="publicado">Publicados</option>
            <option value="rascunho">Rascunhos</option>
            <option value="oculto">Ocultos</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(createEmptyProperty(properties.length + 1));
            setIsNew(true);
            setMessage(null);
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Imóvel / Apartamento</span>
        </button>
      </div>

      {properties.filter((p) => p.status === 'publicado').length === 0 && (
        <div className="rounded-2xl bg-[#FCF8F2] border border-[#E8DFD3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#1E242B]">
          <div>
            <p className="font-bold">
              Modo Demonstração Ativo no Site Público
            </p>
            <p className="text-gray-600 mt-0.5">
              Enquanto não houver imóvel publicado aqui, o site exibe as frentes de consultoria na Costa Esmeralda (Itapema, Porto Belo e Bombinhas — SC) no Hero. Assim que você publicar o primeiro imóvel, eles saem automaticamente e o Hero passa a exibir as fotos dos seus imóveis cadastrados.
            </p>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <p className="text-sm text-gray-500">
            Nenhum imóvel cadastrado ainda. Clique em “Novo Imóvel / Apartamento” para começar.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((prop) => {
            const cover =
              prop.photos?.find((p) => p.isCover)?.publicUrl ||
              prop.photos?.[0]?.publicUrl ||
              '';
            return (
              <div
                key={prop.id}
                className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-16 rounded-xl bg-[#F8F6F2] overflow-hidden shrink-0 border border-gray-100">
                    {cover ? (
                      <img src={cover} alt="" className="w-full h-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-mono-code font-semibold">{prop.code}</span>
                      <span>·</span>
                      <span
                        className={`font-bold uppercase ${
                          prop.status === 'publicado'
                            ? 'text-green-700'
                            : prop.status === 'rascunho'
                            ? 'text-amber-700'
                            : 'text-gray-400'
                        }`}
                      >
                        {prop.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-[#1E242B] truncate">{prop.title}</h3>
                    <p className="text-xs font-bold text-[#B95636] tabular-nums">
                      {formatCurrencyBRL(prop.price, prop.priceOnRequest)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(prop);
                      setIsNew(false);
                      setMessage(null);
                    }}
                    className="px-3.5 py-2 rounded-full border border-gray-200 text-xs font-semibold hover:border-[#B95636] cursor-pointer"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const copy: Property = {
                        ...prop,
                        id: generateId('prop'),
                        code: `${prop.code}-COPIA`,
                        slug: `${prop.slug}-copia-${Date.now().toString().slice(-4)}`,
                        title: `${prop.title} (Cópia)`,
                        status: 'rascunho',
                      };
                      setEditing(copy);
                      setIsNew(true);
                    }}
                    className="p-2 rounded-full border border-gray-200 text-gray-600 hover:border-[#B95636] cursor-pointer"
                    title="Duplicar"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickStatus(
                        prop,
                        prop.status === 'publicado' ? 'oculto' : 'publicado'
                      )
                    }
                    className="p-2 rounded-full border border-gray-200 text-gray-600 hover:border-[#B95636] cursor-pointer"
                    title={prop.status === 'publicado' ? 'Ocultar' : 'Publicar'}
                  >
                    {prop.status === 'publicado' ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      saveProperty({ ...prop, featured: !prop.featured }, false).then(onReload)
                    }
                    className={`p-2 rounded-full border cursor-pointer ${
                      prop.featured
                        ? 'border-amber-400 text-amber-500 bg-amber-50'
                        : 'border-gray-200 text-gray-400'
                    }`}
                    title="Destacar"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDelete(prop)}
                    className="p-2 rounded-full border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Remover"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
