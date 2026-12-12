import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bold,
  Code,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Save,
  Table,
} from 'lucide-react';
import type { Article, ArticleType, BlogCategory, NewsCategory, PublishStatus } from '../types/portal';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { validateImageUrl } from '../lib/backup';
import { estimateReadingTimeMinutes } from '../lib/markdown';

const NEWS_CAT_OPTIONS: Array<{ value: NewsCategory; label: string }> = [
  { value: 'important', label: '重要' },
  { value: 'update', label: 'アップデート' },
  { value: 'maintenance', label: 'メンテナンス' },
  { value: 'incident', label: '障害情報' },
  { value: 'service', label: 'サービス情報' },
  { value: 'other', label: 'その他' },
];

const BLOG_CAT_OPTIONS: Array<{ value: BlogCategory; label: string }> = [
  { value: 'engineering', label: 'エンジニアリング' },
  { value: 'design', label: 'デザイン' },
  { value: 'accessibility', label: 'アクセシビリティ' },
  { value: 'operations', label: '運用・防災' },
  { value: 'release-note', label: '開発記録' },
];

interface ArticleEditorProps {
  articleType: ArticleType;
  initialArticle: Article | null;
  onSave: (article: Article) => Promise<{ error?: string }>;
  onCancel: () => void;
}

export function ArticleEditor({
  articleType,
  initialArticle,
  onSave,
  onCancel,
}: ArticleEditorProps) {
  const today = new Date().toISOString().slice(0, 10);
  const autoDraftKey = `nein_editor_autodraft_${initialArticle?.id || `new_${articleType}`}`;

  const [title, setTitle] = useState(initialArticle?.title || '');
  const [slug, setSlug] = useState(initialArticle?.slug || '');
  const [summary, setSummary] = useState(initialArticle?.summary || '');
  const [content, setContent] = useState(initialArticle?.content || '');
  const [category, setCategory] = useState<NewsCategory | BlogCategory>(
    initialArticle?.category || (articleType === 'news' ? 'service' : 'engineering'),
  );
  const [tagsInput, setTagsInput] = useState(initialArticle?.tags.join(', ') || '');
  const [thumbnailUrl, setThumbnailUrl] = useState(initialArticle?.thumbnailUrl || '');
  const [thumbnailAlt, setThumbnailAlt] = useState(initialArticle?.thumbnailAlt || '');
  const [author, setAuthor] = useState(initialArticle?.author || 'IDIO 運営チーム');
  const [publishedAt, setPublishedAt] = useState(initialArticle?.publishedAt || today);
  const [pinned, setPinned] = useState(initialArticle?.pinned || false);
  const [status, setStatus] = useState<PublishStatus>(initialArticle?.status || 'draft');

  const [dirty, setDirty] = useState(false);
  const [autoSavedAt, setAutoSavedAt] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [validationError, setValidationError] = useState('');
  const [pendingAction, setPendingAction] = useState<'leave' | 'publish' | null>(null);
  const [saving, setSaving] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Restore auto-draft if user creates a new article and had an unsaved local draft
  useEffect(() => {
    if (initialArticle) return;
    try {
      const raw = window.localStorage.getItem(autoDraftKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<{ title: string; summary: string; content: string; savedAt: string }>;
      if (saved.title || saved.content) {
        setTitle(saved.title || '');
        setSummary(saved.summary || '');
        setContent(saved.content || '');
        setAutoSavedAt(saved.savedAt || null);
      }
    } catch {
      // ignore
    }
  }, [autoDraftKey, initialArticle]);

  // Auto-save draft to LocalStorage every 2.5 seconds after edit
  useEffect(() => {
    if (!dirty) return;
    const timer = window.setTimeout(() => {
      try {
        const now = new Date().toLocaleTimeString('ja-JP');
        window.localStorage.setItem(
          autoDraftKey,
          JSON.stringify({ title, summary, content, savedAt: now }),
        );
        setAutoSavedAt(now);
      } catch {
        // ignore quota errors
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [autoDraftKey, content, dirty, summary, title]);

  // Warn browser tab unload when unsaved changes exist
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const markDirty = () => {
    if (!dirty) setDirty(true);
  };

  const insertMarkdown = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}\n${before}${placeholder}${after}`);
      markDirty();
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const next = content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    markDirty();
    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + before.length + selected.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const validateAndBuild = (targetStatus: PublishStatus): Article | null => {
    if (!title.trim()) {
      setValidationError('タイトルは必須です。');
      return null;
    }
    if (!content.trim()) {
      setValidationError('Markdown本文を入力してください。');
      return null;
    }
    const imgCheck = validateImageUrl(thumbnailUrl);
    if (!imgCheck.valid) {
      setValidationError(imgCheck.error || 'サムネイルURLが無効です。');
      return null;
    }
    if (thumbnailUrl.trim() && !thumbnailAlt.trim()) {
      setValidationError('サムネイル画像を設定する場合は代替テキスト（alt）も入力してください。');
      return null;
    }

    const generatedSlug =
      slug.trim() ||
      `${articleType}-${Date.now().toString(36)}`;

    setValidationError('');
    return {
      id: initialArticle?.id || `${articleType}-${Date.now()}`,
      slug: generatedSlug.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase(),
      type: articleType,
      title: title.trim(),
      summary: summary.trim() || content.trim().slice(0, 110).replace(/\n/g, ' '),
      content,
      category,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      thumbnailUrl: thumbnailUrl.trim(),
      thumbnailAlt: thumbnailAlt.trim(),
      author: author.trim() || 'IDIO 運営チーム',
      publishedAt: publishedAt || today,
      updatedAt: today,
      pinned,
      status: targetStatus,
      translations: initialArticle?.translations,
    };
  };

  const commitSave = async (targetStatus: PublishStatus) => {
    const built = validateAndBuild(targetStatus);
    if (!built) return;
    setSaving(true);
    const res = await onSave(built);
    setSaving(false);
    if (res.error) {
      setValidationError(res.error);
      return;
    }
    try {
      window.localStorage.removeItem(autoDraftKey);
    } catch {
      // ignore
    }
    setDirty(false);
    setPendingAction(null);
    onCancel();
  };

  const handleRequestSave = (targetStatus: PublishStatus) => {
    const built = validateAndBuild(targetStatus);
    if (!built) return;
    if (targetStatus === 'published') {
      setStatus('published');
      setPendingAction('publish');
    } else {
      void commitSave(targetStatus);
    }
  };

  const handleRequestLeave = () => {
    if (dirty) {
      setPendingAction('leave');
    } else {
      onCancel();
    }
  };

  const toolbarButtons = [
    { label: '見出し2', icon: Heading2, action: () => insertMarkdown('\n## ', '\n', '見出し') },
    { label: '見出し3', icon: Heading3, action: () => insertMarkdown('\n### ', '\n', '小見出し') },
    { label: '太字', icon: Bold, action: () => insertMarkdown('**', '**', '強調テキスト') },
    { label: '斜体', icon: Italic, action: () => insertMarkdown('*', '*', '斜体テキスト') },
    { label: '引用', icon: Quote, action: () => insertMarkdown('\n> ', '\n', '引用文') },
    { label: '箇条書き', icon: List, action: () => insertMarkdown('\n- ', '\n', '項目') },
    { label: '番号付きリスト', icon: ListOrdered, action: () => insertMarkdown('\n1. ', '\n', '手順') },
    { label: 'リンク', icon: LinkIcon, action: () => insertMarkdown('[', '](https://example.com)', 'リンクテキスト') },
    { label: '画像', icon: ImageIcon, action: () => insertMarkdown('![代替テキスト](', ')', '/src/assets/images/...') },
    {
      label: '表',
      icon: Table,
      action: () =>
        insertMarkdown('\n| 項目 | 内容 |\n| --- | --- |\n| 値1 | 値2 |\n', ''),
    },
    { label: 'コードブロック', icon: Code, action: () => insertMarkdown('\n```\n', '\n```\n', 'code') },
    { label: '区切り線', icon: Minus, action: () => insertMarkdown('\n---\n', '') },
  ];

  const charCount = content.length;
  const readMinutes = estimateReadingTimeMinutes(content);

  return (
    <div className="space-y-6">
      {/* Editor Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRequestLeave}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>一覧へ戻る</span>
          </button>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1220] dark:text-white">
              {initialArticle ? '記事を編集' : articleType === 'news' ? '新規お知らせを作成' : '新規ブログを作成'}
            </h2>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {charCount} 文字 · 約 {readMinutes} 分
              {autoSavedAt && ` · 自動下書き保存 ${autoSavedAt}`}
              {dirty && ' · 未保存の変更あり'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showPreview ? 'プレビューを隠す' : 'プレビューを表示'}</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleRequestSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>下書き保存</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleRequestSave('published')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] dark:bg-[#0284C7] whitespace-nowrap"
          >
            <span>公開する</span>
          </button>
        </div>
      </div>

      {validationError && (
        <div role="alert" className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs font-medium text-rose-800 dark:text-rose-200">
          {validationError}
        </div>
      )}

      {/* Metadata Form Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="md:col-span-2 space-y-1.5">
          <label htmlFor="ed-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            タイトル（必須）
          </label>
          <input
            id="ed-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              markDirty();
            }}
            placeholder="記事のタイトルを入力"
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ed-slug" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            スラッグ（URL識別子）
          </label>
          <input
            id="ed-slug"
            type="text"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              markDirty();
            }}
            placeholder="例: aurora-update-2026"
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono"
          />
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <label htmlFor="ed-summary" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            概要（一覧表示・OGP説明用）
          </label>
          <input
            id="ed-summary"
            type="text"
            value={summary}
            onChange={(e) => {
              setSummary(e.target.value);
              markDirty();
            }}
            placeholder="1〜2文で記事の要点を入力"
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ed-category" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            カテゴリ
          </label>
          <select
            id="ed-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as NewsCategory | BlogCategory);
              markDirty();
            }}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
          >
            {(articleType === 'news' ? NEWS_CAT_OPTIONS : BLOG_CAT_OPTIONS).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ed-tags" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            タグ（カンマ区切り）
          </label>
          <input
            id="ed-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => {
              setTagsInput(e.target.value);
              markDirty();
            }}
            placeholder="AURORA NEXT, 防災, UI"
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ed-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            表示日付
          </label>
          <input
            id="ed-date"
            type="date"
            value={publishedAt}
            onChange={(e) => {
              setPublishedAt(e.target.value);
              markDirty();
            }}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ed-author" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            投稿者
          </label>
          <input
            id="ed-author"
            type="text"
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              markDirty();
            }}
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ed-thumb" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            サムネイルURL（外部URLまたはリポジトリ内パス・2MB以下推奨）
          </label>
          <input
            id="ed-thumb"
            type="text"
            value={thumbnailUrl}
            onChange={(e) => {
              setThumbnailUrl(e.target.value);
              markDirty();
            }}
            placeholder="/src/assets/images/... または https://..."
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ed-thumb-alt" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            サムネイル代替テキスト（alt）
          </label>
          <input
            id="ed-thumb-alt"
            type="text"
            value={thumbnailAlt}
            onChange={(e) => {
              setThumbnailAlt(e.target.value);
              markDirty();
            }}
            placeholder="画像の説明文（アクセシビリティ必須）"
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
          />
        </div>

        <div className="md:col-span-3 flex flex-wrap items-center gap-6 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => {
                setPinned(e.target.checked);
                markDirty();
              }}
              className="w-4 h-4 accent-[#0F52BA]"
            />
            <span className="font-medium text-slate-700 dark:text-slate-300">一覧の上部に固定表示する</span>
          </label>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">現在の状態:</span>
            <select
              aria-label="公開状態"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as PublishStatus);
                markDirty();
              }}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value="draft">下書き（非公開）</option>
              <option value="published">公開中</option>
              <option value="private">非公開（アーカイブ）</option>
            </select>
          </div>
        </div>
      </div>

      {/* Markdown Toolbar + Split Editor & Live Preview */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div
          role="toolbar"
          aria-label="Markdown書式ツールバー"
          className="flex flex-wrap items-center gap-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800"
        >
          {toolbarButtons.map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                type="button"
                onClick={btn.action}
                title={btn.label}
                aria-label={btn.label}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800 transition-colors"
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">{btn.label}</span>
              </button>
            );
          })}
        </div>

        <div className={`grid grid-cols-1 ${showPreview ? 'lg:grid-cols-2' : ''} divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800`}>
          <div className="p-4">
            <label htmlFor="ed-markdown" className="sr-only">
              Markdown本文
            </label>
            <textarea
              ref={textareaRef}
              id="ed-markdown"
              rows={18}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                markDirty();
              }}
              placeholder="## 見出し&#10;&#10;Markdown形式で本文を記述してください（生HTMLタグは安全のためテキストとして表示されます）。"
              className="w-full h-full min-h-[380px] resize-y bg-transparent font-mono text-sm leading-6 text-[#0B1220] dark:text-slate-100 focus:outline-none"
            />
          </div>

          {showPreview && (
            <div className="p-5 bg-slate-50/60 dark:bg-slate-950/40 max-h-[540px] overflow-y-auto">
              <div className="text-xs font-mono text-slate-400 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                リアルタイムプレビュー（XSS対策済みAST描画）
              </div>
              {content.trim() ? (
                <MarkdownRenderer content={content} />
              ) : (
                <p className="text-xs text-slate-400">本文を入力するとここにプレビューが表示されます。</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modals */}
      {pendingAction === 'publish' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50" role="dialog" aria-modal="true" aria-label="公開確認">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold">この記事を公開しますか？</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              「{title}」を公開状態として保存します。Firebase 管理者サインイン中は閲覧中の全端末へリアルタイムに即時反映され、ローカルモードではこのブラウザ内の別タブへ即時反映されます。
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => void commitSave('published')}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
              >
                公開を確定する
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingAction === 'leave' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50" role="dialog" aria-modal="true" aria-label="未保存の離脱確認">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold">未保存の変更があります</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              このまま一覧へ戻ると、保存していない編集内容が失われます（自動下書きはブラウザに残ります）。離脱してもよろしいですか？
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700"
              >
                編集を続ける
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingAction(null);
                  onCancel();
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700"
              >
                保存せず戻る
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
