import React from 'react';
import { ExternalLink } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';

export function AboutPage({ navigate }: { navigate: (path: string) => void }) {
  const { dataset } = usePortal();
  const { t } = useAccessibility();
  const { siteSettings } = dataset;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <header className="space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          {t.nav.about}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          NEiN Official Portalの運営体制、ゼロコスト運用方針、第三者ライブラリのクレジット情報を公開しています。
        </p>
      </header>

      <section className="rounded-2xl aurora-glass p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white mb-5">
          基本情報
        </h2>
        <dl className="divide-y divide-slate-200/80 dark:divide-slate-800 text-sm">
          {[
            { label: 'プロジェクト名', value: siteSettings.siteName },
            { label: '運営組織', value: siteSettings.organizationName },
            { label: 'デザインシステム', value: 'AURORA NEXT' },
            { label: '運用予算方針', value: 'ZERO COST POLICY（JPY 0・無料枠内での継続運用）' },
            {
              label: 'NEiN アプリ本体URL',
              value: siteSettings.appLaunchUrl,
              isLink: true,
            },
            { label: '所在地・代表連絡先', value: '未設定（推測による記載は行いません）' },
          ].map((row) => (
            <div key={row.label} className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-slate-500 dark:text-slate-400 font-medium">{row.label}</dt>
              <dd className="sm:col-span-2 text-[#0B1220] dark:text-white">
                {row.isLink ? (
                  <a
                    href={row.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#0F52BA] dark:text-[#38BDF8] hover:underline break-all"
                  >
                    <span>{row.value}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  row.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-2xl aurora-glass p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white">
          第三者オープンソース・クレジット
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          本ポータルは、以下の無料・オープンソースソフトウェアおよびフォントの恩恵を受けて構築されています。
        </p>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-100/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                <th className="px-4 py-2.5 font-semibold">名称</th>
                <th className="px-4 py-2.5 font-semibold">ライセンス</th>
                <th className="px-4 py-2.5 font-semibold">役割</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {[
                { name: 'React / React DOM', license: 'MIT', role: 'UIフレームワーク' },
                { name: 'TypeScript', license: 'Apache-2.0', role: '静的型安全性' },
                { name: 'Vite', license: 'MIT', role: 'ビルド・開発バンドラー' },
                { name: 'Tailwind CSS', license: 'MIT', role: 'ユーティリティCSS' },
                { name: 'Lucide Icons', license: 'ISC', role: '機能アイコン' },
                { name: 'Plus Jakarta Sans / Noto Sans JP / JetBrains Mono', license: 'SIL OFL 1.1', role: 'オープンソースフォント' },
              ].map((lib) => (
                <tr key={lib.name}>
                  <td className="px-4 py-2.5 font-medium">{lib.name}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">{lib.license}</td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{lib.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => navigate('/policies/license')}
            className="text-xs font-medium text-[#0F52BA] dark:text-[#38BDF8] hover:underline"
          >
            ライセンス文書を読む →
          </button>
        </div>
      </section>
    </div>
  );
}
