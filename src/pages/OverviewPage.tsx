import React from 'react';
import { ExternalLink, ShieldAlert, ArrowRight } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';

export function OverviewPage({ navigate }: { navigate: (path: string) => void }) {
  const { dataset } = usePortal();
  const { t } = useAccessibility();
  const { siteSettings } = dataset;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
      <header className="space-y-4 max-w-3xl">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {siteSettings.organizationName} · {t.nav.overview}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.18] text-[#0B1220] dark:text-white">
          <span className="inline-block">NEiN防災と、</span>
          <span className="inline-block">独立した</span>
          <span className="inline-block">公式情報ポータル</span>
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          NEiN Official Portal（デザインシステム：AURORA NEXT）は、防災情報Webアプリ「NEiN」の本体ソースコードから独立して運用される公式情報基盤です。サービス案内、障害・メンテナンス情報、開発者ブログ、ヘルプ、各種ポリシーを完全無料で提供します。
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={siteSettings.appLaunchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] transition-colors whitespace-nowrap"
          >
            <span>{t.nav.launchApp}</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => navigate('/features')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <span>機能紹介・UI体験へ</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Core Principles */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-[#0B1220] dark:text-white">
          3つの基本原則
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl aurora-glass p-6 space-y-2.5">
            <div className="text-xs font-mono text-[#0F52BA] dark:text-[#38BDF8]">01 · ZERO COST</div>
            <h3 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
              完全無料での継続運用
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              有料API・有料サーバー・従量課金・クレジットカード必須サービスを一切採用せず、静的配信と Firebase Firestore 無料枠のリアルタイム同期のみで維持します。
            </p>
          </div>
          <div className="rounded-2xl aurora-glass p-6 space-y-2.5">
            <div className="text-xs font-mono text-[#0F52BA] dark:text-[#38BDF8]">02 · RESILIENCE</div>
            <h3 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
              外部障害でも止まらない構造
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              外部データベースが停止した場合や無料枠超過時でも、バンドル済みの静的JSONデータへ自動フォールバックし、お知らせやヘルプの基本閲覧を継続できます。
            </p>
          </div>
          <div className="rounded-2xl aurora-glass p-6 space-y-2.5">
            <div className="text-xs font-mono text-[#0F52BA] dark:text-[#38BDF8]">03 · SEPARATION</div>
            <h3 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
              アプリ本体への非干渉
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              NEiN本体（{siteSettings.appLaunchUrl}）の既存ソースコードには変更を加えず、公式サイト側の更新・障害告知・コンテンツ管理を安全に分離しています。
            </p>
          </div>
        </div>
      </section>

      {/* Public Agency Priority Notice */}
      <section className="rounded-2xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/80 dark:bg-amber-950/35 p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-950 dark:text-amber-100">
          <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2>防災情報サービスとしての注意事項</h2>
        </div>
        <ul className="space-y-2 text-sm text-amber-950/90 dark:text-amber-100/90 leading-relaxed list-disc pl-5">
          <li>本サイトおよびNEiNは、気象庁・自治体などの公的機関による警報・避難指示を代替するものではありません。</li>
          <li>災害情報の正確性、即時性、可用性を無条件に保証するものではありません。</li>
          <li>災害発生時・切迫時は、テレビ・ラジオ・防災行政無線・緊急速報メール等の公的発表を最優先してください。</li>
          <li>公式サイト内のUIプレビューに表示される災害情報は、すべて架空のデモ・訓練用データです。</li>
        </ul>
      </section>
    </div>
  );
}
