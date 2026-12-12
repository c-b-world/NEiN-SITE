import type {
  Article,
  FaqItem,
  PolicyDocument,
  ReleaseNote,
  ServiceComponentStatus,
  SiteSettings,
} from '../types/portal';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getSupabaseDisplayUrl(): string {
  if (!SUPABASE_URL) return '未接続（静的JSONモード）';
  try {
    return new URL(SUPABASE_URL).host;
  } catch {
    return '設定エラー';
  }
}

interface SupabaseAuthResponse {
  access_token?: string;
  user?: { id: string; email?: string };
  error_description?: string;
  msg?: string;
}

async function supabaseFetch<T>(
  endpoint: string,
  options: {
    method?: string;
    token?: string | null;
    body?: unknown;
    prefer?: string;
  } = {},
): Promise<{ data: T | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: 'Supabaseは設定されていません。' };
  }

  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  } else {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  if (options.prefer) {
    headers.Prefer = options.prefer;
  }

  try {
    const res = await fetch(`${SUPABASE_URL.replace(/\/+$/, '')}${endpoint}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const errBody = (await res.json()) as { message?: string; error_description?: string; msg?: string };
        msg = errBody.message || errBody.error_description || errBody.msg || msg;
      } catch {
        // ignore body parse failure
      }
      return { data: null, error: msg };
    }
    if (res.status === 204) {
      return { data: null, error: null };
    }
    const json = (await res.json()) as T;
    return { data: json, error: null };
  } catch {
    return { data: null, error: '外部データベースへの接続に失敗しました。オフラインまたは停止中の可能性があります。' };
  }
}

/**
 * Signs in an existing manually registered admin via Supabase GoTrue Password Grant.
 * Never embeds credentials or service_role keys; verifies admin role via RLS-protected admin_users table.
 */
export async function signInSupabaseAdmin(
  email: string,
  password: string,
): Promise<{
  ok: boolean;
  accessToken?: string;
  email?: string;
  error?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: 'Supabase環境変数が未設定です。' };
  }

  const res = await supabaseFetch<SupabaseAuthResponse>('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email: email.trim(), password },
  });

  if (res.error || !res.data?.access_token || !res.data.user?.id) {
    return {
      ok: false,
      error: '認証に失敗しました。メールアドレスまたはパスワードを確認してください。',
    };
  }

  // Verify admin_users record under database RLS using the user's bearer token
  const adminCheck = await supabaseFetch<Array<{ user_id: string; role: string }>>(
    `/rest/v1/admin_users?user_id=eq.${encodeURIComponent(res.data.user.id)}&select=user_id,role`,
    { token: res.data.access_token },
  );

  if (adminCheck.error || !adminCheck.data || adminCheck.data.length === 0) {
    return {
      ok: false,
      error: 'このアカウントには管理者権限（admin_users）が付与されていません。',
    };
  }

  return {
    ok: true,
    accessToken: res.data.access_token,
    email: res.data.user.email || email.trim(),
  };
}

export async function signOutSupabaseAdmin(token: string | null): Promise<void> {
  if (!isSupabaseConfigured() || !token) return;
  await supabaseFetch('/auth/v1/logout', { method: 'POST', token });
}

export async function fetchPublicSupabaseData(): Promise<{
  articles?: Article[];
  releases?: ReleaseNote[];
  serviceStatuses?: ServiceComponentStatus[];
  faqs?: FaqItem[];
  policies?: PolicyDocument[];
  siteSettings?: SiteSettings;
} | null> {
  if (!isSupabaseConfigured()) return null;

  const [articlesRes, releasesRes, statusRes, faqRes, policyRes, settingsRes] = await Promise.all([
    supabaseFetch<Article[]>('/rest/v1/articles?status=eq.published&order=published_at.desc'),
    supabaseFetch<ReleaseNote[]>('/rest/v1/releases?status=eq.published&order=release_date.desc'),
    supabaseFetch<ServiceComponentStatus[]>('/rest/v1/service_status?order=id.asc'),
    supabaseFetch<FaqItem[]>('/rest/v1/faq?order=sort_order.asc'),
    supabaseFetch<PolicyDocument[]>('/rest/v1/policies?order=slug.asc'),
    supabaseFetch<Array<{ config: SiteSettings }>>('/rest/v1/site_settings?id=eq.default&select=config'),
  ]);

  if (articlesRes.error && releasesRes.error && statusRes.error) {
    return null;
  }

  return {
    articles: articlesRes.data ?? undefined,
    releases: releasesRes.data ?? undefined,
    serviceStatuses: statusRes.data ?? undefined,
    faqs: faqRes.data ?? undefined,
    policies: policyRes.data ?? undefined,
    siteSettings: settingsRes.data?.[0]?.config ?? undefined,
  };
}

export async function upsertSupabaseArticle(article: Article, token: string): Promise<{ error: string | null }> {
  const res = await supabaseFetch('/rest/v1/articles', {
    method: 'POST',
    token,
    prefer: 'resolution=merge-duplicates',
    body: {
      id: article.id,
      slug: article.slug,
      type: article.type,
      title: article.title,
      summary: article.summary,
      content: article.content,
      category: article.category,
      tags: article.tags,
      thumbnail_url: article.thumbnailUrl,
      thumbnail_alt: article.thumbnailAlt,
      author: article.author,
      published_at: article.publishedAt,
      updated_at: article.updatedAt,
      pinned: article.pinned,
      status: article.status,
    },
  });
  return { error: res.error };
}

export async function deleteSupabaseArticle(id: string, token: string): Promise<{ error: string | null }> {
  const res = await supabaseFetch(`/rest/v1/articles?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
  return { error: res.error };
}
