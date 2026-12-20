import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  RefreshCw,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import { THEME_PRESETS } from '../../config/initialConfig';
import { PRIMARY_ADMIN_EMAIL } from '../../lib/firebase';
import {
  grantAdminAccess,
  revokeAdminAccess,
  saveProperty,
  saveSiteConfig,
} from '../../services/dataService';
import { uploadDirectToBlob } from '../../services/uploadService';
import {
  checkLogoTransparency,
  processPhotoWithWatermark,
} from '../../services/watermarkEngine';
import {
  AdminAccess,
  BackupRecord,
  Property,
  SiteConfig,
  ThemePresetId,
  WatermarkPosition,
} from '../../types/realestate';
import { formatAdminError } from '../../utils/formatters';

interface Props {
  config: SiteConfig;
  properties: Property[];
  admins: AdminAccess[];
  backups: BackupRecord[];
  currentEmail?: string | null;
  onReload: () => Promise<void>;
}

export const AdminSettingsTab: React.FC<Props> = ({
  config,
  properties,
  admins,
  backups,
  currentEmail,
  onReload,
}) => {
  const [form, setForm] = useState<SiteConfig>(config);
  const [logoWarning, setLogoWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [batchStatus, setBatchStatus] = useState<{
    running: boolean;
    done: number;
    total: number;
    errors: number;
  }>({ running: false, done: 0, total: 0, errors: 0 });
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  const handleLogoUpload = async (file: File | null) => {
    if (!file) return;
    setLogoWarning(null);
    setStatusMsg(null);
    try {
      const check = await checkLogoTransparency(file);
      if (!check.hasTransparency && check.warning) {
        setLogoWarning(check.warning);
      }
      const uploaded = await uploadDirectToBlob(file, 'identidade/logos', {
        maxBytes: 15 * 1024 * 1024,
      });
      setForm((prev) => ({
        ...prev,
        logoUrl: uploaded.url,
        logoHasTransparency: check.hasTransparency,
      }));
      setStatusMsg({
        type: check.hasTransparency ? 'ok' : 'err',
        text: check.hasTransparency
          ? 'Logo PNG/WebP transparente enviada e verificada!'
          : check.warning || 'Logo sem transparência detectada.',
      });
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: err?.message || 'Falha no upload da logo.' });
    }
  };

  const handleBatchReapplyWatermark = async () => {
    if (!form.logoUrl || !form.logoHasTransparency) {
      setStatusMsg({
        type: 'err',
        text: 'Configure primeiro uma logo PNG/WebP com fundo transparente válida.',
      });
      return;
    }
    const allPhotosCount = properties.reduce(
      (acc, p) => acc + (p.photos?.length || 0),
      0
    );
    if (allPhotosCount === 0) {
      setStatusMsg({ type: 'err', text: 'Não há fotos cadastradas para reprocessar.' });
      return;
    }
    if (
      !window.confirm(
        `Reaplicar marca d’água em ${allPhotosCount} foto(s) a partir dos originais preservados?`
      )
    ) {
      return;
    }

    setBatchStatus({ running: true, done: 0, total: allPhotosCount, errors: 0 });
    let done = 0;
    let errors = 0;

    for (const prop of properties) {
      let changed = false;
      const updatedPhotos = [...(prop.photos || [])];

      for (let i = 0; i < updatedPhotos.length; i++) {
        const ph = updatedPhotos[i];
        try {
          const processed = await processPhotoWithWatermark(
            ph.originalUrl,
            `${ph.id}.jpg`,
            {
              logoUrl: form.logoUrl,
              logoHasTransparency: form.logoHasTransparency,
              settings: form.watermark,
              applyWatermark: prop.applyWatermark && form.watermark.enabled,
            }
          );
          const pub = await uploadDirectToBlob(
            processed.publicFile,
            `imoveis/${prop.id}/publicas`
          );
          updatedPhotos[i] = {
            ...ph,
            publicUrl: pub.url,
            watermarked: processed.watermarked,
            watermarkMeta: processed.watermarked
              ? {
                  position: form.watermark.position,
                  opacity: form.watermark.opacity,
                  sizePercent: form.watermark.sizePercent,
                  marginPercent: form.watermark.marginPercent,
                  shadow: form.watermark.shadow,
                  processedAt: new Date().toISOString(),
                }
              : undefined,
          };
          changed = true;
        } catch {
          errors += 1;
        }
        done += 1;
        setBatchStatus({ running: true, done, total: allPhotosCount, errors });
      }

      if (changed) {
        await saveProperty({ ...prop, photos: updatedPhotos }, false);
      }
    }

    setBatchStatus({ running: false, done, total: allPhotosCount, errors });
    await onReload();
    setStatusMsg({
      type: errors > 0 ? 'err' : 'ok',
      text: `Lote concluído: ${done - errors} foto(s) atualizada(s), ${errors} falha(s).`,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      await saveSiteConfig(form);
      await onReload();
      setStatusMsg({
        type: 'ok',
        text: 'Configurações salvas e aplicadas em todo o site público.',
      });
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: formatAdminError(err, 'Erro ao salvar configurações.') });
    } finally {
      setSaving(false);
    }
  };

  const isPrimary = currentEmail?.toLowerCase() === PRIMARY_ADMIN_EMAIL;

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {statusMsg && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
            statusMsg.type === 'ok'
              ? 'bg-green-50 border border-green-200 text-green-800'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Identidade e Contato */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-5">
        <h2 className="text-lg font-bold">Identidade da Corretora & Contatos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Nome comercial
            </label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Nome da corretora
            </label>
            <input
              type="text"
              value={form.brokerName}
              onChange={(e) => setForm({ ...form, brokerName: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              CRECI
            </label>
            <input
              type="text"
              value={form.creci}
              onChange={(e) => setForm({ ...form, creci: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Especialidade
            </label>
            <input
              type="text"
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Cidade e Região
            </label>
            <input
              type="text"
              value={form.cityRegion}
              onChange={(e) => setForm({ ...form, cityRegion: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Link oficial do WhatsApp
            </label>
            <input
              type="url"
              value={form.whatsappUrl}
              onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Telefone público (opcional)
            </label>
            <input
              type="text"
              value={form.publicPhone}
              onChange={(e) => setForm({ ...form, publicPhone: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              E-mail público (opcional)
            </label>
            <input
              type="email"
              value={form.publicEmail}
              onChange={(e) => setForm({ ...form, publicEmail: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Endereço comercial (opcional)
            </label>
            <input
              type="text"
              value={form.officeAddress}
              onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
              placeholder="Deixe vazio se atender somente com agendamento"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.whatsappConfirmed}
            onChange={(e) =>
              setForm({ ...form, whatsappConfirmed: e.target.checked })
            }
          />
          <span>WhatsApp confirmado (exibir botões de WhatsApp no site)</span>
        </label>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Biografia institucional (Sobre o Corretor)
          </label>
          <textarea
            rows={5}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* Mídia da Corretora e Hero */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-5">
        <h2 className="text-lg font-bold">Foto da Corretora, Assinatura e Vídeo de Entrada</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#F8F6F2] p-4 space-y-2">
            <p className="text-xs font-bold">Foto da Corretora (Sobre)</p>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-gray-200 text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Subir foto</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const res = await uploadDirectToBlob(f, 'identidade/corretora');
                  setForm({ ...form, brokerPhotoUrl: res.url });
                }}
              />
            </label>
            {form.brokerPhotoUrl && (
              <img src={form.brokerPhotoUrl} alt="" className="h-20 rounded-xl object-cover" />
            )}
          </div>

          <div className="rounded-2xl bg-[#F8F6F2] p-4 space-y-2">
            <p className="text-xs font-bold">Assinatura transparente</p>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-gray-200 text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Subir PNG/WebP</span>
              <input
                type="file"
                accept="image/png,image/webp"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const res = await uploadDirectToBlob(f, 'identidade/assinatura');
                  setForm({ ...form, signatureUrl: res.url });
                }}
              />
            </label>
            {form.signatureUrl && (
              <img src={form.signatureUrl} alt="" className="h-12 object-contain" />
            )}
          </div>

          <div className="rounded-2xl bg-[#F8F6F2] p-4 space-y-2">
            <p className="text-xs font-bold">Vídeo Hero (Desktop 16:9)</p>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-gray-200 text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Subir vídeo</span>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const res = await uploadDirectToBlob(f, 'identidade/hero-video', {
                    multipart: true,
                  });
                  setForm({ ...form, heroVideoDesktopUrl: res.url });
                }}
              />
            </label>
            {form.heroVideoDesktopUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, heroVideoDesktopUrl: '' })}
                className="block text-xs text-red-600 font-semibold cursor-pointer"
              >
                Remover vídeo
              </button>
            )}
          </div>

          <div className="rounded-2xl bg-[#F8F6F2] p-4 space-y-2">
            <p className="text-xs font-bold">Vídeo Hero (Celular 9:16)</p>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-gray-200 text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Subir vídeo vertical</span>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const res = await uploadDirectToBlob(f, 'identidade/hero-video-mobile', {
                    multipart: true,
                  });
                  setForm({ ...form, heroVideoMobileUrl: res.url });
                }}
              />
            </label>
            {form.heroVideoMobileUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, heroVideoMobileUrl: '' })}
                className="block text-xs text-red-600 font-semibold cursor-pointer"
              >
                Remover vídeo vertical
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Logo e Marca d'Água Automática (Seção 10 completa) */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B95636]">
              Marca D’Água Automática
            </p>
            <h2 className="text-lg font-bold">Logo Transparente e Prévia Ao Vivo</h2>
          </div>
          <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Enviar Logo PNG / WebP</span>
            <input
              type="file"
              accept="image/png,image/webp"
              className="hidden"
              onChange={(e) => handleLogoUpload(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        {(logoWarning || (form.logoUrl && !form.logoHasTransparency)) && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              {logoWarning ||
                'Esta logo não tem fundo transparente; a marca vai aparecer com um retângulo atrás dela.'}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Prévia Xadrez + Prévia sobre Foto */}
          <div className="lg:col-span-6 space-y-4">
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">
                Prévia de transparência (fundo xadrez)
              </p>
              <div className="checkerboard-bg rounded-2xl border border-gray-200 h-36 flex items-center justify-center p-4">
                {form.logoUrl ? (
                  <img
                    src={form.logoUrl}
                    alt="Logo configurada"
                    className="max-h-24 max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-gray-500 font-medium">
                    Nenhuma logo enviada ainda
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">
                Simulação ao vivo sobre fotografia
              </p>
              <div className="relative rounded-2xl border border-gray-200 h-52 overflow-hidden bg-gradient-to-br from-[#E2E8F0] via-[#F1F5F9] to-[#CBD5E1]">
                <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-[0.2em] text-gray-400">
                  Foto de Exemplo
                </div>
                {form.logoUrl && form.watermark.enabled && (
                  <img
                    src={form.logoUrl}
                    alt=""
                    style={{
                      opacity: form.watermark.opacity / 100,
                      width: `${form.watermark.sizePercent}%`,
                      filter: form.watermark.shadow
                        ? 'drop-shadow(1px 2px 4px rgba(0,0,0,0.35))'
                        : undefined,
                    }}
                    className={`absolute pointer-events-none object-contain ${
                      form.watermark.position === 'bottom-right'
                        ? 'bottom-4 right-4'
                        : form.watermark.position === 'bottom-left'
                        ? 'bottom-4 left-4'
                        : form.watermark.position === 'top-right'
                        ? 'top-4 right-4'
                        : form.watermark.position === 'top-left'
                        ? 'top-4 left-4'
                        : 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
                    }`}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Controles da marca d'água */}
          <div className="lg:col-span-6 space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-[#1E242B] cursor-pointer">
              <input
                type="checkbox"
                checked={form.watermark.enabled}
                onChange={(e) =>
                  setForm({
                    ...form,
                    watermark: { ...form.watermark, enabled: e.target.checked },
                  })
                }
              />
              <span>Aplicar marca d’água automaticamente nas fotos</span>
            </label>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Posição da logo
              </label>
              <select
                value={form.watermark.position}
                onChange={(e) =>
                  setForm({
                    ...form,
                    watermark: {
                      ...form.watermark,
                      position: e.target.value as WatermarkPosition,
                    },
                  })
                }
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="bottom-right">Canto inferior direito (Padrão)</option>
                <option value="bottom-left">Canto inferior esquerdo</option>
                <option value="top-right">Canto superior direito</option>
                <option value="top-left">Canto superior esquerdo</option>
                <option value="center">Centro</option>
              </select>
            </div>

            <div>
              <label className="flex justify-between text-xs font-semibold text-gray-600 mb-1">
                <span>Opacidade (12% a 35%)</span>
                <span className="tabular-nums">{form.watermark.opacity}%</span>
              </label>
              <input
                type="range"
                min={12}
                max={35}
                value={form.watermark.opacity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    watermark: { ...form.watermark, opacity: Number(e.target.value) },
                  })
                }
                className="w-full accent-[#B95636]"
              />
            </div>

            <div>
              <label className="flex justify-between text-xs font-semibold text-gray-600 mb-1">
                <span>Tamanho relativo à foto (10% a 20%)</span>
                <span className="tabular-nums">{form.watermark.sizePercent}%</span>
              </label>
              <input
                type="range"
                min={10}
                max={20}
                value={form.watermark.sizePercent}
                onChange={(e) =>
                  setForm({
                    ...form,
                    watermark: {
                      ...form.watermark,
                      sizePercent: Number(e.target.value),
                    },
                  })
                }
                className="w-full accent-[#B95636]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.watermark.shadow}
                onChange={(e) =>
                  setForm({
                    ...form,
                    watermark: { ...form.watermark, shadow: e.target.checked },
                  })
                }
              />
              <span>Sombra discreta para leitura em fotos muito claras</span>
            </label>

            <div className="pt-2">
              <button
                type="button"
                disabled={batchStatus.running}
                onClick={handleBatchReapplyWatermark}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 bg-[#F8F6F2] text-xs font-bold uppercase tracking-wider hover:border-[#B95636] cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${batchStatus.running ? 'animate-spin' : ''}`}
                />
                <span>
                  {batchStatus.running
                    ? `Reaplicando (${batchStatus.done}/${batchStatus.total})...`
                    : 'Reaplicar nas fotos existentes'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sistema de Temas Claros */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold">Tema Claro do Site</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((presetKey) => {
            const p = THEME_PRESETS[presetKey];
            const active = form.theme.preset === presetKey;
            return (
              <button
                key={presetKey}
                type="button"
                onClick={() => setForm({ ...form, theme: p.theme })}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'border-[#B95636] bg-[#B95636]/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-4 h-4 rounded-full border border-gray-200"
                    style={{ backgroundColor: p.theme.primaryColor }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-gray-200"
                    style={{ backgroundColor: p.theme.backgroundColor }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-gray-200"
                    style={{ backgroundColor: p.theme.accentColor }}
                  />
                </div>
                <p className="text-xs font-bold text-[#1E242B]">{p.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Administradores Autorizados & Backups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#B95636]" />
            <h3 className="font-bold text-base">Administradores Autorizados</h3>
          </div>
          <p className="text-xs text-gray-500">
            Admin principal: <span className="font-semibold">{PRIMARY_ADMIN_EMAIL}</span>
          </p>
          {isPrimary && (
            <div className="flex flex-wrap gap-2">
              <input
                type="email"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="E-mail Google da corretora"
                className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                placeholder="Nome"
                className="w-32 rounded-xl border border-gray-200 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newAdminEmail.includes('@')) return;
                  await grantAdminAccess(newAdminEmail, newAdminName);
                  setNewAdminEmail('');
                  setNewAdminName('');
                  await onReload();
                }}
                className="px-4 py-2 rounded-xl bg-[#B95636] text-white text-xs font-bold cursor-pointer"
              >
                Autorizar
              </button>
            </div>
          )}
          <div className="space-y-2">
            {admins.map((a) => (
              <div
                key={a.email}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8F6F2] text-xs"
              >
                <span>
                  {a.email} {a.name ? `(${a.name})` : ''}
                </span>
                {isPrimary && (
                  <button
                    type="button"
                    onClick={() => revokeAdminAccess(a.email).then(onReload)}
                    className="text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4">
          <h3 className="font-bold text-base">Backups Recentes (Firestore)</h3>
          {backups.length === 0 ? (
            <p className="text-xs text-gray-500">
              Backups automáticos são gravados antes de cada atualização de dados.
            </p>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {backups.slice(0, 8).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8F6F2] text-xs"
                >
                  <span>
                    <strong>{b.scope}</strong> · {b.createdBy}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(b.payload, null, 2)], {
                        type: 'application/json',
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${b.id}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex items-center gap-1 text-[#B95636] font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>JSON</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] cursor-pointer"
        >
          {saving ? 'Salvando...' : 'Salvar todas as configurações'}
        </button>
      </div>
    </form>
  );
};
