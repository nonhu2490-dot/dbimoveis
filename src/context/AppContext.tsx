import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { getAdminSessionToken, setAdminSessionToken } from '../lib/adminSession';
import { INITIAL_SITE_CONFIG } from '../config/initialConfig';
import {
  fetchPublishedDevelopments,
  fetchPublishedProperties,
  fetchSiteConfig,
  isEmailAuthorizedAdmin,
} from '../services/dataService';
import { Development, Property, SiteConfig } from '../types/realestate';

export interface PasswordAuthStatus {
  checked: boolean;
  envConfigured: boolean;
  claimed: boolean;
  expectedEmail: string;
}

export interface PasswordAuthResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  config: SiteConfig;
  properties: Property[];
  developments: Development[];
  loading: boolean;
  refreshPublicData: () => Promise<void>;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  firestoreAdminConnected: boolean;
  sessionEmail: string | null;
  authError: string | null;
  passwordStatus: PasswordAuthStatus;
  refreshPasswordStatus: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<PasswordAuthResult>;
  signInWithGoogle: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function applyThemeCssVariables(config: SiteConfig) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const t = config.theme || INITIAL_SITE_CONFIG.theme;
  root.style.setProperty('--db-primary', t.primaryColor);
  root.style.setProperty('--db-secondary', t.secondaryColor);
  root.style.setProperty('--db-accent', t.accentColor);
  root.style.setProperty('--db-bg', t.backgroundColor);
  root.style.setProperty('--db-surface', t.surfaceColor);
  root.style.setProperty('--db-form-bg', t.formCardColor);
  root.style.setProperty('--db-text', t.textColor);
  root.style.setProperty(
    '--db-font-heading',
    t.headingFont === 'Cormorant Garamond'
      ? "'Cormorant Garamond', Georgia, serif"
      : "'Manrope', system-ui, sans-serif"
  );
  root.style.setProperty('--db-font-body', "'Manrope', system-ui, sans-serif");

  if (config.seo?.title) {
    document.title = config.seo.title;
  } else {
    document.title = `${config.brandName} | ${config.specialty} · ${config.cityRegion}`;
  }

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && config.seo?.description) {
    metaDesc.setAttribute('content', config.seo.description);
  }

  if (config.faviconUrl) {
    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = config.faviconUrl;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<SiteConfig>(INITIAL_SITE_CONFIG);
  const [properties, setProperties] = useState<Property[]>([]);
  const [developments, setDevelopments] = useState<Development[]>([]);
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [passwordSessionEmail, setPasswordSessionEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [passwordStatus, setPasswordStatus] = useState<PasswordAuthStatus>({
    checked: false,
    envConfigured: true,
    claimed: true,
    expectedEmail: 'admin@x.com',
  });

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [cfg, props, devs] = await Promise.all([
        fetchSiteConfig(),
        fetchPublishedProperties(),
        fetchPublishedDevelopments(),
      ]);
      setConfig(cfg);
      setProperties(props);
      setDevelopments(devs);
      applyThemeCssVariables(cfg);
    } catch (err) {
      console.warn('Falha parcial ao carregar dados públicos:', err);
      applyThemeCssVariables(INITIAL_SITE_CONFIG);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshPasswordStatus = useCallback(async () => {
    try {
      const token = getAdminSessionToken();
      const resp = await fetch('/api/admin-login', {
        method: 'GET',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!resp.ok) return;
      const data = await resp.json();
      setPasswordStatus({
        checked: true,
        envConfigured: Boolean(data.envConfigured),
        claimed: Boolean(data.claimed),
        expectedEmail:
          typeof data.expectedEmail === 'string' && data.expectedEmail
            ? data.expectedEmail
            : 'admin@x.com',
      });
      if (data.session?.active && data.session?.email) {
        setPasswordSessionEmail(data.session.email);
      }
    } catch {
      setPasswordStatus((prev) => ({ ...prev, checked: true }));
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
    refreshPasswordStatus();
  }, [refreshPublicData, refreshPasswordStatus]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser && firebaseUser.emailVerified) {
        const authorized = await isEmailAuthorizedAdmin(firebaseUser.email);
        setIsFirebaseAdmin(authorized);
        if (!authorized && !getAdminSessionToken()) {
          setAuthError(
            `A conta ${firebaseUser.email} não está autorizada como administradora deste site.`
          );
        } else {
          setAuthError(null);
        }
      } else {
        setIsFirebaseAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<PasswordAuthResult> => {
      setAuthError(null);
      try {
        const resp = await fetch('/api/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await resp.json().catch(() => null);

        if (!resp.ok || !data?.ok || !data?.token) {
          let msg = data?.error;
          if (!msg) {
            if (resp.status === 404) {
              msg = 'Rota de autenticação (/api/admin-login) não encontrada no servidor.';
            } else if (resp.status >= 500) {
              msg = `Erro interno no servidor ao autenticar (HTTP ${resp.status}).`;
            } else {
              msg = 'E-mail ou senha inválidos.';
            }
          }
          setAuthError(msg);
          return { ok: false, error: msg };
        }

        setAdminSessionToken(data.token);
        setPasswordSessionEmail(data.email || email.trim().toLowerCase());
        setAuthError(null);

        if (!auth.currentUser && email.trim().toLowerCase() !== 'admin@x.com') {
          signInWithEmailAndPassword(auth, email.trim(), password).catch(() => undefined);
        }

        await refreshPasswordStatus();
        return { ok: true };
      } catch {
        const msg = 'Não foi possível comunicar com o servidor de autenticação.';
        setAuthError(msg);
        return { ok: false, error: msg };
      }
    },
    [refreshPasswordStatus]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (!res.user.emailVerified) {
        await signOut(auth);
        setAuthError('O e-mail da conta Google precisa estar verificado.');
        return;
      }
      const authorized = await isEmailAuthorizedAdmin(res.user.email);
      if (!authorized) {
        setAuthError(
          `A conta ${res.user.email} não possui permissão de administrador. Entre com a conta autorizada.`
        );
      }
      setIsFirebaseAdmin(authorized);
    } catch (err: any) {
      if (err?.code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthError(
          `Domínio "${host}" ainda não autorizado no Firebase Auth. Adicione "${host}" em Firebase Console > Authentication > Settings > Authorized domains.`
        );
      } else if (err?.code === 'auth/popup-closed-by-user') {
        setAuthError('Login cancelado antes da confirmação.');
      } else {
        setAuthError(err?.message || 'Erro ao autenticar com Google.');
      }
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAdminSessionToken(null);
    setPasswordSessionEmail(null);
    setIsFirebaseAdmin(false);
    setAuthError(null);
    await signOut(auth).catch(() => undefined);
  }, []);

  const isAdmin = Boolean(isFirebaseAdmin || passwordSessionEmail);
  const sessionEmail = passwordSessionEmail || (isFirebaseAdmin ? user?.email || null : null);

  return (
    <AppContext.Provider
      value={{
        config,
        properties,
        developments,
        loading,
        refreshPublicData,
        user,
        authReady,
        isAdmin,
        firestoreAdminConnected: isFirebaseAdmin,
        sessionEmail,
        authError,
        passwordStatus,
        refreshPasswordStatus,
        signInWithPassword,
        signInWithGoogle,
        signOutAdmin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext deve ser usado dentro de AppProvider.');
  return ctx;
}
