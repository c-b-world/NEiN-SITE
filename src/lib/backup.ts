import type { Article, PortalDataset, SiteSettings } from '../types/portal';
import { sanitizeUrl } from './markdown';

export const BACKUP_SCHEMA_VERSION = '1.0.0';
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB free-tier safeguard
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.avif'];

export interface ArticlesBackupPayload {
  schemaVersion: string;
  kind: 'nein-articles-backup';
  exportedAt: string;
  articles: Article[];
}

export interface SiteSettingsBackupPayload {
  schemaVersion: string;
  kind: 'nein-site-settings-backup';
  exportedAt: string;
  siteSettings: SiteSettings;
}

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors: string[];
  summary?: string;
}

const SENSITIVE_KEY_PATTERN = /(password|secret|token|service_role|private_key|api_key)/i;

/**
 * Strips any accidental sensitive keys before exporting backup JSON.
 */
export function stripSensitiveKeys<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripSensitiveKeys(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(k)) continue;
      out[k] = stripSensitiveKeys(v);
    }
    return out as T;
  }
  return input;
}

export function buildArticlesBackup(articles: Article[]): ArticlesBackupPayload {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    kind: 'nein-articles-backup',
    exportedAt: new Date().toISOString(),
    articles: stripSensitiveKeys(articles),
  };
}

export function buildSiteSettingsBackup(siteSettings: SiteSettings): SiteSettingsBackupPayload {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    kind: 'nein-site-settings-backup',
    exportedAt: new Date().toISOString(),
    siteSettings: stripSensitiveKeys(siteSettings),
  };
}

export function buildPublicPortalBundle(dataset: PortalDataset): PortalDataset {
  // Public static bundle strictly excludes unpublished drafts and private articles
  const publicArticles = dataset.articles.filter((a) => a.status === 'published');
  const publicReleases = dataset.releases.filter((r) => r.status === 'published');
  return stripSensitiveKeys({
    ...dataset,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    articles: publicArticles,
    releases: publicReleases,
  });
}

function validateArticleItem(item: unknown, index: number): string[] {
  const errs: string[] = [];
  if (!item || typeof item !== 'object') {
    return [`記事[${index}]: オブジェクト形式ではありません。`];
  }
  const a = item as Record<string, unknown>;
  if (typeof a.id !== 'string' || !a.id.trim()) errs.push(`記事[${index}]: id が必須です。`);
  if (typeof a.slug !== 'string' || !a.slug.trim()) errs.push(`記事[${index}]: slug が必須です。`);
  if (a.type !== 'news' && a.type !== 'blog') errs.push(`記事[${index}]: type は news または blog である必要があります。`);
  if (typeof a.title !== 'string' || !a.title.trim()) errs.push(`記事[${index}]: title が必須です。`);
  if (typeof a.content !== 'string') errs.push(`記事[${index}]: content が文字列ではありません。`);
  if (a.status !== 'published' && a.status !== 'draft' && a.status !== 'private') {
    errs.push(`記事[${index}]: status の値が不正です。`);
  }
  if (typeof a.thumbnailUrl === 'string' && a.thumbnailUrl.trim() !== '') {
    if (!sanitizeUrl(a.thumbnailUrl, true)) {
      errs.push(`記事[${index}]: thumbnailUrl に安全でないスキームが含まれています。`);
    }
  }
  return errs;
}

export function validateArticlesImport(rawJson: string): ValidationResult<Article[]> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errors: ['JSONの構文解析に失敗しました。ファイル形式を確認してください。'] };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errors: ['JSONルートはオブジェクトである必要があります。'] };
  }

  const obj = parsed as Record<string, unknown>;
  if (typeof obj.schemaVersion !== 'string') {
    return { ok: false, errors: ['schemaVersion が見つかりません。NEiNバックアップ形式ではありません。'] };
  }

  if (!Array.isArray(obj.articles)) {
    return { ok: false, errors: ['articles 配列が見つかりません。'] };
  }

  const errors: string[] = [];
  obj.articles.forEach((item, idx) => {
    errors.push(...validateArticleItem(item, idx));
  });

  if (errors.length > 0) {
    return { ok: false, errors: errors.slice(0, 10) };
  }

  const sanitized = stripSensitiveKeys(obj.articles as Article[]);
  const newsCount = sanitized.filter((a) => a.type === 'news').length;
  const blogCount = sanitized.filter((a) => a.type === 'blog').length;

  return {
    ok: true,
    data: sanitized,
    errors: [],
    summary: `全 ${sanitized.length} 件（お知らせ ${newsCount} 件 / ブログ ${blogCount} 件・スキーマ v${obj.schemaVersion}）`,
  };
}

export function validateSiteSettingsImport(rawJson: string): ValidationResult<SiteSettings> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errors: ['JSONの構文解析に失敗しました。'] };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errors: ['JSONルートはオブジェクトである必要があります。'] };
  }

  const obj = parsed as Record<string, unknown>;
  if (typeof obj.schemaVersion !== 'string') {
    return { ok: false, errors: ['schemaVersion が見つかりません。'] };
  }

  const settings = obj.siteSettings as Record<string, unknown> | undefined;
  if (!settings || typeof settings !== 'object') {
    return { ok: false, errors: ['siteSettings オブジェクトが見つかりません。'] };
  }

  const errors: string[] = [];
  if (typeof settings.siteName !== 'string' || !settings.siteName.trim()) {
    errors.push('siteName が必須です。');
  }
  if (typeof settings.appLaunchUrl !== 'string' || !sanitizeUrl(settings.appLaunchUrl, false)) {
    errors.push('appLaunchUrl は有効な https:// または http:// URL である必要があります。');
  }
  if (typeof settings.logoImageUrl === 'string' && settings.logoImageUrl.trim() !== '') {
    if (!sanitizeUrl(settings.logoImageUrl, true)) {
      errors.push('logoImageUrl に安全でないURLが含まれています。');
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const sanitized = stripSensitiveKeys(settings as unknown as SiteSettings);
  return {
    ok: true,
    data: sanitized,
    errors: [],
    summary: `サイト名「${sanitized.siteName}」（スキーマ v${obj.schemaVersion}）`,
  };
}

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageUrl(url: string): ImageValidationResult {
  const trimmed = url.trim();
  if (!trimmed) return { valid: true };
  const safe = sanitizeUrl(trimmed, true);
  if (!safe) {
    return { valid: false, error: 'https://、http://、またはリポジトリ内相対パスのみ指定できます。' };
  }
  const cleanPath = trimmed.split('?')[0].split('#')[0].toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => cleanPath.endsWith(ext));
  if (!hasValidExt) {
    return {
      valid: false,
      error: `対応画像形式（${ALLOWED_IMAGE_EXTENSIONS.join(', ')}）のURLを指定してください。`,
    };
  }
  return { valid: true };
}

export function validateImageFile(file: { size: number; type: string; name: string }): ImageValidationResult {
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: '画像サイズは無料枠保護のため 2MB 以下にしてください。' };
  }
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/avif'];
  if (!allowedMimes.includes(file.type)) {
    return { valid: false, error: '対応形式は JPEG / PNG / WebP / SVG / AVIF のみです。' };
  }
  return { valid: true };
}
