import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  Article,
  FaqItem,
  PolicyDocument,
  PortalDataset,
  ReleaseNote,
  ServiceComponentStatus,
  SiteSettings,
} from '../types/portal';
import {
  sanitizeFaqPayload,
  sanitizePolicyPayload,
  sanitizeReleasePayload,
  sanitizeServiceStatusPayload,
  sanitizeSiteSettingsPayload,
  validateAndSanitizeArticlePayload,
} from './firebaseValidation';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'y0h4kun0@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let app: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let connectionTested = false;

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig &&
      typeof firebaseConfig.apiKey === 'string' &&
      firebaseConfig.apiKey.length > 0 &&
      typeof firebaseConfig.projectId === 'string' &&
      firebaseConfig.projectId.length > 0 &&
      firebaseConfig.projectId !== 'remixed-project-id',
  );
}

export function getFirebaseProjectInfo(): { projectId: string; databaseId: string } {
  return {
    projectId: firebaseConfig.projectId || '',
    databaseId: firebaseConfig.firestoreDatabaseId || '(default)',
  };
}

export function getFirebaseServices(): { app: FirebaseApp; db: Firestore; auth: Auth } {
  if (!app) {
    app = initializeApp(firebaseConfig);
    dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    authInstance = getAuth(app);
  }
  return { app, db: dbInstance!, auth: authInstance! };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const currentUser = authInstance?.currentUser ?? null;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isQuotaExceededError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return msg.toLowerCase().includes('quota exceeded') || msg.toLowerCase().includes('resource-exhausted');
}

export function getQuotaUpgradeLink(): string {
  const { projectId, databaseId } = getFirebaseProjectInfo();
  return `https://console.firebase.google.com/project/${projectId}/firestore/databases/${databaseId}/data?openUpgradeDialog=true`;
}

export async function testFirebaseConnection(): Promise<'online' | 'offline'> {
  if (!isFirebaseConfigured()) return 'offline';
  const { db } = getFirebaseServices();
  if (connectionTested) return 'online';
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return 'online';
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return 'offline';
    }
    // Permission denied on /test/connection confirms live server reachability
    return 'online';
  }
}

export function subscribeFirebaseAuth(callback: (user: User | null) => void): Unsubscribe {
  const { auth } = getFirebaseServices();
  return onAuthStateChanged(auth, callback);
}

export async function checkIsVerifiedFirebaseAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const { db } = getFirebaseServices();
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export async function signInWithGoogleAdmin(): Promise<{
  ok: boolean;
  user?: User;
  isAdmin?: boolean;
  error?: string;
}> {
  if (!isFirebaseConfigured()) {
    return { ok: false, error: 'Firebase設定が見つかりません。' };
  }
  const { auth } = getFirebaseServices();
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const credential = await signInWithPopup(auth, provider);
    const isAdmin = await checkIsVerifiedFirebaseAdmin(credential.user);
    if (!isAdmin) {
      await signOut(auth);
      return {
        ok: false,
        error: `このアカウント（${credential.user.email || '不明'}）には管理者権限がありません。承認済み管理者アカウントでサインインしてください。`,
      };
    }
    return { ok: true, user: credential.user, isAdmin: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('popup-closed-by-user')) {
      return { ok: false, error: 'サインインがキャンセルされました。' };
    }
    return { ok: false, error: `Googleサインインに失敗しました: ${msg}` };
  }
}

export async function signOutFirebaseAdmin(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const { auth } = getFirebaseServices();
  await signOut(auth);
}

// -----------------------------------------------------------------------------
// Real-Time Firestore Subscriptions (Bounded with limit() for Free-Tier Quota)
// -----------------------------------------------------------------------------

export function subscribeArticlesRealtime(
  isAdmin: boolean,
  onData: (articles: Article[]) => void,
  onError: (err: unknown) => void,
): Unsubscribe {
  const { db } = getFirebaseServices();
  const colPath = 'articles';
  const q = isAdmin
    ? query(collection(db, colPath), limit(80))
    : query(collection(db, colPath), where('status', '==', 'published'), limit(60));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Article[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: typeof data.id === 'string' ? data.id : d.id,
          slug: typeof data.slug === 'string' ? data.slug : d.id,
          type: data.type === 'blog' ? 'blog' : 'news',
          title: typeof data.title === 'string' ? data.title : '',
          summary: typeof data.summary === 'string' ? data.summary : '',
          content: typeof data.content === 'string' ? data.content : '',
          category: data.category || 'service',
          tags: Array.isArray(data.tags) ? data.tags.filter((x): x is string => typeof x === 'string') : [],
          thumbnailUrl: typeof data.thumbnailUrl === 'string' ? data.thumbnailUrl : '',
          thumbnailAlt: typeof data.thumbnailAlt === 'string' ? data.thumbnailAlt : '',
          author: typeof data.author === 'string' ? data.author : 'IDIO 運営チーム',
          publishedAt: typeof data.publishedAt === 'string' ? data.publishedAt : '',
          updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
          pinned: Boolean(data.pinned),
          status:
            data.status === 'published' || data.status === 'private' ? data.status : 'draft',
          createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function subscribeReleasesRealtime(
  isAdmin: boolean,
  onData: (releases: ReleaseNote[]) => void,
  onError: (err: unknown) => void,
): Unsubscribe {
  const { db } = getFirebaseServices();
  const colPath = 'releases';
  const q = isAdmin
    ? query(collection(db, colPath), limit(40))
    : query(collection(db, colPath), where('status', '==', 'published'), limit(30));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ReleaseNote[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: typeof data.id === 'string' ? data.id : d.id,
          version: typeof data.version === 'string' ? data.version : '',
          releaseDate: typeof data.releaseDate === 'string' ? data.releaseDate : '',
          title: typeof data.title === 'string' ? data.title : '',
          summary: typeof data.summary === 'string' ? data.summary : '',
          added: Array.isArray(data.added) ? data.added : [],
          improved: Array.isArray(data.improved) ? data.improved : [],
          fixed: Array.isArray(data.fixed) ? data.fixed : [],
          knownIssues: Array.isArray(data.knownIssues) ? data.knownIssues : [],
          importantNotes: Array.isArray(data.importantNotes) ? data.importantNotes : [],
          status: data.status === 'draft' ? 'draft' : 'published',
          createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function subscribeServiceStatusesRealtime(
  onData: (statuses: ServiceComponentStatus[]) => void,
  onError: (err: unknown) => void,
): Unsubscribe {
  const { db } = getFirebaseServices();
  const colPath = 'service_statuses';
  const q = query(collection(db, colPath), where('isPublic', '==', true), limit(20));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ServiceComponentStatus[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: typeof data.id === 'string' ? data.id : d.id,
          name: typeof data.name === 'string' ? data.name : '',
          description: typeof data.description === 'string' ? data.description : '',
          manualStatus: data.manualStatus || 'unknown',
          manualMessage: typeof data.manualMessage === 'string' ? data.manualMessage : '',
          updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
          probeUrl: typeof data.probeUrl === 'string' && data.probeUrl ? data.probeUrl : null,
          supportsAutoProbe: Boolean(data.supportsAutoProbe),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function subscribeSiteSettingsRealtime(
  onData: (settings: SiteSettings | null) => void,
  onError: (err: unknown) => void,
): Unsubscribe {
  const { db } = getFirebaseServices();
  const docPath = 'site_settings/main';
  return onSnapshot(
    doc(db, 'site_settings', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      onData({
        siteName: data.siteName || 'NEiN Official Portal',
        organizationName: data.organizationName || 'IDIO',
        catchphrase: data.catchphrase || '',
        serviceDescription: data.serviceDescription || '',
        logoText: data.logoText || 'NEiN',
        logoImageUrl: data.logoImageUrl || '',
        appLaunchUrl: data.appLaunchUrl || 'https://c-b-world.github.io/NEiN/',
        footerCopyright: data.footerCopyright || '',
        footerDisclaimer: data.footerDisclaimer || '',
        contact: data.contact,
        relatedLinks: Array.isArray(data.relatedLinks) ? data.relatedLinks : [],
        maintenanceNotice: data.maintenanceNotice,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, docPath);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export async function fetchPublicFaqsAndPoliciesOnce(): Promise<{
  faqs: FaqItem[];
  policies: PolicyDocument[];
}> {
  const { db } = getFirebaseServices();
  let faqs: FaqItem[] = [];
  let policies: PolicyDocument[] = [];
  try {
    const faqSnap = await getDocs(
      query(collection(db, 'faqs'), where('isPublic', '==', true), limit(50)),
    );
    faqs = faqSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: typeof data.id === 'string' ? data.id : d.id,
        category: data.category || 'faq',
        question: data.question || '',
        answer: data.answer || '',
        order: typeof data.order === 'number' ? data.order : 1,
        updatedAt: data.updatedAt || '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'faqs');
  }

  try {
    const polSnap = await getDocs(
      query(collection(db, 'policies'), where('isPublic', '==', true), limit(20)),
    );
    policies = polSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: typeof data.id === 'string' ? data.id : d.id,
        slug: data.slug,
        title: data.title || '',
        enactedAt: data.enactedAt || '',
        effectiveAt: data.effectiveAt || '',
        revisedAt: data.revisedAt || '',
        version: data.version || '1.0',
        migrationStatus: data.migrationStatus === 'verified' ? 'verified' : 'pending-migration',
        content: data.content || '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'policies');
  }
  return { faqs, policies };
}

// -----------------------------------------------------------------------------
// Admin Real-Time Write Operations (Strictly Blueprint-Sanitized)
// -----------------------------------------------------------------------------

export async function upsertFirestoreArticle(
  article: Article,
  actorUid: string,
): Promise<{ error?: string }> {
  const validated = validateAndSanitizeArticlePayload(article, actorUid);
  if (!validated.ok) return { error: validated.error };
  const { db } = getFirebaseServices();
  const path = `articles/${validated.payload.id}`;
  try {
    await setDoc(doc(db, 'articles', validated.payload.id), {
      ...validated.payload,
      serverUpdatedAt: serverTimestamp(),
    });
    return {};
  } catch (error) {
    if (isQuotaExceededError(error)) {
      return { error: 'Firestore無料枠の上限に達しました。太平洋時間0時にリセットされます。' };
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFirestoreArticle(articleId: string): Promise<{ error?: string }> {
  const { db } = getFirebaseServices();
  const path = `articles/${articleId}`;
  try {
    await deleteDoc(doc(db, 'articles', articleId));
    return {};
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertFirestoreRelease(release: ReleaseNote, actorUid: string): Promise<void> {
  const { db } = getFirebaseServices();
  const payload = sanitizeReleasePayload(release, actorUid);
  const path = `releases/${payload.id}`;
  try {
    await setDoc(doc(db, 'releases', payload.id), {
      ...payload,
      serverUpdatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFirestoreRelease(releaseId: string): Promise<void> {
  const { db } = getFirebaseServices();
  const path = `releases/${releaseId}`;
  try {
    await deleteDoc(doc(db, 'releases', releaseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertFirestoreServiceStatus(status: ServiceComponentStatus): Promise<void> {
  const { db } = getFirebaseServices();
  const payload = sanitizeServiceStatusPayload(status);
  const path = `service_statuses/${payload.id}`;
  try {
    await setDoc(doc(db, 'service_statuses', payload.id), {
      ...payload,
      serverUpdatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertFirestoreFaq(faq: FaqItem): Promise<void> {
  const { db } = getFirebaseServices();
  const payload = sanitizeFaqPayload(faq);
  const path = `faqs/${payload.id}`;
  try {
    await setDoc(doc(db, 'faqs', payload.id), {
      ...payload,
      serverUpdatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFirestoreFaq(faqId: string): Promise<void> {
  const { db } = getFirebaseServices();
  const path = `faqs/${faqId}`;
  try {
    await deleteDoc(doc(db, 'faqs', faqId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertFirestorePolicy(policy: PolicyDocument): Promise<void> {
  const { db } = getFirebaseServices();
  const payload = sanitizePolicyPayload(policy);
  const path = `policies/${payload.id}`;
  try {
    await setDoc(doc(db, 'policies', payload.id), {
      ...payload,
      serverUpdatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertFirestoreSiteSettings(settings: SiteSettings): Promise<void> {
  const { db } = getFirebaseServices();
  const payload = sanitizeSiteSettingsPayload(settings);
  const path = 'site_settings/main';
  try {
    await setDoc(doc(db, 'site_settings', 'main'), {
      ...payload,
      serverUpdatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Explicit one-time admin action to sync bundled seed articles & settings to Firestore.
 * Never called automatically on mount to respect free-tier write quotas.
 */
export async function syncSeedDatasetToFirestore(
  dataset: PortalDataset,
  actorUid: string,
): Promise<{ syncedCount: number }> {
  const { db } = getFirebaseServices();
  const batch = writeBatch(db);
  let syncedCount = 0;

  for (const art of dataset.articles.slice(0, 10)) {
    const validated = validateAndSanitizeArticlePayload(art, actorUid);
    if (validated.ok) {
      batch.set(doc(db, 'articles', validated.payload.id), {
        ...validated.payload,
        serverUpdatedAt: serverTimestamp(),
      });
      syncedCount += 1;
    }
  }

  for (const rel of dataset.releases.slice(0, 5)) {
    const payload = sanitizeReleasePayload(rel, actorUid);
    batch.set(doc(db, 'releases', payload.id), {
      ...payload,
      serverUpdatedAt: serverTimestamp(),
    });
    syncedCount += 1;
  }

  for (const st of dataset.serviceStatuses.slice(0, 6)) {
    const payload = sanitizeServiceStatusPayload(st);
    batch.set(doc(db, 'service_statuses', payload.id), {
      ...payload,
      serverUpdatedAt: serverTimestamp(),
    });
    syncedCount += 1;
  }

  const settingsPayload = sanitizeSiteSettingsPayload(dataset.siteSettings);
  batch.set(doc(db, 'site_settings', 'main'), {
    ...settingsPayload,
    serverUpdatedAt: serverTimestamp(),
  });
  syncedCount += 1;

  try {
    await batch.commit();
    return { syncedCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed_sync');
  }
}
