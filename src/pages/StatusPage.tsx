import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  Wrench,
  XCircle,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAccessibility } from '../context/AccessibilityContext';
import type { ServiceComponentStatus, ServiceHealth } from '../types/portal';

interface ProbeResult {
  state: 'idle' | 'checking' | 'reachable' | 'opaque-reachable' | 'unreachable' | 'unsupported';
  checkedAt?: string;
  detail?: string;
}

function HealthIndicator({ health, label }: { health: ServiceHealth; label: string }) {
  const styles: Record<ServiceHealth, { color: string; Icon: React.ComponentType<{ className?: string }> }> = {
    operational: { color: 'text-emerald-700 dark:text-emerald-400', Icon: CheckCircle2 },
    degraded: { color: 'text-amber-700 dark:text-amber-400', Icon: AlertTriangle },
    outage: { color: 'text-rose-700 dark:text-rose-400', Icon: XCircle },
    maintenance: { color: 'text-sky-700 dark:text-sky-400', Icon: Wrench },
    unknown: { color: 'text-slate-600 dark:text-slate-400', Icon: HelpCircle },
  };
  const { color, Icon } = styles[health];
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${color}`}>
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function StatusPage() {
  const { dataset, connectionMode } = usePortal();
  const { t } = useAccessibility();
  const [probes, setProbes] = useState<Record<string, ProbeResult>>({});

  const runProbe = async (item: ServiceComponentStatus) => {
    if (!item.supportsAutoProbe || !item.probeUrl) {
      setProbes((prev) => ({
        ...prev,
        [item.id]: {
          state: 'unsupported',
          checkedAt: new Date().toLocaleTimeString('ja-JP'),
          detail: '外部サービスのCORS制約または監視非対応のため、ブラウザから自動検証できません。',
        },
      }));
      return;
    }

    setProbes((prev) => ({ ...prev, [item.id]: { state: 'checking' } }));

    const isSameOrigin = item.probeUrl.startsWith('./') || item.probeUrl.startsWith('/');
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(item.probeUrl, {
        method: 'GET',
        mode: isSameOrigin ? 'cors' : 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(timer);

      const now = new Date().toLocaleTimeString('ja-JP');
      if (isSameOrigin) {
        if (res.ok) {
          setProbes((prev) => ({
            ...prev,
            [item.id]: {
              state: 'reachable',
              checkedAt: now,
              detail: `HTTP ${res.status} で静的データ応答を確認しました。`,
            },
          }));
        } else {
          setProbes((prev) => ({
            ...prev,
            [item.id]: {
              state: 'unreachable',
              checkedAt: now,
              detail: `HTTP ${res.status} が返却されました。`,
            },
          }));
        }
      } else {
        // Cross-origin no-cors fetch confirms TCP/TLS reachability only, not HTTP status code
        setProbes((prev) => ({
          ...prev,
          [item.id]: {
            state: 'opaque-reachable',
            checkedAt: now,
            detail: 'ネットワーク応答あり（クロスオリジン制約によりHTTPステータス詳細は未検証・実画面を直接ご確認ください）。',
          },
        }));
      }
    } catch {
      setProbes((prev) => ({
        ...prev,
        [item.id]: {
          state: 'unreachable',
          checkedAt: new Date().toLocaleTimeString('ja-JP'),
          detail: 'タイムアウトまたはネットワーク到達不可（オフライン環境またはサービス停止の可能性があります）。',
        },
      }));
    }
  };

  const runAllProbes = () => {
    dataset.serviceStatuses.forEach((item) => {
      void runProbe(item);
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-3 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] dark:text-white">
            {t.nav.status}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            NEiN本体、公式サイト、記事配信システム、外部連携APIの稼働状態を個別に管理しています。確認できないサービスを推測で「正常」と表示せず、<strong>手動設定</strong>と<strong>自動到達確認</strong>を明確に区別します。
          </p>
        </div>
        <button
          type="button"
          onClick={runAllProbes}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0F52BA] hover:bg-[#0B3F91] dark:bg-[#0284C7] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>自動到達確認を実行</span>
        </button>
      </header>

      {/* Transparency Rule Callout */}
      <div className="rounded-2xl aurora-glass p-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
        <div className="font-semibold text-[#0B1220] dark:text-white">
          表示区分の説明
        </div>
        <p>
          <strong>{t.common.manualStatusBadge}</strong>：管理者が「NEiN Content Manager」または静的JSONで設定した公式ステータスです。
          <br />
          <strong>{t.common.autoProbeBadge}</strong>：お使いのブラウザから実際に通信到達性を確認した結果です（外部ドメインはCORS制約によりHTTPコード詳細を断定できないため、その旨を明記します）。
        </p>
        <p className="font-mono text-xs text-slate-500 dark:text-slate-400 pt-1">
          データソース状態:{' '}
          {connectionMode === 'supabase-connected'
            ? 'Supabase Free 接続中'
            : connectionMode === 'supabase-error'
              ? 'Supabase接続不可のため静的JSONへフォールバック中'
              : '静的JSONモード（DB未接続・オフライン耐性あり）'}
        </p>
      </div>

      {/* Component Cards */}
      <div className="space-y-4">
        {dataset.serviceStatuses.map((item) => {
          const probe = probes[item.id];
          return (
            <section
              key={item.id}
              className="rounded-2xl aurora-glass p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                    {item.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
                <div className="flex flex-col sm:items-end gap-1 shrink-0">
                  <HealthIndicator
                    health={item.manualStatus}
                    label={t.healthLabels[item.manualStatus]}
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {t.common.manualStatusBadge} · {item.updatedAt.slice(0, 10)}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {item.manualMessage}
              </p>

              {/* Auto Reachability Row */}
              <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-medium text-slate-700 dark:text-slate-300">
                    {t.common.autoProbeBadge}:{' '}
                    {!probe || probe.state === 'idle'
                      ? item.supportsAutoProbe
                        ? '未実行'
                        : '自動確認非対応（手動管理のみ）'
                      : probe.state === 'checking'
                        ? '確認中...'
                        : probe.state === 'reachable'
                          ? '応答確認済み'
                          : probe.state === 'opaque-reachable'
                            ? '到達応答あり（詳細未検証）'
                            : probe.state === 'unsupported'
                              ? '自動確認非対応'
                              : '到達不可'}
                    {probe?.checkedAt && (
                      <span className="ml-2 font-mono text-slate-400 tabular-nums">
                        ({probe.checkedAt})
                      </span>
                    )}
                  </div>
                  {probe?.detail && (
                    <p className="text-slate-500 dark:text-slate-400">{probe.detail}</p>
                  )}
                </div>

                {item.supportsAutoProbe && (
                  <button
                    type="button"
                    onClick={() => runProbe(item)}
                    disabled={probe?.state === 'checking'}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    この項目を確認
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
