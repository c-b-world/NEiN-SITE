import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  CloudUpload,
  Copy,
  Database,
  FileText,
  HelpCircle,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Pin,
  Plus,
  Radio,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { filterAndSortArticles } from '../lib/filter';
import { getSupabaseDisplayUrl, isSupabaseConfigured } from '../lib/supabaseClient';
import { getFirebaseProjectInfo, isFirebaseConfigured } from '../lib/firebase';
import { BrandMark } from '../components/BrandMark';
import { ArticleEditor } from './ArticleEditor';
import {
  AdminBackupPanel,
  AdminFaqsPanel,
  AdminPoliciesPanel,
  AdminReleasesPanel,
  AdminSettingsPanel,
  AdminStatusPanel,
} from './AdminSubPanels';
import type { Article, ArticleType, PublishStatus } from '../types/portal';

type AdminSection =
  | 'dashboard'
  | 'news'
  | 'blog'
  | 'releases'
  | 'faqs'
  | 'status'
  | 'policies'
  | 'settings'
  | 'backup';

const NAV_ITEMS: Array<{
  key: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'dashboard', label: 'ダッシュボード', icon: LayoutDashboard },
  { key: 'news', label: 'お知らせ管理', icon: Megaphone },
  { key: 'blog', label: 'ブログ管理', icon: BookOpen },
  { key: 'releases', label: '更新履歴管理', icon: History },
  { key: 'faqs', label: 'FAQ管理', icon: HelpCircle },
  { key: 'status', label: '稼働状況管理', icon: Activity },
  { key: 'policies', label: 'ポリシー管理', icon: ShieldCheck },
  { key: 'settings', label: 'サイト設定', icon: Settings },
  { key: 'backup', label: 'データ管理・同期', icon: Database },
];

export function AdminConsolePage({ navigate }: { navigate: (path: string) => void }) {
  const {
    dataset,
    authReady,
    connectionMode,
    lastRealtimeSyncAt,
    firestoreHasRemoteArticles,
    lastBackupAt,
    adminSession,
    loginWithGoogle,
    loginAdmin,
    enterLocalOfflineAdminMode,
    logoutAdmin,
    syncSeedToCloud,
    saveArticle,
    deleteArticle,
    duplicateArticle,
  } = usePortal();

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [editingArticle, setEditingArticle] = useState<{ type: ArticleType; item: Article | null } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [confirmModal, setConfirmModal] = useState<
    | { kind: 'delete'; article: Article }
    | { kind: 'toggle-status'; article: Article; nextStatus: PublishStatus }
    | null
  >(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [syncNotice, setSyncNotice] = useState('');
  const [syncingSeed, setSyncingSeed] = useState(false);

  const firebaseEnabled = isFirebaseConfigured();
  const supabaseEnabled = !firebaseEnabled && isSupabaseConfigured();
  const isCloudAdminActive = firebaseEnabled && adminSession.isAdminVerified && !adminSession.localOfflineOverride;

  // Gate admin console when Firebase is configured and not signed in (with explicit offline/local fallback)
  if (firebaseEnabled && !adminSession.authenticated) {
    const handleGoogleSignIn = async () => {
      setAuthLoading(true);
      setAuthError('');
      const res = await loginWithGoogle();
      setAuthLoading(false);
      if (!res.ok) {
        setAuthError(res.error || 'Googleサインインに失敗しました。');
      }
    };

    return (
      <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#080C16] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6 shadow-sm">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#0B1220] dark:text-white">
              <BrandMark className="w-6 h-6" />
              <span>NEiN Content Manager</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Firebase Firestore 無料枠による<strong>リアルタイム記事配信</strong>に対応しています。承認済みの管理者 Google アカウントでサインインすると、記事の投稿・編集・削除が全端末へ即時反映されます。
            </p>
          </div>

          {!authReady ? (
            <div className="py-4 text-center text-xs text-slate-500">認証状態を確認中...</div>
          ) : (
            <div className="space-y-3">
              {authError && (
                <p role="alert" className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 text-xs text-rose-700 dark:text-rose-300">
                  {authError}
                </p>
              )}

              <button
                type="button"
                disabled={authLoading}
                onClick={() => void handleGoogleSignIn()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] disabled:opacity-50 transition-colors"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>{authLoading ? '認証確認中...' : 'Google 管理者アカウントでサインイン'}</span>
              </button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <div className="relative flex justify-center text-[11px] text-slate-400">
                  <span className="bg-white dark:bg-slate-900 px-2">または</span>
                </div>
              </div>

              <button
                type="button"
                onClick={enterLocalOfflineAdminMode}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <span>ローカル即時プレビュー／静的JSON編集モードで開く</span>
              </button>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                ※ ローカルモードではこのブラウザ内（複数タブ間でリアルタイム連動）と公開用JSON書き出しのみを行います。全利用者へクラウド即時配信するには Google 管理者サインインをご利用ください。
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full text-center text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            ← 公開ポータルへ戻る
          </button>
        </div>
      </div>
    );
  }

  // Gate admin console when Supabase is configured and user is not authenticated as verified admin_users
  if (supabaseEnabled && !adminSession.authenticated) {
    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!email.trim() || !password) {
        setAuthError('メールアドレスとパスワードを入力してください。');
        return;
      }
      setAuthLoading(true);
      setAuthError('');
      const res = await loginAdmin(email, password);
      setAuthLoading(false);
      if (!res.ok) {
        setAuthError(res.error || '認証に失敗しました。');
      }
    };

    return (
      <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#080C16] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6 shadow-sm">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#0B1220] dark:text-white">
              <BrandMark className="w-6 h-6" />
              <span>NEiN Content Manager</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              手動登録された管理者アカウント（Supabase Auth + RLS `admin_users` 検証）でサインインしてください。一般ユーザー登録は無効化されています。
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="admin-email" className="block text-xs font-medium">
                管理者メールアドレス
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="admin-password" className="block text-xs font-medium">
                パスワード
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            {authError && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] disabled:opacity-50"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>{authLoading ? '検証中...' : '管理者サインイン'}</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full text-center text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            ← 公開ポータルへ戻る
          </button>
        </div>
      </div>
    );
  }

  // Real metrics (never fabricated)
  const totalArticles = dataset.articles.length;
  const publishedCount = dataset.articles.filter((a) => a.status === 'published').length;
  const draftCount = dataset.articles.filter((a) => a.status === 'draft').length;
  const pinnedCount = dataset.articles.filter((a) => a.pinned).length;
  const recentEdited = [...dataset.articles]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  const handleSeedSync = async () => {
    setSyncingSeed(true);
    setSyncNotice('');
    const res = await syncSeedToCloud();
    setSyncingSeed(false);
    if (res.ok) {
      setSyncNotice(`初期データ ${res.syncedCount ?? 0} 件を Firestore へ同期しました。以降の更新は全端末へリアルタイム反映されます。`);
    } else {
      setSyncNotice(`同期に失敗しました: ${res.error || '不明なエラー'}`);
    }
  };

  const renderArticleList = (type: ArticleType) => {
    const list = filterAndSortArticles(
      dataset.articles.filter((a) => a.type === type),
      {
        query: searchQuery,
        statusFilter,
        sortOrder,
        includeUnpublished: true,
      },
    );

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold">
            {type === 'news' ? 'お知らせ管理' : 'ブログ管理'}
          </h2>
          <button
            type="button"
            onClick={() => setEditingArticle({ type, item: null })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] dark:bg-[#0284C7] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{type === 'news' ? '新規お知らせ作成' : '新規ブログ作成'}</span>
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="タイトル・本文・タグを検索..."
              aria-label="管理記事を検索"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
            />
          </div>
          <select
            aria-label="公開状態で絞り込み"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | PublishStatus)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
          >
            <option value="all">すべての状態</option>
            <option value="published">公開中</option>
            <option value="draft">下書き</option>
            <option value="private">非公開</option>
          </select>
          <select
            aria-label="並べ替え"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
          >
            <option value="newest">新しい順</option>
            <option value="oldest">古い順</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="px-4 py-3 font-semibold">タイトル / スラッグ</th>
                <th className="px-4 py-3 font-semibold">状態</th>
                <th className="px-4 py-3 font-semibold">公開日</th>
                <th className="px-4 py-3 font-semibold text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {list.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    条件に一致する記事はありません。
                  </td>
                </tr>
              ) : (
                list.map((article) => (
                  <tr key={article.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 max-w-md">
                      <div className="font-medium text-sm text-[#0B1220] dark:text-white flex items-center gap-1.5">
                        {article.pinned && <Pin className="w-3 h-3 text-[#0F52BA] dark:text-[#38BDF8] shrink-0" aria-label="固定記事" />}
                        <span className="truncate">{article.title}</span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400 mt-0.5 truncate">
                        {article.slug} · {article.category}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          article.status === 'published'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : article.status === 'draft'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-500'
                        }`}
                      >
                        {article.status === 'published' ? '公開中' : article.status === 'draft' ? '下書き' : '非公開'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {article.publishedAt}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingArticle({ type, item: article })}
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          編集
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmModal({
                              kind: 'toggle-status',
                              article,
                              nextStatus: article.status === 'published' ? 'private' : 'published',
                            })
                          }
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {article.status === 'published' ? '非公開化' : '公開'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void saveArticle({ ...article, pinned: !article.pinned })}
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {article.pinned ? '固定解除' : '固定'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void duplicateArticle(article.id)}
                          aria-label={`「${article.title}」を複製`}
                          title="複製"
                          className="p-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmModal({ kind: 'delete', article })}
                          aria-label={`「${article.title}」を削除`}
                          title="削除"
                          className="p-1.5 rounded border border-rose-200 dark:border-rose-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F3F5F9] dark:bg-[#080C15] text-[#0B1220] dark:text-[#F1F5F9] flex flex-col lg:flex-row">
      {/* Dedicated Admin Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-white dark:bg-[#0D1322] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between">
        <div>
          <div className="h-14 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-tight whitespace-nowrap">
              <BrandMark className="w-5 h-5" />
              <span>NEiN Content Manager</span>
            </div>
          </div>

          <nav aria-label="管理メニュー" className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.key && !editingArticle;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setEditingArticle(null);
                    setSection(item.key);
                  }}
                  className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0F52BA] text-white dark:bg-[#0284C7]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          {isCloudAdminActive && adminSession.email && (
            <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] truncate">
              <div className="text-slate-400">サインイン中（管理者）</div>
              <div className="font-mono font-medium truncate">{adminSession.email}</div>
            </div>
          )}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>公開サイトへ戻る</span>
          </button>
          {(firebaseEnabled || supabaseEnabled) && (
            <button
              type="button"
              onClick={() => void logoutAdmin()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isCloudAdminActive ? 'サインアウト' : '認証画面へ戻る'}</span>
            </button>
          )}
        </div>
      </aside>

      {/* Admin Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb Bar */}
        <header className="h-14 px-6 bg-white dark:bg-[#0D1322] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 truncate">
            <span>NEiN Content Manager</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#0B1220] dark:text-white">
              {NAV_ITEMS.find((n) => n.key === section)?.label}
            </span>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            <Radio className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#38BDF8]" aria-hidden="true" />
            <span>
              {isCloudAdminActive
                ? `Firestore リアルタイム同期 (${getFirebaseProjectInfo().projectId})`
                : connectionMode === 'supabase-connected'
                  ? `Supabase: ${getSupabaseDisplayUrl()}`
                  : 'ローカル即時同期モード'}
            </span>
          </div>
        </header>

        {/* Connection Mode Info Banner */}
        {isCloudAdminActive ? (
          <div className="px-6 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-900 text-xs text-emerald-950 dark:text-emerald-100 flex flex-wrap items-center justify-between gap-3">
            <span>
              <strong>Firebase Firestore 無料枠・リアルタイム配信中</strong>：記事を公開・更新すると、閲覧中の全ユーザーの画面へ自動リロードなしで即時反映されます。
            </span>
            {!firestoreHasRemoteArticles && (
              <button
                type="button"
                disabled={syncingSeed}
                onClick={() => void handleSeedSync()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
              >
                <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{syncingSeed ? '同期中...' : '初期記事をFirestoreへ同期（初回のみ）'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="px-6 py-2.5 bg-sky-50 dark:bg-sky-950/40 border-b border-sky-200 dark:border-sky-900 text-xs text-sky-950 dark:text-sky-100 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>ローカル即時同期モード</strong>：投稿・編集はこのブラウザの複数タブ間で即時反映されます。全端末へクラウド即時配信するには、左下の「認証画面へ戻る」から Google 管理者アカウントでサインインしてください。
            </span>
          </div>
        )}

        {syncNotice && (
          <div className="px-6 py-2.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs font-medium">
            {syncNotice}
          </div>
        )}

        <main className="flex-1 p-6 max-w-6xl w-full mx-auto">
          {editingArticle ? (
            <ArticleEditor
              articleType={editingArticle.type}
              initialArticle={editingArticle.item}
              onSave={saveArticle}
              onCancel={() => setEditingArticle(null)}
            />
          ) : section === 'dashboard' ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-display text-2xl font-bold">管理ダッシュボード</h1>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSection('news');
                      setEditingArticle({ type: 'news', item: null });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7] whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>お知らせを作成</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSection('blog');
                      setEditingArticle({ type: 'blog', item: null });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ブログを作成</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: '総記事数', value: totalArticles },
                  { label: '公開記事数', value: publishedCount },
                  { label: '下書き数', value: draftCount },
                  { label: '固定記事数', value: pinnedCount },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
                  >
                    <div className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</div>
                    <div className="font-display text-3xl font-bold mt-1 tabular-nums">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* System State & Recent Articles */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                  <h2 className="text-sm font-semibold">最近編集した記事</h2>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                    {recentEdited.map((art) => (
                      <div key={art.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium text-sm truncate">{art.title}</div>
                          <div className="text-slate-500 font-mono tabular-nums mt-0.5">
                            {art.type === 'news' ? 'お知らせ' : 'ブログ'} · 更新 {art.updatedAt} ·{' '}
                            {art.status === 'published' ? '公開中' : art.status === 'draft' ? '下書き' : '非公開'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSection(art.type);
                            setEditingArticle({ type: art.type, item: art });
                          }}
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 shrink-0"
                        >
                          編集
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                  <h2 className="text-sm font-semibold">リアルタイム同期・運用状態</h2>
                  <dl className="space-y-3 text-xs">
                    <div className="flex justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                      <dt className="text-slate-500">配信方式</dt>
                      <dd className="font-mono font-medium">
                        {isCloudAdminActive
                          ? 'Firebase Firestore（無料枠・全端末即時）'
                          : connectionMode === 'firebase-realtime'
                            ? 'Firebase読取＋ローカル編集'
                            : connectionMode === 'supabase-connected'
                              ? 'Supabase接続中'
                              : 'ローカル／静的JSONモード'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                      <dt className="text-slate-500">最終同期</dt>
                      <dd className="font-mono tabular-nums">
                        {lastRealtimeSyncAt ? new Date(lastRealtimeSyncAt).toLocaleTimeString('ja-JP') : '待機中'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                      <dt className="text-slate-500">最終バックアップ</dt>
                      <dd className="font-mono tabular-nums">
                        {lastBackupAt ? new Date(lastBackupAt).toLocaleString('ja-JP') : '未実行'}
                      </dd>
                    </div>
                    <div className="space-y-2 pt-1">
                      <dt className="text-slate-500">サービス稼働状況（手動設定）</dt>
                      {dataset.serviceStatuses.map((s) => (
                        <dd key={s.id} className="flex justify-between gap-2">
                          <span className="truncate">{s.name}</span>
                          <span className="font-mono shrink-0">{s.manualStatus}</span>
                        </dd>
                      ))}
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          ) : section === 'news' ? (
            renderArticleList('news')
          ) : section === 'blog' ? (
            renderArticleList('blog')
          ) : section === 'releases' ? (
            <AdminReleasesPanel />
          ) : section === 'faqs' ? (
            <AdminFaqsPanel />
          ) : section === 'status' ? (
            <AdminStatusPanel />
          ) : section === 'policies' ? (
            <AdminPoliciesPanel />
          ) : section === 'settings' ? (
            <AdminSettingsPanel />
          ) : (
            <AdminBackupPanel />
          )}
        </main>
      </div>

      {/* Delete / Publish Status Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50" role="dialog" aria-modal="true">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold">
              {confirmModal.kind === 'delete'
                ? '記事を削除しますか？'
                : confirmModal.nextStatus === 'published'
                  ? '記事を公開状態に変更しますか？'
                  : '記事を非公開に変更しますか？'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              対象：「{confirmModal.article.title}」
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg text-xs border border-slate-300 dark:border-slate-700"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmModal.kind === 'delete') {
                    void deleteArticle(confirmModal.article.id);
                  } else {
                    void saveArticle({
                      ...confirmModal.article,
                      status: confirmModal.nextStatus,
                      updatedAt: new Date().toISOString().slice(0, 10),
                    });
                  }
                  setConfirmModal(null);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-semibold text-white ${
                  confirmModal.kind === 'delete' ? 'bg-rose-600' : 'bg-[#0F52BA]'
                }`}
              >
                実行する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
