import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, ShieldAlert } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { sanitizeUrl } from '../lib/markdown';

type InquiryType = 'general' | 'bug' | 'security';

export function ContactPage() {
  const { dataset } = usePortal();
  const { t } = useAccessibility();
  const { contact } = dataset.siteSettings;

  const [inquiryType, setInquiryType] = useState<InquiryType>('general');
  const [subject, setSubject] = useState('');
  const [environment, setEnvironment] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const channels: Array<{
    type: InquiryType;
    title: string;
    description: string;
    url: string;
    email: string;
  }> = [
    {
      type: 'general',
      title: '一般お問い合わせ',
      description: 'サービス内容、掲載情報、ご利用方法に関する一般的なご相談。',
      url: contact.generalUrl,
      email: contact.generalEmail,
    },
    {
      type: 'bug',
      title: '不具合・表示崩れの報告',
      description: '画面表示の崩れ、リンク切れ、動作不具合などに関する報告。',
      url: contact.bugReportUrl,
      email: contact.generalEmail,
    },
    {
      type: 'security',
      title: 'セキュリティ脆弱性の報告',
      description: 'XSS・権限管理・設定不備など、公開前に個別対応が必要なセキュリティ事項。',
      url: contact.securityReportUrl,
      email: contact.securityEmail,
    },
  ];

  const buildFormattedBody = () => {
    const labelMap: Record<InquiryType, string> = {
      general: '一般問い合わせ',
      bug: '不具合報告',
      security: 'セキュリティ報告',
    };
    return [
      `[区分] ${labelMap[inquiryType]}`,
      `[件名] ${subject.trim()}`,
      environment.trim() ? `[利用環境] ${environment.trim()}` : '',
      '',
      '[詳細]',
      message.trim(),
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopyDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setError('件名と詳細内容の両方を入力してください。');
      return;
    }
    setError('');
    try {
      await navigator.clipboard.writeText(buildFormattedBody());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <header className="space-y-3 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          {t.nav.contact}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          一般問い合わせ、不具合報告、セキュリティ報告の3区分で窓口を整理しています。有料のメール送信APIは使用せず、設定された公式窓口URLまたはメールクライアントから送信する構成です。
        </p>
      </header>

      {contact.note && (
        <div className="rounded-2xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/80 dark:bg-amber-950/30 p-5 text-sm text-amber-950 dark:text-amber-100 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{contact.note}</p>
        </div>
      )}

      {/* 3 Categorized Channels */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {channels.map((ch) => {
          const safeUrl = sanitizeUrl(ch.url, false);
          const hasEmail = Boolean(ch.email.trim());
          return (
            <div key={ch.type} className="rounded-2xl aurora-glass p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                  {ch.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {ch.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
                {safeUrl ? (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#0F52BA] dark:text-[#38BDF8] hover:underline"
                  >
                    <span>公式フォームを開く</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : hasEmail ? (
                  <a
                    href={`mailto:${ch.email.trim()}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#0F52BA] dark:text-[#38BDF8] hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{ch.email}</span>
                  </a>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400">
                    窓口：{t.common.notConfigured}（実在しない窓口は表示しません）
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Zero-cost Inquiry Template Composer */}
      <section className="rounded-2xl aurora-glass p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white">
            問い合わせ・報告テンプレート作成（無料・クライアント完結）
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            入力内容は外部サーバーへ送信されません。整形済みテキストをコピーして公式窓口やメールへ貼り付けてご利用ください。
          </p>
        </div>

        <form onSubmit={handleCopyDraft} className="space-y-4">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">報告区分</span>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: 'general', label: '一般問い合わせ' },
                  { key: 'bug', label: '不具合報告' },
                  { key: 'security', label: 'セキュリティ報告' },
                ] as Array<{ key: InquiryType; label: string }>
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setInquiryType(opt.key)}
                  aria-pressed={inquiryType === opt.key}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    inquiryType === opt.key
                      ? 'bg-[#0F52BA] text-white dark:bg-[#0284C7]'
                      : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                件名（必須）
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="例：お知らせ検索時の表示について"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-env" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                利用環境（任意・OS / ブラウザ）
              </label>
              <input
                id="contact-env"
                type="text"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                placeholder="例：iOS 18 / Safari または Windows / Chrome"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              詳細内容（必須）
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="発生状況や再現手順、ご要望などをご記入ください。緊急の災害通報には使用しないでください。"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] dark:bg-[#0284C7] whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              <span>{copied ? 'テンプレートをコピーしました' : '送信テンプレートをコピー'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
