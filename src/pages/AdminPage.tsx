import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  Home,
  LayoutTemplate,
  Lock,
  LogOut,
  Mail,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  fetchAdminAccessList,
  fetchAdminAnalytics,
  fetchAdminAuditLogs,
  fetchAdminBackups,
  fetchAllAdminDevelopments,
  fetchAllAdminLandingPages,
  fetchAllAdminLeads,
  fetchAllAdminProperties,
  fetchPublishedDevelopments,
  fetchPublishedProperties,
} from '../services/dataService';
import {
  AdminAccess,
  AnalyticsEvent,
  AuditLog,
  BackupRecord,
  Development,
  LandingPage,
  Lead,
  Property,
} from '../types/realestate';
import { AdminPropertiesTab } from '../components/admin/AdminPropertiesTab';
import { AdminDevelopmentsTab } from '../components/admin/AdminDevelopmentsTab';
import {
  AdminLandingPagesTab,
  AdminLeadsTab,
} from '../components/admin/AdminLandingAndLeadsTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';

type TabId =
  | 'dashboard'
  | 'properties'
  | 'developments'
  | 'landings'
  | 'leads'
  | 'settings';

export const AdminPage: React.FC = () => {
  const {
    config,
    refreshPublicData,
    user,
    authReady,
    isAdmin,
    firestoreAdminConnected,
    sessionEmail,
    authError,
    passwordStatus,
    signInWithPassword,
    signInWithGoogle,
    signOutAdmin,
  } = useAppContext();

  const [tab, setTab] = useState<TabId>('dashboard');
  const [loadingData, setLoadingData] = useState(false);
  const [adminProperties, setAdminProperties] = useState<Property[]>([]);
  const [adminDevelopments, setAdminDevelopments] = useState<Development[]>([]);
  const [adminLandings, setAdminLandings] = useState<LandingPage[]>([]);
  const [adminLeads, setAdminLeads] = useState<Lead[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsEvent[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [adminsList, setAdminsList] = useState<AdminAccess[]>([]);

  const [loginEmail, setLoginEmail] = useState('admin@x.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submittingLogin, setSubmittingLogin] = useState(false);

  useEffect(() => {
    if (passwordStatus.expectedEmail && loginEmail === 'admin@x.com') {
      setLoginEmail(passwordStatus.expectedEmail);
    }
  }, [passwordStatus.expectedEmail, loginEmail]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      if (firestoreAdminConnected) {
        const results = await Promise.allSettled([
          fetchAllAdminProperties(),
          fetchAllAdminDevelopments(),
          fetchAllAdminLandingPages(),
          fetchAllAdminLeads(),
          fetchAdminAnalytics(),
          fetchAdminAuditLogs(),
          fetchAdminBackups(),
          fetchAdminAccessList(),
        ]);

        setAdminProperties(results[0].status === 'fulfilled' ? results[0].value : []);
        setAdminDevelopments(results[1].status === 'fulfilled' ? results[1].value : []);
        setAdminLandings(results[2].status === 'fulfilled' ? results[2].value : []);
        setAdminLeads(results[3].status === 'fulfilled' ? results[3].value : []);
        setAnalytics(results[4].status === 'fulfilled' ? results[4].value : []);
        setAuditLogs(results[5].status === 'fulfilled' ? results[5].value : []);
        setBackups(results[6].status === 'fulfilled' ? results[6].value : []);
        setAdminsList(results[7].status === 'fulfilled' ? results[7].value : []);
      } else {
        const [pubProps, pubDevs] = await Promise.allSettled([
          fetchPublishedProperties(),
          fetchPublishedDevelopments(),
        ]);
        setAdminProperties(pubProps.status === 'fulfilled' ? pubProps.value : []);
        setAdminDevelopments(pubDevs.status === 'fulfilled' ? pubDevs.value : []);
        setAdminLandings([]);
        setAdminLeads([]);
        setAnalytics([]);
        setAuditLogs([]);
        setBackups([]);
        setAdminsList([]);
      }
      await refreshPublicData();
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, firestoreAdminConnected, refreshPublicData]);

  useEffect(() => {
    document.title = `Painel Administrativo | ${config.brandName}`;
  }, [config.brandName]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) return;
    setSubmittingLogin(true);
    try {
      await signInWithPassword(loginEmail, loginPassword);
    } finally {
      setSubmittingLogin(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F6F2] flex items-center justify-center p-6">
        <div className="text-sm font-semibold text-gray-500">
          Verificando sessão administrativa...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8F6F2] text-[#1E242B] flex flex-col justify-between p-6">
        <div className="max-w-[1280px] w-full mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600 hover:text-[#B95636]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao site público</span>
          </Link>
        </div>

        <div className="max-w-md w-full mx-auto my-10 bg-white rounded-3xl border border-gray-200 shadow-[0_20px_50px_rgba(15,23,42,0.06)] p-8 sm:p-10">
          <div className="text-center">
            {config.logoUrl ? (
              <img
                src={config.logoUrl}
                alt={config.brandName}
                referrerPolicy="no-referrer"
                className="h-20 w-auto object-contain mx-auto mb-5"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl border border-gray-200 bg-[#F8F6F2] flex items-center justify-center mx-auto mb-5">
                <span className="font-editorial text-2xl font-bold text-[#B95636]">LM</span>
              </div>
            )}

            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B95636] mb-2">
              Área Administrativa
            </p>
            <h1 className="text-2xl font-extrabold text-[#1E242B] mb-2">
              {config.brandName}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed mb-6">
              Gerenciamento completo do portfólio imobiliário na Costa Esmeralda (Itapema, Porto Belo
              e Bombinhas — SC), marca d’água automática, landing pages e leads.
            </p>
          </div>

          {authError && (
            <div className="mb-5 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 text-left flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {user && !isAdmin ? (
            <div className="space-y-3 text-center">
              <p className="text-xs text-gray-600">
                Sessão Google atual: <strong>{user.email}</strong> (sem permissão administrativa)
              </p>
              <button
                type="button"
                onClick={signOutAdmin}
                className="w-full py-3.5 px-6 rounded-full border border-gray-300 text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#B95636] cursor-pointer"
              >
                Trocar conta ou entrar com e-mail e senha
              </button>
            </div>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-4 text-left">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5"
                >
                  Login / E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@x.com"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 bg-[#F8F6F2] text-sm text-[#1E242B] focus:bg-white focus:border-[#B95636] focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5"
                >
                  Senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full pl-11 pr-11 py-3 rounded-2xl border border-gray-200 bg-[#F8F6F2] text-sm text-[#1E242B] focus:bg-white focus:border-[#B95636] focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1E242B] p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingLogin}
                className="w-full py-3.5 px-6 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] disabled:opacity-60 transition shadow-sm cursor-pointer"
              >
                {submittingLogin ? 'Entrando...' : 'Entrar no Painel'}
              </button>

              {passwordStatus.checked && !passwordStatus.envConfigured && !passwordStatus.claimed && (
                <p className="text-[11px] text-center text-gray-500">
                  Primeiro acesso neste ambiente: a senha informada será salva com hash seguro no servidor.
                </p>
              )}

              <div className="relative py-2 flex items-center">
                <div className="flex-grow border-t border-gray-200" />
                <span className="shrink-0 px-3 text-[11px] uppercase tracking-widest text-gray-400 font-semibold">
                  ou
                </span>
                <div className="flex-grow border-t border-gray-200" />
              </div>

              <button
                type="button"
                onClick={signInWithGoogle}
                className="w-full py-3 px-6 rounded-full border border-gray-200 bg-white text-xs font-bold uppercase tracking-wider text-[#1E242B] hover:border-[#B95636] hover:text-[#B95636] transition cursor-pointer"
              >
                Entrar com Google
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-[11px] text-gray-400">
            Autenticação protegida via servidor e Firebase Authentication.
          </p>
        </div>

        <div className="text-center text-xs text-gray-400">
          {config.brandName} · {config.creci}
        </div>
      </div>
    );
  }

  const publishedCount = adminProperties.filter((p) => p.status === 'publicado').length;
  const hiddenOrDraftCount = adminProperties.filter((p) => p.status !== 'publicado').length;
  const featuredCount = adminProperties.filter((p) => p.featured).length;
  const newLeadsCount = adminLeads.filter((l) => l.status === 'novo').length;

  const pageViews = analytics.filter((e) => e.type === 'page_view').length;
  const whatsappClicks = analytics.filter((e) => e.type === 'whatsapp_click').length;

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Visão Geral', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'properties', label: 'Imóveis & Aptos', icon: <Home className="w-4 h-4" /> },
    { id: 'developments', label: 'Empreendimentos', icon: <Building2 className="w-4 h-4" /> },
    { id: 'landings', label: 'Landing Pages', icon: <LayoutTemplate className="w-4 h-4" /> },
    { id: 'leads', label: `Leads (${newLeadsCount})`, icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'Configurações & Marca', icon: <Settings className="w-4 h-4" /> },
  ];

  const activeAccountLabel = sessionEmail || user?.email || 'admin@x.com';

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#1E242B]">
      {/* Header do Painel */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {config.logoUrl ? (
              <img
                src={config.logoUrl}
                alt={config.brandName}
                referrerPolicy="no-referrer"
                className="h-9 w-auto object-contain shrink-0"
              />
            ) : (
              <span className="w-8 h-8 rounded-xl bg-[#F8F6F2] border border-gray-200 flex items-center justify-center text-xs font-bold text-[#B95636]">
                DB
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{config.brandName} · Admin</p>
              <p className="text-[11px] text-gray-500 truncate">{activeAccountLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {!firestoreAdminConnected && (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-4 py-2 rounded-full bg-[#FCF8F2] border border-[#E8DFD3] text-xs font-bold text-[#1E242B] hover:border-[#B95636] cursor-pointer"
              >
                Conectar Firestore
              </button>
            )}
            <Link
              to="/"
              className="px-4 py-2 rounded-full border border-gray-200 text-xs font-semibold text-gray-700 hover:border-[#B95636]"
            >
              Ver site público
            </Link>
            <button
              type="button"
              onClick={signOutAdmin}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-xs font-semibold text-gray-700 hover:border-red-300 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        {/* Navegação de Abas */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto py-2.5 border-t border-gray-100">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                tab === t.id
                  ? 'bg-[#B95636] text-white'
                  : 'bg-[#F8F6F2] text-gray-600 hover:text-[#1E242B]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        {loadingData && (
          <p className="text-xs text-gray-500 mb-4">Sincronizando dados...</p>
        )}

        {tab === 'dashboard' && (
          <div className="space-y-6">
            {publishedCount === 0 && (
              <div className="rounded-3xl bg-[#FCF8F2] border border-[#E8DFD3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#B95636] mb-1">
                    Vitrine de Demonstração Ativa
                  </p>
                  <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                    O site está exibindo as <strong>3 frentes estratégicas iniciais</strong> na
                    Costa Esmeralda (Itapema, Porto Belo e Bombinhas — SC). Ao cadastrar e publicar
                    seus imóveis no painel, eles substituem automaticamente o catálogo inicial.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('properties')}
                  className="shrink-0 px-5 py-2.5 rounded-full bg-[#B95636] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9A4428] transition cursor-pointer"
                >
                  Cadastrar 1º Imóvel
                </button>
              </div>
            )}

            {/* Cards Numéricos Reais */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl border border-gray-200 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Imóveis Publicados
                </p>
                <p className="text-3xl font-extrabold text-[#1E242B] mt-2 tabular-nums">
                  {publishedCount}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {hiddenOrDraftCount} rascunho/oculto · {featuredCount} destaque(s)
                </p>
              </div>
              <div className="bg-white rounded-3xl border border-gray-200 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Empreendimentos
                </p>
                <p className="text-3xl font-extrabold text-[#1E242B] mt-2 tabular-nums">
                  {adminDevelopments.length}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {adminLandings.length} landing page(s)
                </p>
              </div>
              <div className="bg-white rounded-3xl border border-gray-200 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Leads Recebidos
                </p>
                <p className="text-3xl font-extrabold text-[#B95636] mt-2 tabular-nums">
                  {adminLeads.length}
                </p>
                <p className="text-xs text-gray-500 mt-1">{newLeadsCount} novo(s)</p>
              </div>
              <div className="bg-white rounded-3xl border border-gray-200 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Métricas Coletadas
                </p>
                <p className="text-3xl font-extrabold text-[#1E242B] mt-2 tabular-nums">
                  {analytics.length > 0 ? pageViews : '—'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {analytics.length > 0
                    ? `${whatsappClicks} clique(s) WhatsApp`
                    : 'Sem dados ainda'}
                </p>
              </div>
            </div>

            {/* Atividades Recentes */}
            <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-3">
              <h2 className="font-bold text-base">Atividades Recentes</h2>
              {auditLogs.length === 0 ? (
                <p className="text-xs text-gray-500">Nenhuma atividade registrada ainda.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {auditLogs.slice(0, 10).map((log) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-[#F8F6F2] text-xs flex items-center justify-between gap-2"
                    >
                      <span className="truncate font-medium">
                        {log.summary || log.action}
                      </span>
                      <span className="text-gray-400 shrink-0">{log.actorEmail}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'properties' && (
          <AdminPropertiesTab
            config={config}
            properties={adminProperties}
            onReload={loadAdminData}
          />
        )}

        {tab === 'developments' && (
          <AdminDevelopmentsTab
            config={config}
            developments={adminDevelopments}
            onReload={loadAdminData}
          />
        )}

        {tab === 'landings' && (
          <AdminLandingPagesTab
            landingPages={adminLandings}
            properties={adminProperties}
            developments={adminDevelopments}
            onReload={loadAdminData}
          />
        )}

        {tab === 'leads' && (
          <AdminLeadsTab leads={adminLeads} onReload={loadAdminData} />
        )}

        {tab === 'settings' && (
          <AdminSettingsTab
            config={config}
            properties={adminProperties}
            admins={adminsList}
            backups={backups}
            currentEmail={activeAccountLabel}
            onReload={loadAdminData}
          />
        )}
      </main>
    </div>
  );
};
