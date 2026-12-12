import React, { useState } from 'react';
import { Download, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import {
  buildArticlesBackup,
  buildPublicPortalBundle,
  buildSiteSettingsBackup,
  validateArticlesImport,
  validateSiteSettingsImport,
} from '../lib/backup';
import type {
  Article,
  FaqCategory,
  FaqItem,
  PolicyDocument,
  ReleaseNote,
  ServiceHealth,
  SiteSettings,
} from '../types/portal';

function downloadJsonFile(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* -------------------------------------------------------------------------- */
/* 1. Releases Manager                                                        */
/* -------------------------------------------------------------------------- */
export function AdminReleasesPanel() {
  const { dataset, saveRelease, deleteRelease } = usePortal();
  const [editing, setEditing] = useState<ReleaseNote | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const startNew = () => {
    setEditing({
      id: `rel-${Date.now()}`,
      version: '',
      releaseDate: new Date().toISOString().slice(0, 10),
      title: '',
      summary: '',
      added: [],
      improved: [],
      fixed: [],
      knownIssues: [],
      importantNotes: [],
      status: 'published',
    });
  };

  const toLines = (arr: string[]) => arr.join('\n');
  const fromLines = (text: string) =>
    text
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  if (editing) {
    return (
      <div className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">アップデート履歴の編集</h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            キャンセル
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label htmlFor="rel-ver" className="text-xs font-medium">バージョン番号</label>
            <input
              id="rel-ver"
              value={editing.version}
              onChange={(e) => setEditing({ ...editing, version: e.target.value })}
              placeholder="Portal v2.1.0"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="rel-date" className="text-xs font-medium">リリース日</label>
            <input
              id="rel-date"
              type="date"
              value={editing.releaseDate}
              onChange={(e) => setEditing({ ...editing, releaseDate: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="rel-status" className="text-xs font-medium">状態</label>
            <select
              id="rel-status"
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as 'published' | 'draft' })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            >
              <option value="published">公開</option>
              <option value="draft">下書き</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="rel-title" className="text-xs font-medium">タイトル</label>
          <input
            id="rel-title"
            value={editing.title}
            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="rel-summary" className="text-xs font-medium">概要</label>
          <textarea
            id="rel-summary"
            rows={2}
            value={editing.summary}
            onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              { key: 'added', label: '新機能（1行1項目）' },
              { key: 'improved', label: '改善（1行1項目）' },
              { key: 'fixed', label: '不具合修正（1行1項目）' },
              { key: 'knownIssues', label: '既知の問題（1行1項目）' },
              { key: 'importantNotes', label: '重要事項（1行1項目）' },
            ] as const
          ).map((field) => (
            <div key={field.key} className="space-y-1">
              <label className="text-xs font-medium">{field.label}</label>
              <textarea
                rows={3}
                value={toLines(editing[field.key])}
                onChange={(e) => setEditing({ ...editing, [field.key]: fromLines(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              if (!editing.version.trim() || !editing.title.trim()) return;
              saveRelease(editing);
              setEditing(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>更新履歴を保存</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold">更新履歴管理</h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>新規リリース追加</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {dataset.releases.map((rel) => (
          <div key={rel.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-mono text-[#0F52BA] dark:text-[#38BDF8] tabular-nums">
                {rel.version} · {rel.releaseDate} · {rel.status === 'published' ? '公開' : '下書き'}
              </div>
              <div className="text-sm font-semibold">{rel.title}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(rel)}
                className="px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                編集
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(rel.id)}
                className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                aria-label={`${rel.version} を削除`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50" role="dialog" aria-modal="true">
          <div className="max-w-sm w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="font-display text-base font-bold">この更新履歴を削除しますか？</h3>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700">キャンセル</button>
              <button
                type="button"
                onClick={() => {
                  deleteRelease(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-rose-600"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. FAQ Manager                                                             */
/* -------------------------------------------------------------------------- */
export function AdminFaqsPanel() {
  const { dataset, saveFaq, deleteFaq } = usePortal();
  const [editing, setEditing] = useState<FaqItem | null>(null);

  const startNew = () => {
    setEditing({
      id: `faq-${Date.now()}`,
      category: 'faq',
      question: '',
      answer: '',
      order: dataset.faqs.length + 1,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  if (editing) {
    return (
      <div className="space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">FAQ・ガイド項目の編集</h2>
          <button type="button" onClick={() => setEditing(null)} className="text-xs text-slate-500">キャンセル</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="faq-cat" className="text-xs font-medium">カテゴリ</label>
            <select
              id="faq-cat"
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value as FaqCategory })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            >
              <option value="faq">よくある質問</option>
              <option value="setup">初期設定ガイド</option>
              <option value="notifications">通知設定ガイド</option>
              <option value="map-generation">地図生成ガイド</option>
              <option value="troubleshooting">トラブルシューティング</option>
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="faq-order" className="text-xs font-medium">表示順</label>
            <input
              id="faq-order"
              type="number"
              value={editing.order}
              onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) || 1 })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="faq-q" className="text-xs font-medium">質問・見出し</label>
          <input
            id="faq-q"
            value={editing.question}
            onChange={(e) => setEditing({ ...editing, question: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="faq-a" className="text-xs font-medium">回答・手順</label>
          <textarea
            id="faq-a"
            rows={4}
            value={editing.answer}
            onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (!editing.question.trim() || !editing.answer.trim()) return;
              saveFaq({ ...editing, updatedAt: new Date().toISOString().slice(0, 10) });
              setEditing(null);
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
          >
            保存する
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold">FAQ・ヘルプ管理</h2>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>新規FAQ追加</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {dataset.faqs.map((item) => (
          <div key={item.id} className="p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                #{item.order} · {item.category}
              </div>
              <div className="text-sm font-medium truncate">{item.question}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={() => setEditing(item)} className="px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700">編集</button>
              <button type="button" onClick={() => deleteFaq(item.id)} aria-label="FAQを削除" className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 border border-rose-200 dark:border-rose-900">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Service Status Manager                                                  */
/* -------------------------------------------------------------------------- */
export function AdminStatusPanel() {
  const { dataset, updateServiceStatus } = usePortal();
  const [savedNotice, setSavedNotice] = useState('');

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold">稼働状況管理（手動設定）</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          確認できない外部サービスを「正常」に設定しないでください。更新内容は「手動設定」として公開ページへ表示されます。
        </p>
      </div>

      {savedNotice && (
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
          {savedNotice}
        </div>
      )}

      <div className="space-y-4">
        {dataset.serviceStatuses.map((comp) => (
          <div key={comp.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-sm">{comp.name}</h3>
              <select
                aria-label={`${comp.name} の稼働ステータス`}
                value={comp.manualStatus}
                onChange={(e) => {
                  updateServiceStatus({
                    ...comp,
                    manualStatus: e.target.value as ServiceHealth,
                    updatedAt: new Date().toISOString(),
                  });
                  setSavedNotice(`「${comp.name}」のステータスを更新しました。`);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-medium"
              >
                <option value="operational">正常</option>
                <option value="degraded">一部障害</option>
                <option value="outage">障害発生中</option>
                <option value="maintenance">メンテナンス中</option>
                <option value="unknown">状態不明</option>
              </select>
            </div>
            <input
              type="text"
              aria-label={`${comp.name} のステータスメッセージ`}
              value={comp.manualMessage}
              onChange={(e) => {
                updateServiceStatus({
                  ...comp,
                  manualMessage: e.target.value,
                  updatedAt: new Date().toISOString(),
                });
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Policies Manager (Mandatory Pre-Publish Confirmation)                   */
/* -------------------------------------------------------------------------- */
export function AdminPoliciesPanel() {
  const { dataset, updatePolicy } = usePortal();
  const [selectedId, setSelectedId] = useState(dataset.policies[0]?.id || '');
  const current = dataset.policies.find((p) => p.id === selectedId) || dataset.policies[0];
  const [draft, setDraft] = useState<PolicyDocument>(current);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [checkedAck, setCheckedAck] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const selectDoc = (doc: PolicyDocument) => {
    setSelectedId(doc.id);
    setDraft(doc);
    setSavedMsg('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold">ポリシー文書管理</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          法的・運営文書のため、変更の公開前に確認ステップを必須としています。既存正式文書は原文を損なわないよう注意して更新してください。
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {dataset.policies.map((doc) => (
          <button
            key={doc.id}
            type="button"
            onClick={() => selectDoc(doc)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              doc.id === draft.id
                ? 'bg-[#0F52BA] text-white dark:bg-[#0284C7]'
                : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {doc.title}
          </button>
        ))}
      </div>

      {savedMsg && (
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
          {savedMsg}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium">文書バージョン</label>
            <input
              value={draft.version}
              onChange={(e) => setDraft({ ...draft, version: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">制定日</label>
            <input
              value={draft.enactedAt}
              onChange={(e) => setDraft({ ...draft, enactedAt: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">施行日</label>
            <input
              value={draft.effectiveAt}
              onChange={(e) => setDraft({ ...draft, effectiveAt: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">最終改定日</label>
            <input
              value={draft.revisedAt}
              onChange={(e) => setDraft({ ...draft, revisedAt: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">本文（Markdown）</label>
          <textarea
            rows={14}
            value={draft.content}
            onChange={(e) => setDraft({ ...draft, content: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono leading-6"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setCheckedAck(false);
              setConfirmOpen(true);
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
          >
            公開前確認へ進む
          </button>
        </div>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50" role="dialog" aria-modal="true" aria-label="ポリシー公開前確認">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">ポリシー文書の公開前確認</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              対象文書：<strong>{draft.title}</strong>（v{draft.version} / 改定日 {draft.revisedAt}）
            </p>
            <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={checkedAck}
                onChange={(e) => setCheckedAck(e.target.checked)}
                className="mt-0.5 accent-[#0F52BA]"
              />
              <span>制定日・施行日・改定日・文書バージョンおよび本文の正確性を確認しました。</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setConfirmOpen(false)} className="px-3.5 py-2 rounded-lg text-xs border border-slate-300 dark:border-slate-700">キャンセル</button>
              <button
                type="button"
                disabled={!checkedAck}
                onClick={() => {
                  updatePolicy({ ...draft, migrationStatus: 'verified' });
                  setConfirmOpen(false);
                  setSavedMsg(`「${draft.title}」を更新しました。`);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] disabled:opacity-40"
              >
                変更を反映する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Site Settings Manager                                                   */
/* -------------------------------------------------------------------------- */
export function AdminSettingsPanel() {
  const { dataset, updateSiteSettings } = usePortal();
  const [form, setForm] = useState<SiteSettings>(dataset.siteSettings);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">サイト設定</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            公開用設定のみ管理します。パスワードや秘密鍵などの機密情報は絶対に入力しないでください。
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{saved ? '保存しました' : '設定を保存'}</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold">基本情報・アプリ導線</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">サイト名称</label>
            <input
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">ロゴ表示テキスト</label>
            <input
              value={form.logoText}
              onChange={(e) => setForm({ ...form, logoText: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-medium">キャッチコピー</label>
            <input
              value={form.catchphrase}
              onChange={(e) => setForm({ ...form, catchphrase: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-medium">サービス説明</label>
            <textarea
              rows={2}
              value={form.serviceDescription}
              onChange={(e) => setForm({ ...form, serviceDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-medium">NEiN アプリ起動URL</label>
            <input
              type="url"
              value={form.appLaunchUrl}
              onChange={(e) => setForm({ ...form, appLaunchUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono"
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold">メンテナンス告知バナー</h3>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={form.maintenanceNotice.enabled}
            onChange={(e) =>
              setForm({
                ...form,
                maintenanceNotice: { ...form.maintenanceNotice, enabled: e.target.checked },
              })
            }
            className="accent-[#0F52BA]"
          />
          <span>全ページ上部にメンテナンス告知バナーを表示する</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            placeholder="告知メッセージ"
            value={form.maintenanceNotice.message}
            onChange={(e) =>
              setForm({
                ...form,
                maintenanceNotice: { ...form.maintenanceNotice, message: e.target.value },
              })
            }
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
          <input
            placeholder="予定日時（例: 12/20 02:00-03:00）"
            value={form.maintenanceNotice.scheduledAt}
            onChange={(e) =>
              setForm({
                ...form,
                maintenanceNotice: { ...form.maintenanceNotice, scheduledAt: e.target.value },
              })
            }
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold">公式問い合わせ窓口（空欄の場合は「未設定」と表示）</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">一般問い合わせフォームURL</label>
            <input
              value={form.contact.generalUrl}
              onChange={(e) => setForm({ ...form, contact: { ...form.contact, generalUrl: e.target.value } })}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">不具合報告URL（GitHub Issues等）</label>
            <input
              value={form.contact.bugReportUrl}
              onChange={(e) => setForm({ ...form, contact: { ...form.contact, bugReportUrl: e.target.value } })}
              placeholder="https://github.com/..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">セキュリティ報告URL</label>
            <input
              value={form.contact.securityReportUrl}
              onChange={(e) => setForm({ ...form, contact: { ...form.contact, securityReportUrl: e.target.value } })}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">セキュリティ報告メール</label>
            <input
              value={form.contact.securityEmail}
              onChange={(e) => setForm({ ...form, contact: { ...form.contact, securityEmail: e.target.value } })}
              placeholder="未設定"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
            />
          </div>
        </div>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Data Management & JSON Backup Panel                                     */
/* -------------------------------------------------------------------------- */
export function AdminBackupPanel() {
  const {
    dataset,
    adminSession,
    syncSeedToCloud,
    lastBackupAt,
    hasLocalOverrides,
    recordBackupTimestamp,
    replaceArticlesFromImport,
    replaceSiteSettingsFromImport,
    resetLocalDataToSeed,
  } = usePortal();

  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [pendingImport, setPendingImport] = useState<
    | { kind: 'articles'; data: Article[]; summary: string }
    | { kind: 'settings'; data: SiteSettings; summary: string }
    | null
  >(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [cloudSyncing, setCloudSyncing] = useState(false);

  const handleCloudSync = async () => {
    setCloudSyncing(true);
    const res = await syncSeedToCloud();
    setCloudSyncing(false);
    if (res.ok) {
      setStatusMessage(`Firestore へ ${res.syncedCount ?? 0} 件のデータを同期しました（リアルタイム配信が有効です）。`);
    } else {
      setStatusMessage(`クラウド同期エラー: ${res.error || 'Google管理者アカウントでサインインしてください。'}`);
    }
  };

  const handleExportArticles = () => {
    const payload = buildArticlesBackup(dataset.articles);
    downloadJsonFile(`nein-articles-backup-${new Date().toISOString().slice(0, 10)}.json`, payload);
    recordBackupTimestamp();
    setStatusMessage('全記事のバックアップJSONを書き出しました（認証・秘密情報は除外されています）。');
  };

  const handleExportSettings = () => {
    const payload = buildSiteSettingsBackup(dataset.siteSettings);
    downloadJsonFile(`nein-site-settings-${new Date().toISOString().slice(0, 10)}.json`, payload);
    recordBackupTimestamp();
    setStatusMessage('サイト設定JSONを書き出しました。');
  };

  const handleExportPublicBundle = () => {
    const bundle = buildPublicPortalBundle(dataset);
    downloadJsonFile('portal-data.json', bundle);
    recordBackupTimestamp();
    setStatusMessage(
      'GitHub Pages公開用データ（portal-data.json・下書き除外済み）を書き出しました。リポジトリの public/data/portal-data.json を差し替えてコミットしてください。',
    );
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'articles' | 'settings',
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    if (kind === 'articles') {
      const result = validateArticlesImport(text);
      if (!result.ok || !result.data) {
        setImportErrors(result.errors);
        return;
      }
      setImportErrors([]);
      setPendingImport({ kind: 'articles', data: result.data, summary: result.summary || '' });
    } else {
      const result = validateSiteSettingsImport(text);
      if (!result.ok || !result.data) {
        setImportErrors(result.errors);
        return;
      }
      setImportErrors([]);
      setPendingImport({ kind: 'settings', data: result.data, summary: result.summary || '' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">データ管理・リアルタイム同期・バックアップ</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          最終バックアップ日時:{' '}
          <span className="font-mono tabular-nums">
            {lastBackupAt ? new Date(lastBackupAt).toLocaleString('ja-JP') : '未実行'}
          </span>
        </p>
      </div>

      {statusMessage && (
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-200">
          {statusMessage}
        </div>
      )}

      {importErrors.length > 0 && (
        <div role="alert" className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 space-y-1 text-xs text-rose-800 dark:text-rose-200">
          <div className="font-semibold">インポート検証エラー</div>
          <ul className="list-disc pl-5 space-y-0.5">
            {importErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Firebase Firestore Realtime Cloud Sync */}
      {adminSession.isAdminVerified && adminSession.uid && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          <h3 className="font-display text-base font-semibold">
            Firebase Firestore クラウド一括同期（無料枠リアルタイム配信）
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            現在表示中の初期データ・記事・更新履歴・稼働状況・サイト設定を Firestore へ一括保存します。同期後はすべての記事編集・公開操作が全ユーザーの画面へリアルタイム配信されます。
          </p>
          <button
            type="button"
            disabled={cloudSyncing}
            onClick={() => void handleCloudSync()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{cloudSyncing ? 'Firestoreへ同期中...' : '現在のデータをFirestoreへ同期する'}</span>
          </button>
        </div>
      )}

      {/* GitHub Static JSON Publish Workflow */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
        <h3 className="font-display text-base font-semibold">
          GitHub Pages 公開用JSON書き出し（静的バックアップ運用）
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          下書きおよび非公開記事を自動的に除外した公開用バンドル <code className="font-mono">portal-data.json</code> を書き出します。外部DB停止時のフォールバックデータとしても利用できます。
        </p>
        <button
          type="button"
          onClick={handleExportPublicBundle}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>公開用 portal-data.json を書き出す</span>
        </button>
      </div>

      {/* Articles & Settings Export/Import */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold">全記事データ（スキーマ v1.0.0）</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              お知らせ・ブログ（下書き含む）をJSON形式でバックアップおよび復元します。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportArticles}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>全記事エクスポート</span>
            </button>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>全記事インポート</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleFileChange(e, 'articles')}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold">サイト設定データ（スキーマ v1.0.0）</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              サイト名・キャッチコピー・窓口・関連リンク等の公開設定をバックアップおよび復元します。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportSettings}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>サイト設定エクスポート</span>
            </button>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>サイト設定インポート</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleFileChange(e, 'settings')}
                className="sr-only"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Reset Local Browser Storage */}
      {hasLocalOverrides && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-sm font-semibold">ローカル編集データを初期化</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ブラウザに保存されたローカル変更を破棄し、初期静的データに戻します。
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetLocalDataToSeed();
              setStatusMessage('ローカル変更を初期静的データへ戻しました。');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-rose-600 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>初期データへリセット</span>
          </button>
        </div>
      )}

      {/* Overwrite Confirmation Dialog */}
      {pendingImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50" role="dialog" aria-modal="true" aria-label="インポート上書き確認">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">データを上書きインポートしますか？</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              検証に合格しました：{pendingImport.summary}
              <br />
              現在のデータを上書きします。必要に応じて事前にエクスポートを行ってください。
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-3.5 py-2 rounded-lg text-xs border border-slate-300 dark:border-slate-700"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pendingImport.kind === 'articles') {
                    replaceArticlesFromImport(pendingImport.data);
                  } else {
                    replaceSiteSettingsFromImport(pendingImport.data);
                  }
                  setStatusMessage(`インポートを完了しました（${pendingImport.summary}）。`);
                  setPendingImport(null);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0F52BA]"
              >
                上書きを実行する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
