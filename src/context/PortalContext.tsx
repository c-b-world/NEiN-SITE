import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AdminSession,
  Article,
  ConnectionMode,
  FaqItem,
  PolicyDocument,
  PortalDataset,
  ReleaseNote,
  ServiceComponentStatus,
  SiteSettings,
} from '../types/portal';
import { SEED_PORTAL_DATA } from '../data/seedData';
import {
  deleteSupabaseArticle,
  fetchPublicSupabaseData,
  isSupabaseConfigured,
  signInSupabaseAdmin,
  signOutSupabaseAdmin,
  upsertSupabaseArticle,
} from '../lib/supabaseClient';
import {
  checkIsVerifiedFirebaseAdmin,
  deleteFirestoreArticle,
  deleteFirestoreFaq,
  deleteFirestoreRelease,
  fetchPublicFaqsAndPoliciesOnce,
  isFirebaseConfigured,
  signInWithGoogleAdmin,
  signOutFirebaseAdmin,
  subscribeArticlesRealtime,
  subscribeFirebaseAuth,
  subscribeReleasesRealtime,
  subscribeServiceStatusesRealtime,
  subscribeSiteSettingsRealtime,
  syncSeedDatasetToFirestore,
  testFirebaseConnection,
  upsertFirestoreArticle,
  upsertFirestoreFaq,
  upsertFirestorePolicy,
  upsertFirestoreRelease,
  upsertFirestoreServiceStatus,
  upsertFirestoreSiteSettings,
} from '../lib/firebase';

const DATA_STORAGE_KEY = 'nein_portal_dataset_v1';
const BACKUP_META_KEY = 'nein_portal_last_backup_at';
const REALTIME_CHANNEL_NAME = 'nein_portal_realtime_v1';

interface PortalContextValue {
  dataset: PortalDataset;
  loading: boolean;
  authReady: boolean;
  connectionMode: ConnectionMode;
  lastRealtimeSyncAt: string | null;
  realtimeError: string | null;
  firestoreHasRemoteArticles: boolean;
  lastBackupAt: string | null;
  hasLocalOverrides: boolean;
  adminSession: AdminSession;
  // Admin auth actions
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  enterLocalOfflineAdminMode: () => void;
  logoutAdmin: () => Promise<void>;
  syncSeedToCloud: () => Promise<{ ok: boolean; syncedCount?: number; error?: string }>;
  // Data CRUD actions
  saveArticle: (article: Article) => Promise<{ error?: string }>;
  deleteArticle: (id: string) => Promise<{ error?: string }>;
  duplicateArticle: (id: string) => Promise<Article | null>;
  saveRelease: (release: ReleaseNote) => Promise<void>;
  deleteRelease: (id: string) => Promise<void>;
  saveFaq: (faq: FaqItem) => Promise<void>;
  deleteFaq: (id: string) => Promise<void>;
  updateServiceStatus: (status: ServiceComponentStatus) => Promise<void>;
  updatePolicy: (policy: PolicyDocument) => Promise<void>;
  updateSiteSettings: (settings: SiteSettings) => Promise<void>;
  // Backup & Reset actions
  replaceArticlesFromImport: (articles: Article[]) => void;
  replaceSiteSettingsFromImport: (settings: SiteSettings) => void;
  recordBackupTimestamp: () => string;
  resetLocalDataToSeed: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function loadLocalDataset(): { data: PortalDataset; hasOverrides: boolean } {
  try {
    const raw = window.localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return { data: SEED_PORTAL_DATA, hasOverrides: false };
    const parsed = JSON.parse(raw) as Partial<PortalDataset>;
    if (!Array.isArray(parsed.articles) || !parsed.siteSettings) {
      return { data: SEED_PORTAL_DATA, hasOverrides: false };
    }
    return {
      data: {
        schemaVersion: parsed.schemaVersion || SEED_PORTAL_DATA.schemaVersion,
        exportedAt: parsed.exportedAt || SEED_PORTAL_DATA.exportedAt,
        articles: parsed.articles,
        releases: Array.isArray(parsed.releases) ? parsed.releases : SEED_PORTAL_DATA.releases,
        serviceStatuses: Array.isArray(parsed.serviceStatuses)
          ? parsed.serviceStatuses
          : SEED_PORTAL_DATA.serviceStatuses,
        faqs: Array.isArray(parsed.faqs) ? parsed.faqs : SEED_PORTAL_DATA.faqs,
        policies: Array.isArray(parsed.policies) ? parsed.policies : SEED_PORTAL_DATA.policies,
        siteSettings: parsed.siteSettings,
      },
      hasOverrides: true,
    };
  } catch {
    return { data: SEED_PORTAL_DATA, hasOverrides: false };
  }
}

function mergeById<T extends { id: string }>(remote: T[], fallback: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of fallback) map.set(item.id, item);
  for (const item of remote) map.set(item.id, item);
  return Array.from(map.values());
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const firebaseEnabled = isFirebaseConfigured();
  const supabaseEnabled = !firebaseEnabled && isSupabaseConfigured();

  const initial = useMemo(() => loadLocalDataset(), []);
  const [dataset, setDataset] = useState<PortalDataset>(initial.data);
  const [hasLocalOverrides, setHasLocalOverrides] = useState<boolean>(initial.hasOverrides);
  const [loading, setLoading] = useState<boolean>(true);
  const [authReady, setAuthReady] = useState<boolean>(!firebaseEnabled);
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>(
    firebaseEnabled ? 'firebase-realtime' : supabaseEnabled ? 'supabase-connected' : 'static-local',
  );
  const [lastRealtimeSyncAt, setLastRealtimeSyncAt] = useState<string | null>(null);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);
  const [firestoreHasRemoteArticles, setFirestoreHasRemoteArticles] = useState<boolean>(false);
  const remoteSettingsExistsRef = useRef<boolean>(false);

  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(BACKUP_META_KEY);
    } catch {
      return null;
    }
  });

  const [adminSession, setAdminSession] = useState<AdminSession>(() => ({
    mode: firebaseEnabled
      ? 'firebase-realtime'
      : supabaseEnabled
        ? 'supabase-connected'
        : 'static-local',
    authenticated: !firebaseEnabled && !supabaseEnabled,
    uid: null,
    email: null,
    displayName: null,
    accessToken: null,
    isAdminVerified: !firebaseEnabled && !supabaseEnabled,
    localOfflineOverride: false,
  }));

  const broadcastRef = useRef<BroadcastChannel | null>(null);

  // Cross-tab instant local sync via BroadcastChannel & StorageEvent
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel(REALTIME_CHANNEL_NAME);
        broadcastRef.current = ch;
        ch.onmessage = (event) => {
          if (event.data && event.data.type === 'dataset-updated' && event.data.dataset) {
            setDataset(event.data.dataset as PortalDataset);
            setLastRealtimeSyncAt(new Date().toISOString());
          }
        };
      } catch {
        broadcastRef.current = null;
      }
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === DATA_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as PortalDataset;
          if (Array.isArray(parsed.articles) && parsed.siteSettings) {
            setDataset(parsed);
            setLastRealtimeSyncAt(new Date().toISOString());
          }
        } catch {
          // ignore malformed storage payloads
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      broadcastRef.current?.close();
      broadcastRef.current = null;
    };
  }, []);

  // Firebase Auth Readiness Gate & Connection Validation
  useEffect(() => {
    if (!firebaseEnabled) return;
    let active = true;

    void testFirebaseConnection().then((status) => {
      if (!active) return;
      if (status === 'offline') {
        setConnectionMode('firebase-error');
        setRealtimeError('Firebaseへ接続できないため、ローカル／静的データで表示しています。');
      }
    });

    const unsubAuth = subscribeFirebaseAuth((user) => {
      void (async () => {
        if (!active) return;
        if (user) {
          const isAdmin = await checkIsVerifiedFirebaseAdmin(user);
          if (!active) return;
          setAdminSession((prev) => ({
            mode: 'firebase-realtime',
            authenticated: isAdmin || Boolean(prev.localOfflineOverride),
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            accessToken: null,
            isAdminVerified: isAdmin,
            localOfflineOverride: isAdmin ? false : prev.localOfflineOverride,
          }));
        } else {
          setAdminSession((prev) => ({
            mode: 'firebase-realtime',
            authenticated: Boolean(prev.localOfflineOverride),
            uid: null,
            email: null,
            displayName: null,
            accessToken: null,
            isAdminVerified: false,
            localOfflineOverride: prev.localOfflineOverride,
          }));
        }
        setAuthReady(true);
      })();
    });

    return () => {
      active = false;
      unsubAuth();
    };
  }, [firebaseEnabled]);

  // Firebase Real-Time Subscriptions (onSnapshot) — Runs once authReady is true
  const isFirebaseAdmin = firebaseEnabled && adminSession.isAdminVerified && Boolean(adminSession.uid);

  useEffect(() => {
    if (!firebaseEnabled || !authReady) return;
    let active = true;

    const handleSubError = (err: unknown) => {
      if (!active) return;
      const msg = err instanceof Error ? err.message : String(err);
      setConnectionMode('firebase-error');
      setRealtimeError(
        msg.toLowerCase().includes('quota')
          ? 'Firestore無料枠の上限に達しました。静的データで閲覧を継続しています。'
          : 'リアルタイム同期に接続できなかったため、静的データで表示しています。',
      );
      setLoading(false);
    };

    const unsubSettings = subscribeSiteSettingsRealtime(
      (remoteSettings) => {
        if (!active) return;
        remoteSettingsExistsRef.current = Boolean(remoteSettings);
        if (remoteSettings) {
          setDataset((prev) => ({ ...prev, siteSettings: remoteSettings }));
          setLastRealtimeSyncAt(new Date().toISOString());
        }
        setConnectionMode('firebase-realtime');
        setRealtimeError(null);
      },
      handleSubError,
    );

    const unsubArticles = subscribeArticlesRealtime(
      isFirebaseAdmin,
      (remoteArticles) => {
        if (!active) return;
        setFirestoreHasRemoteArticles(remoteArticles.length > 0);
        setDataset((prev) => {
          if (remoteArticles.length === 0) {
            return prev;
          }
          // If full seed sync was completed (site_settings/main exists), Firestore is the complete source of truth.
          // Otherwise merge live Firestore posts on top of seed/local data so new posts appear immediately!
          const nextArticles = remoteSettingsExistsRef.current
            ? remoteArticles
            : mergeById(remoteArticles, prev.articles);
          return { ...prev, articles: nextArticles };
        });
        setLastRealtimeSyncAt(new Date().toISOString());
        setConnectionMode('firebase-realtime');
        setRealtimeError(null);
        setLoading(false);
      },
      handleSubError,
    );

    const unsubReleases = subscribeReleasesRealtime(
      isFirebaseAdmin,
      (remoteReleases) => {
        if (!active) return;
        if (remoteReleases.length > 0) {
          setDataset((prev) => ({
            ...prev,
            releases: remoteSettingsExistsRef.current
              ? remoteReleases
              : mergeById(remoteReleases, prev.releases),
          }));
          setLastRealtimeSyncAt(new Date().toISOString());
        }
      },
      handleSubError,
    );

    const unsubStatuses = subscribeServiceStatusesRealtime(
      (remoteStatuses) => {
        if (!active) return;
        if (remoteStatuses.length > 0) {
          setDataset((prev) => ({
            ...prev,
            serviceStatuses: mergeById(remoteStatuses, prev.serviceStatuses),
          }));
          setLastRealtimeSyncAt(new Date().toISOString());
        }
      },
      handleSubError,
    );

    // One-time read for rarely-changing FAQs & Policies to conserve free-tier read quota
    void fetchPublicFaqsAndPoliciesOnce()
      .then(({ faqs, policies }) => {
        if (!active) return;
        if (faqs.length > 0 || policies.length > 0) {
          setDataset((prev) => ({
            ...prev,
            faqs: faqs.length > 0 ? mergeById(faqs, prev.faqs) : prev.faqs,
            policies: policies.length > 0 ? mergeById(policies, prev.policies) : prev.policies,
          }));
        }
      })
      .catch(() => {
        // Non-fatal; fallback bundled FAQs & Policies stay visible
      });

    return () => {
      active = false;
      unsubSettings();
      unsubArticles();
      unsubReleases();
      unsubStatuses();
    };
  }, [firebaseEnabled, authReady, isFirebaseAdmin]);

  // Fallback bootstrap when Firebase is not configured (Supabase or Static JSON)
  useEffect(() => {
    if (firebaseEnabled) return;
    let active = true;
    async function bootstrap() {
      try {
        if (supabaseEnabled) {
          const remote = await fetchPublicSupabaseData();
          if (!active) return;
          if (remote) {
            setConnectionMode('supabase-connected');
            setDataset((prev) => ({
              ...prev,
              articles: remote.articles && remote.articles.length > 0 ? remote.articles : prev.articles,
              releases: remote.releases && remote.releases.length > 0 ? remote.releases : prev.releases,
              serviceStatuses:
                remote.serviceStatuses && remote.serviceStatuses.length > 0
                  ? remote.serviceStatuses
                  : prev.serviceStatuses,
              faqs: remote.faqs && remote.faqs.length > 0 ? remote.faqs : prev.faqs,
              policies: remote.policies && remote.policies.length > 0 ? remote.policies : prev.policies,
              siteSettings: remote.siteSettings ?? prev.siteSettings,
            }));
          } else {
            setConnectionMode('supabase-error');
          }
        } else if (!initial.hasOverrides) {
          try {
            const base = import.meta.env.BASE_URL || '/';
            const cleanBase = base.endsWith('/') ? base : `${base}/`;
            const res = await fetch(`${cleanBase}data/portal-data.json`, { cache: 'no-store' });
            if (res.ok) {
              const staticJson = (await res.json()) as Partial<PortalDataset>;
              if (active && Array.isArray(staticJson.articles) && staticJson.siteSettings) {
                setDataset((prev) => ({
                  ...prev,
                  ...staticJson,
                  articles: staticJson.articles || prev.articles,
                  siteSettings: staticJson.siteSettings || prev.siteSettings,
                }));
              }
            }
          } catch {
            // Fall back cleanly to bundled SEED_PORTAL_DATA
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void bootstrap();
    return () => {
      active = false;
    };
  }, [firebaseEnabled, supabaseEnabled, initial.hasOverrides]);

  const persistLocal = useCallback((next: PortalDataset) => {
    setDataset(next);
    setHasLocalOverrides(true);
    setLastRealtimeSyncAt(new Date().toISOString());
    try {
      window.localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    try {
      broadcastRef.current?.postMessage({ type: 'dataset-updated', dataset: next });
    } catch {
      // ignore channel errors
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const res = await signInWithGoogleAdmin();
    if (!res.ok || !res.user) {
      return { ok: false, error: res.error };
    }
    setAdminSession({
      mode: 'firebase-realtime',
      authenticated: true,
      uid: res.user.uid,
      email: res.user.email,
      displayName: res.user.displayName,
      accessToken: null,
      isAdminVerified: true,
      localOfflineOverride: false,
    });
    return { ok: true };
  }, []);

  const enterLocalOfflineAdminMode = useCallback(() => {
    setAdminSession((prev) => ({
      ...prev,
      authenticated: true,
      localOfflineOverride: true,
    }));
  }, []);

  const loginAdmin = useCallback(async (email: string, password: string) => {
    if (!supabaseEnabled) {
      return { ok: true };
    }
    const result = await signInSupabaseAdmin(email, password);
    if (!result.ok || !result.accessToken) {
      return { ok: false, error: result.error };
    }
    setAdminSession({
      mode: 'supabase-connected',
      authenticated: true,
      uid: null,
      email: result.email || email,
      displayName: null,
      accessToken: result.accessToken,
      isAdminVerified: true,
      localOfflineOverride: false,
    });
    return { ok: true };
  }, [supabaseEnabled]);

  const logoutAdmin = useCallback(async () => {
    if (firebaseEnabled) {
      await signOutFirebaseAdmin();
      setAdminSession({
        mode: 'firebase-realtime',
        authenticated: false,
        uid: null,
        email: null,
        displayName: null,
        accessToken: null,
        isAdminVerified: false,
        localOfflineOverride: false,
      });
    } else if (supabaseEnabled) {
      await signOutSupabaseAdmin(adminSession.accessToken);
      setAdminSession({
        mode: 'supabase-connected',
        authenticated: false,
        uid: null,
        email: null,
        displayName: null,
        accessToken: null,
        isAdminVerified: false,
        localOfflineOverride: false,
      });
    }
  }, [firebaseEnabled, supabaseEnabled, adminSession.accessToken]);

  const syncSeedToCloud = useCallback(async () => {
    if (!isFirebaseAdmin || !adminSession.uid) {
      return { ok: false, error: 'Google管理者アカウントでサインインしてください。' };
    }
    try {
      const res = await syncSeedDatasetToFirestore(dataset, adminSession.uid);
      return { ok: true, syncedCount: res.syncedCount };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }, [isFirebaseAdmin, adminSession.uid, dataset]);

  const saveArticle = useCallback(
    async (article: Article): Promise<{ error?: string }> => {
      if (isFirebaseAdmin && adminSession.uid) {
        const res = await upsertFirestoreArticle(article, adminSession.uid);
        if (res.error) return { error: res.error };
      } else if (supabaseEnabled && adminSession.accessToken) {
        const res = await upsertSupabaseArticle(article, adminSession.accessToken);
        if (res.error) return { error: res.error };
      }
      const exists = dataset.articles.some((a) => a.id === article.id);
      const nextArticles = exists
        ? dataset.articles.map((a) => (a.id === article.id ? article : a))
        : [article, ...dataset.articles];
      persistLocal({ ...dataset, articles: nextArticles });
      return {};
    },
    [isFirebaseAdmin, adminSession.uid, adminSession.accessToken, supabaseEnabled, dataset, persistLocal],
  );

  const deleteArticle = useCallback(
    async (id: string): Promise<{ error?: string }> => {
      if (isFirebaseAdmin && adminSession.uid) {
        const res = await deleteFirestoreArticle(id);
        if (res.error) return { error: res.error };
      } else if (supabaseEnabled && adminSession.accessToken) {
        const res = await deleteSupabaseArticle(id, adminSession.accessToken);
        if (res.error) return { error: res.error };
      }
      persistLocal({
        ...dataset,
        articles: dataset.articles.filter((a) => a.id !== id),
      });
      return {};
    },
    [isFirebaseAdmin, adminSession.uid, adminSession.accessToken, supabaseEnabled, dataset, persistLocal],
  );

  const duplicateArticle = useCallback(
    async (id: string): Promise<Article | null> => {
      const target = dataset.articles.find((a) => a.id === id);
      if (!target) return null;
      const nowDate = new Date().toISOString().slice(0, 10);
      const copy: Article = {
        ...target,
        id: `${target.type}-${Date.now()}`,
        slug: `${target.slug}-copy-${Date.now().toString().slice(-4)}`,
        title: `${target.title}（複製）`,
        status: 'draft',
        pinned: false,
        updatedAt: nowDate,
        createdBy: adminSession.uid || target.createdBy,
      };
      await saveArticle(copy);
      return copy;
    },
    [adminSession.uid, dataset.articles, saveArticle],
  );

  const saveRelease = useCallback(
    async (release: ReleaseNote) => {
      if (isFirebaseAdmin && adminSession.uid) {
        await upsertFirestoreRelease(release, adminSession.uid);
      }
      const exists = dataset.releases.some((r) => r.id === release.id);
      const nextReleases = exists
        ? dataset.releases.map((r) => (r.id === release.id ? release : r))
        : [release, ...dataset.releases];
      persistLocal({ ...dataset, releases: nextReleases });
    },
    [isFirebaseAdmin, adminSession.uid, dataset, persistLocal],
  );

  const deleteRelease = useCallback(
    async (id: string) => {
      if (isFirebaseAdmin && adminSession.uid) {
        await deleteFirestoreRelease(id);
      }
      persistLocal({ ...dataset, releases: dataset.releases.filter((r) => r.id !== id) });
    },
    [isFirebaseAdmin, adminSession.uid, dataset, persistLocal],
  );

  const saveFaq = useCallback(
    async (faq: FaqItem) => {
      if (isFirebaseAdmin && adminSession.uid) {
        await upsertFirestoreFaq(faq);
      }
      const exists = dataset.faqs.some((f) => f.id === faq.id);
      const nextFaqs = exists
        ? dataset.faqs.map((f) => (f.id === faq.id ? faq : f))
        : [...dataset.faqs, faq];
      persistLocal({ ...dataset, faqs: nextFaqs });
    },
    [isFirebaseAdmin, adminSession.uid, dataset, persistLocal],
  );

  const deleteFaq = useCallback(
    async (id: string) => {
      if (isFirebaseAdmin && adminSession.uid) {
        await deleteFirestoreFaq(id);
      }
      persistLocal({ ...dataset, faqs: dataset.faqs.filter((f) => f.id !== id) });
    },
    [isFirebaseAdmin, adminSession.uid, dataset, persistLocal],
  );

  const updateServiceStatus = useCallback(
    async (status: ServiceComponentStatus) => {
      if (isFirebaseAdmin && adminSession.uid) {
        await upsertFirestoreServiceStatus(status);
      }
      const next = dataset.serviceStatuses.map((s) => (s.id === status.id ? status : s));
      persistLocal({ ...dataset, serviceStatuses: next });
    },
    [isFirebaseAdmin, adminSession.uid, dataset, persistLocal],
  );

  const updatePolicy = useCallback(
    async (policy: PolicyDocument) => {
      if (isFirebaseAdmin && adminSession.uid) {
        await upsertFirestorePolicy(policy);
      }
      const next = dataset.policies.map((p) => (p.id === policy.id ? policy : p));
      persistLocal({ ...dataset, policies: next });
    },
    [isFirebaseAdmin, adminSession.uid, dataset, persistLocal],
  );

  const updateSiteSettings = useCallback(
    async (siteSettings: SiteSettings) => {
      if (isFirebaseAdmin && adminSession.uid) {
        await upsertFirestoreSiteSettings(siteSettings);
      }
      persistLocal({ ...dataset, siteSettings });
    },
    [isFirebaseAdmin, adminSession.uid, dataset, persistLocal],
  );

  const replaceArticlesFromImport = useCallback(
    (articles: Article[]) => {
      persistLocal({ ...dataset, articles });
    },
    [dataset, persistLocal],
  );

  const replaceSiteSettingsFromImport = useCallback(
    (siteSettings: SiteSettings) => {
      persistLocal({ ...dataset, siteSettings });
    },
    [dataset, persistLocal],
  );

  const recordBackupTimestamp = useCallback(() => {
    const iso = new Date().toISOString();
    setLastBackupAt(iso);
    try {
      window.localStorage.setItem(BACKUP_META_KEY, iso);
    } catch {
      // ignore
    }
    return iso;
  }, []);

  const resetLocalDataToSeed = useCallback(() => {
    try {
      window.localStorage.removeItem(DATA_STORAGE_KEY);
    } catch {
      // ignore
    }
    setDataset(SEED_PORTAL_DATA);
    setHasLocalOverrides(false);
    try {
      broadcastRef.current?.postMessage({ type: 'dataset-updated', dataset: SEED_PORTAL_DATA });
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<PortalContextValue>(
    () => ({
      dataset,
      loading,
      authReady,
      connectionMode,
      lastRealtimeSyncAt,
      realtimeError,
      firestoreHasRemoteArticles,
      lastBackupAt,
      hasLocalOverrides,
      adminSession,
      loginWithGoogle,
      loginAdmin,
      enterLocalOfflineAdminMode,
      logoutAdmin,
      syncSeedToCloud,
      saveArticle,
      deleteArticle,
      duplicateArticle,
      saveRelease,
      deleteRelease,
      saveFaq,
      deleteFaq,
      updateServiceStatus,
      updatePolicy,
      updateSiteSettings,
      replaceArticlesFromImport,
      replaceSiteSettingsFromImport,
      recordBackupTimestamp,
      resetLocalDataToSeed,
    }),
    [
      dataset,
      loading,
      authReady,
      connectionMode,
      lastRealtimeSyncAt,
      realtimeError,
      firestoreHasRemoteArticles,
      lastBackupAt,
      hasLocalOverrides,
      adminSession,
      loginWithGoogle,
      loginAdmin,
      enterLocalOfflineAdminMode,
      logoutAdmin,
      syncSeedToCloud,
      saveArticle,
      deleteArticle,
      duplicateArticle,
      saveRelease,
      deleteRelease,
      saveFaq,
      deleteFaq,
      updateServiceStatus,
      updatePolicy,
      updateSiteSettings,
      replaceArticlesFromImport,
      replaceSiteSettingsFromImport,
      recordBackupTimestamp,
      resetLocalDataToSeed,
    ],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
