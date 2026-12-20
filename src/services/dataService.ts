import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import { INITIAL_SITE_CONFIG } from '../config/initialConfig';
import {
  AdminAccess,
  AiJob,
  AnalyticsEvent,
  AuditLog,
  BackupRecord,
  Development,
  LandingPage,
  Lead,
  LeadStatus,
  Property,
  SiteConfig,
} from '../types/realestate';
import { generateId, getUtmParams } from '../utils/formatters';

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      return value;
    }
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export async function isEmailAuthorizedAdmin(email?: string | null): Promise<boolean> {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (normalized === PRIMARY_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'adminAccess', normalized));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchSiteConfig(): Promise<SiteConfig> {
  const path = 'siteConfig/main';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'main'));
    if (!snap.exists()) {
      return INITIAL_SITE_CONFIG;
    }
    const data = snap.data() as Partial<SiteConfig>;

    const isLegacyBrand =
      !data.brandName ||
      /d\.?blank|m[aá]rcio\s*ven[aâ]ncio/i.test(data.brandName) ||
      /denize|m[aá]rcio/i.test(data.brokerName || '') ||
      /312206|21051/i.test(data.creci || '') ||
      /denizeblank|marciovenancio/i.test(data.instagramHandle || '') ||
      /franca|campina grande/i.test(data.cityRegion || '');

    if (isLegacyBrand) {
      return INITIAL_SITE_CONFIG;
    }

    const legacyWhatsappUrls = new Set([
      'https://wa.me/message/6SWZEFSS64H5O1',
      'https://wa.me/5516981221986',
      'https://wa.me/558396558962',
    ]);
    const resolvedWhatsappUrl =
      !data.whatsappUrl || legacyWhatsappUrls.has(data.whatsappUrl)
        ? INITIAL_SITE_CONFIG.whatsappUrl
        : data.whatsappUrl;
    const resolvedPublicPhone =
      !data.publicPhone ||
      data.publicPhone.includes('98122') ||
      data.publicPhone.includes('9655')
        ? INITIAL_SITE_CONFIG.publicPhone
        : data.publicPhone;
    const resolvedBrokerPhoto =
      !data.brokerPhotoUrl || /denize|marcio/i.test(data.brokerPhotoUrl)
        ? INITIAL_SITE_CONFIG.brokerPhotoUrl
        : data.brokerPhotoUrl;
    const resolvedLogo =
      !data.logoUrl || /dblank|logo_mv/i.test(data.logoUrl)
        ? INITIAL_SITE_CONFIG.logoUrl
        : data.logoUrl;
    const resolvedFavicon =
      !data.faviconUrl || /dblank|logo_mv/i.test(data.faviconUrl)
        ? INITIAL_SITE_CONFIG.faviconUrl
        : data.faviconUrl;

    return {
      ...INITIAL_SITE_CONFIG,
      ...data,
      whatsappUrl: resolvedWhatsappUrl,
      publicPhone: resolvedPublicPhone,
      brokerPhotoUrl: resolvedBrokerPhoto,
      logoUrl: resolvedLogo,
      logoHasTransparency: resolvedLogo === INITIAL_SITE_CONFIG.logoUrl
        ? INITIAL_SITE_CONFIG.logoHasTransparency
        : Boolean(data.logoHasTransparency),
      faviconUrl: resolvedFavicon,
      theme: {
        ...INITIAL_SITE_CONFIG.theme,
        ...(data.theme || {}),
      },
      watermark: {
        ...INITIAL_SITE_CONFIG.watermark,
        ...(data.watermark || {}),
      },
      integrations: {
        ...INITIAL_SITE_CONFIG.integrations,
        ...(data.integrations || {}),
      },
      seo: {
        ...INITIAL_SITE_CONFIG.seo,
        ...(data.seo || {}),
      },
    };
  } catch (err) {
    console.warn('Erro ao ler configuração pública, usando configuração inicial:', err);
    return INITIAL_SITE_CONFIG;
  }
}

export async function fetchPublishedProperties(): Promise<Property[]> {
  const path = 'properties';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'publicado'),
      limit(100)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as Property);
    return list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublishedDevelopments(): Promise<Development[]> {
  const path = 'developments';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'publicado'),
      limit(60)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as Development);
    return list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublishedLandingBySlug(slug: string): Promise<LandingPage | null> {
  const path = 'landingPages';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'publicado'),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs[0].data() as LandingPage;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createPublicLead(input: {
  name: string;
  phone: string;
  email?: string;
  goal: string;
  message?: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyCode?: string;
  originPage: string;
  consentLgpd: boolean;
}): Promise<string> {
  const id = generateId('lead');
  const path = `leads/${id}`;
  const utms = getUtmParams();
  const payload = stripUndefined({
    id,
    name: input.name.trim().slice(0, 120),
    phone: input.phone.trim().slice(0, 40),
    email: input.email?.trim().slice(0, 160) || undefined,
    goal: input.goal.trim().slice(0, 80),
    message: input.message?.trim().slice(0, 2000) || undefined,
    propertyId: input.propertyId?.slice(0, 128) || undefined,
    propertyTitle: input.propertyTitle?.slice(0, 220) || undefined,
    propertyCode: input.propertyCode?.slice(0, 40) || undefined,
    originPage: input.originPage.slice(0, 300),
    utmSource: utms.utmSource,
    utmMedium: utms.utmMedium,
    utmCampaign: utms.utmCampaign,
    consentLgpd: Boolean(input.consentLgpd),
    status: 'novo' as LeadStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'leads', id), payload);
    await recordAnalyticsEvent({
      type: 'lead_submit',
      path: input.originPage,
      targetId: input.propertyId,
      targetType: input.propertyId ? 'imovel' : 'contato',
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function recordAnalyticsEvent(input: {
  type: AnalyticsEvent['type'];
  path: string;
  targetId?: string;
  targetType?: string;
}): Promise<void> {
  const id = generateId('evt');
  const utms = getUtmParams();
  const payload = stripUndefined({
    type: input.type,
    path: input.path.slice(0, 300),
    targetId: input.targetId?.slice(0, 128),
    targetType: input.targetType?.slice(0, 40),
    utmSource: utms.utmSource,
    utmMedium: utms.utmMedium,
    utmCampaign: utms.utmCampaign,
    createdAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'analyticsEvents', id), payload);
  } catch {
    // Non-blocking telemetry
  }
}

// ============================================================================
// ADMIN DATA OPERATIONS
// ============================================================================

async function writeBackupAndAudit(
  scope: BackupRecord['scope'],
  snapshotPayload: Record<string, any>,
  action: string,
  entityType: string,
  entityId?: string,
  summary?: string
): Promise<void> {
  const actorEmail = auth.currentUser?.email || 'admin';
  const backupId = generateId('bkp');
  const auditId = generateId('aud');

  try {
    await setDoc(doc(db, 'backups', backupId), {
      id: backupId,
      scope,
      payload: stripUndefined(snapshotPayload),
      createdBy: actorEmail.slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Backup best-effort
  }

  try {
    await setDoc(
      doc(db, 'auditLogs', auditId),
      stripUndefined({
        id: auditId,
        action: action.slice(0, 120),
        entityType: entityType.slice(0, 60),
        entityId: entityId?.slice(0, 128),
        actorEmail: actorEmail.slice(0, 160),
        summary: summary?.slice(0, 300),
        createdAt: serverTimestamp(),
      })
    );
  } catch {
    // Audit best-effort
  }
}

export async function fetchAllAdminProperties(): Promise<Property[]> {
  const path = 'properties';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => d.data() as Property)
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllAdminDevelopments(): Promise<Development[]> {
  const path = 'developments';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => d.data() as Development)
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllAdminLandingPages(): Promise<LandingPage[]> {
  const path = 'landingPages';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.data() as LandingPage);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllAdminLeads(): Promise<Lead[]> {
  const path = 'leads';
  try {
    const snap = await getDocs(query(collection(db, path), limit(300)));
    return snap.docs
      .map((d) => d.data() as Lead)
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAdminAnalytics(): Promise<AnalyticsEvent[]> {
  const path = 'analyticsEvents';
  try {
    const snap = await getDocs(query(collection(db, path), limit(500)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as AnalyticsEvent) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAdminBackups(): Promise<BackupRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'backups'), limit(30)));
    return snap.docs
      .map((d) => d.data() as BackupRecord)
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch {
    return [];
  }
}

export async function fetchAdminAuditLogs(): Promise<AuditLog[]> {
  try {
    const snap = await getDocs(query(collection(db, 'auditLogs'), limit(50)));
    return snap.docs
      .map((d) => d.data() as AuditLog)
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch {
    return [];
  }
}

export async function fetchAdminAccessList(): Promise<AdminAccess[]> {
  try {
    const snap = await getDocs(query(collection(db, 'adminAccess'), limit(50)));
    return snap.docs.map((d) => d.data() as AdminAccess);
  } catch {
    return [];
  }
}

export async function grantAdminAccess(email: string, name: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  await setDoc(doc(db, 'adminAccess', normalized), {
    email: normalized,
    name: name.trim().slice(0, 120),
    role: 'admin',
    createdAt: serverTimestamp(),
  });
}

export async function revokeAdminAccess(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  await deleteDoc(doc(db, 'adminAccess', normalized));
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const path = 'siteConfig/main';
  const prev = await fetchSiteConfig();
  await writeBackupAndAudit(
    'siteConfig',
    { previous: prev },
    'update_site_config',
    'siteConfig',
    'main',
    'Configuração geral do site atualizada'
  );

  const payload = stripUndefined({
    ...config,
    id: 'main' as const,
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'siteConfig', 'main'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveProperty(property: Property, isNew: boolean): Promise<void> {
  const path = `properties/${property.id}`;
  if (!isNew) {
    try {
      const existingSnap = await getDoc(doc(db, 'properties', property.id));
      if (existingSnap.exists()) {
        await writeBackupAndAudit(
          'properties',
          { previous: existingSnap.data() },
          'update_property',
          'property',
          property.id,
          `Imóvel atualizado: ${property.title}`
        );
      }
    } catch {
      // Ignore backup read errors
    }
  } else {
    await writeBackupAndAudit(
      'properties',
      { createdId: property.id },
      'create_property',
      'property',
      property.id,
      `Imóvel cadastrado: ${property.title}`
    );
  }

  const payload = stripUndefined({
    ...property,
    createdAt: isNew ? serverTimestamp() : property.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'properties', property.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteProperty(property: Property): Promise<void> {
  const path = `properties/${property.id}`;
  await writeBackupAndAudit(
    'properties',
    { deleted: property },
    'delete_property',
    'property',
    property.id,
    `Imóvel removido: ${property.title}`
  );
  try {
    await deleteDoc(doc(db, 'properties', property.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveDevelopment(dev: Development, isNew: boolean): Promise<void> {
  const path = `developments/${dev.id}`;
  const payload = stripUndefined({
    ...dev,
    createdAt: isNew ? serverTimestamp() : dev.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  try {
    await setDoc(doc(db, 'developments', dev.id), payload);
    await writeBackupAndAudit(
      'developments',
      { id: dev.id },
      isNew ? 'create_development' : 'update_development',
      'development',
      dev.id,
      `Empreendimento salvo: ${dev.name}`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteDevelopment(dev: Development): Promise<void> {
  const path = `developments/${dev.id}`;
  await writeBackupAndAudit(
    'developments',
    { deleted: dev },
    'delete_development',
    'development',
    dev.id,
    `Empreendimento removido: ${dev.name}`
  );
  try {
    await deleteDoc(doc(db, 'developments', dev.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveLandingPage(lp: LandingPage, isNew: boolean): Promise<void> {
  const path = `landingPages/${lp.id}`;
  const payload = stripUndefined({
    ...lp,
    createdAt: isNew ? serverTimestamp() : lp.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  try {
    await setDoc(doc(db, 'landingPages', lp.id), payload);
    await writeBackupAndAudit(
      'landingPages',
      { id: lp.id },
      isNew ? 'create_landing' : 'update_landing',
      'landingPage',
      lp.id,
      `Landing page salva: ${lp.headline}`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteLandingPage(lp: LandingPage): Promise<void> {
  const path = `landingPages/${lp.id}`;
  try {
    await deleteDoc(doc(db, 'landingPages', lp.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateLeadStatus(
  leadId: string,
  status: LeadStatus,
  notes?: string
): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await updateDoc(
      doc(db, 'leads', leadId),
      stripUndefined({
        status,
        notes: notes?.slice(0, 2000),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteLead(leadId: string): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await deleteDoc(doc(db, 'leads', leadId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createAiJobRecord(job: Omit<AiJob, 'id' | 'createdAt'>): Promise<AiJob> {
  const id = generateId('ai');
  const payload = stripUndefined({
    ...job,
    id,
    createdAt: serverTimestamp(),
  });
  await setDoc(doc(db, 'aiJobs', id), payload);
  return { ...job, id };
}
