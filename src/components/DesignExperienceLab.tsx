import React, { useState } from 'react';
import { AlertTriangle, Volume2, Radio, CloudRain, Compass } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

type UiMode = 'liquid-glass' | 'classic';
type PreviewTheme = 'dark' | 'light';
type SeasonMode = 'spring' | 'summer' | 'autumn' | 'winter';
type PaletteMode = 'standard' | 'cud' | 'high-contrast';

const SEASON_GRADIENTS: Record<SeasonMode, { dark: string; light: string; label: string }> = {
  spring: {
    label: '春',
    dark: 'linear-gradient(135deg, #0D1726 0%, #1B243B 55%, #2D2234 100%)',
    light: 'linear-gradient(135deg, #F3F7FB 0%, #EFF4FA 55%, #FBF3F6 100%)',
  },
  summer: {
    label: '夏',
    dark: 'linear-gradient(135deg, #071626 0%, #0C2B45 55%, #0F3B4C 100%)',
    light: 'linear-gradient(135deg, #ECF6FC 0%, #E7F3FA 55%, #EBF8F6 100%)',
  },
  autumn: {
    label: '秋',
    dark: 'linear-gradient(135deg, #16141E 0%, #27202D 55%, #342520 100%)',
    light: 'linear-gradient(135deg, #F7F5F2 0%, #F4F0EA 55%, #F8F1EB 100%)',
  },
  winter: {
    label: '冬',
    dark: 'linear-gradient(135deg, #080E1B 0%, #101C33 55%, #172742 100%)',
    light: 'linear-gradient(135deg, #F1F5FA 0%, #E9F0F8 55%, #F4F7FC 100%)',
  },
};

const PALETTE_TOKENS: Record<
  PaletteMode,
  {
    label: string;
    intensityBg: string;
    intensityText: string;
    accentText: string;
    mapRing: string;
  }
> = {
  standard: {
    label: '標準配色',
    intensityBg: '#D97706',
    intensityText: '#FFFFFF',
    accentText: '#0EA5E9',
    mapRing: '#38BDF8',
  },
  cud: {
    label: '色覚多様性配慮 (CUD)',
    intensityBg: '#005AFF',
    intensityText: '#FFFFFF',
    accentText: '#F6AA00',
    mapRing: '#F6AA00',
  },
  'high-contrast': {
    label: '高コントラスト',
    intensityBg: '#000000',
    intensityText: '#FFFFFF',
    accentText: '#FFFFFF',
    mapRing: '#FFFFFF',
  },
};

export function DesignExperienceLab({ compact = false }: { compact?: boolean }) {
  const { t } = useAccessibility();
  const [uiMode, setUiMode] = useState<UiMode>('liquid-glass');
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>('dark');
  const [season, setSeason] = useState<SeasonMode>('winter');
  const [palette, setPalette] = useState<PaletteMode>('standard');
  const [ttsActive, setTtsActive] = useState(false);

  const isDark = previewTheme === 'dark';
  const isGlass = uiMode === 'liquid-glass';
  const seasonMeta = SEASON_GRADIENTS[season];
  const paletteMeta = PALETTE_TOKENS[palette];

  const surfaceClass = isGlass
    ? isDark
      ? 'bg-slate-900/55 border-white/15 backdrop-blur-md text-slate-100'
      : 'bg-white/75 border-slate-900/12 backdrop-blur-md text-slate-900'
    : isDark
      ? 'bg-[#111827] border-slate-700 text-slate-100'
      : 'bg-white border-slate-300 text-slate-900';

  const mutedText = isDark ? 'text-slate-300' : 'text-slate-600';

  return (
    <div id="playground" className="space-y-6" data-testid="design-experience-lab">
      {/* Control Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            UIスタイル
          </span>
          <div className="flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80" role="group" aria-label="UIスタイル切り替え">
            <button
              type="button"
              onClick={() => setUiMode('liquid-glass')}
              aria-pressed={uiMode === 'liquid-glass'}
              className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                uiMode === 'liquid-glass'
                  ? 'bg-white dark:bg-slate-950 text-[#0B1220] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Liquid Glass
            </button>
            <button
              type="button"
              onClick={() => setUiMode('classic')}
              aria-pressed={uiMode === 'classic'}
              className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                uiMode === 'classic'
                  ? 'bg-white dark:bg-slate-950 text-[#0B1220] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Classic UI
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            プレビュー配色テーマ
          </span>
          <div className="flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80" role="group" aria-label="プレビュー明暗切り替え">
            <button
              type="button"
              onClick={() => setPreviewTheme('light')}
              aria-pressed={previewTheme === 'light'}
              className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                previewTheme === 'light'
                  ? 'bg-white dark:bg-slate-950 text-[#0B1220] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              ライト
            </button>
            <button
              type="button"
              onClick={() => setPreviewTheme('dark')}
              aria-pressed={previewTheme === 'dark'}
              className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                previewTheme === 'dark'
                  ? 'bg-white dark:bg-slate-950 text-[#0B1220] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              ダーク
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            季節別背景
          </span>
          <div className="flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80" role="group" aria-label="季節別背景切り替え">
            {(['spring', 'summer', 'autumn', 'winter'] as SeasonMode[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeason(s)}
                aria-pressed={season === s}
                className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  season === s
                    ? 'bg-white dark:bg-slate-950 text-[#0B1220] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {SEASON_GRADIENTS[s].label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            配色モード
          </span>
          <div className="flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80" role="group" aria-label="色覚配慮配色切り替え">
            {(['standard', 'cud', 'high-contrast'] as PaletteMode[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPalette(p)}
                aria-pressed={palette === p}
                className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  palette === p
                    ? 'bg-white dark:bg-slate-950 text-[#0B1220] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p === 'standard' ? '標準' : p === 'cud' ? 'CUD' : '高対比'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className={`rounded-2xl border overflow-hidden transition-colors duration-200 ${
          isDark ? 'border-slate-700/80' : 'border-slate-300/80'
        }`}
        style={{ background: isDark ? seasonMeta.dark : seasonMeta.light }}
        data-ui-mode={uiMode}
        data-preview-theme={previewTheme}
        data-season={season}
        data-palette={palette}
      >
        {/* Permanent Sample Data Notice Bar (Section 05 & 32 Mandatory) */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-xs border-b ${
            isDark
              ? 'bg-amber-950/60 border-amber-400/25 text-amber-100'
              : 'bg-amber-50 border-amber-300/80 text-amber-950'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.common.sampleNotice}</span>
          </div>
          <span className="font-mono tabular-nums opacity-80">
            {uiMode === 'liquid-glass' ? 'Liquid Glass UI' : 'Classic UI'} · {seasonMeta.label} · {paletteMeta.label}
          </span>
        </div>

        {/* Simulated NEiN Interface Body */}
        <div className={`p-5 sm:p-7 ${compact ? 'space-y-4' : 'space-y-6'}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: Fictional Seismic Drill Bulletin */}
            <div className={`lg:col-span-7 rounded-xl border p-5 flex flex-col justify-between ${surfaceClass}`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <Radio className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>訓練用・地震情報サンプル</span>
                  </div>
                  <span className={`font-mono text-xs tabular-nums ${mutedText}`}>
                    SAMPLE 2026-12-11 14:20 JST
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-5">
                  <div
                    className="w-16 h-16 rounded-xl flex flex-col items-center justify-center shrink-0 font-display border border-white/25"
                    style={{
                      backgroundColor: paletteMeta.intensityBg,
                      color: paletteMeta.intensityText,
                    }}
                  >
                    <span className="text-[10px] leading-none opacity-90">訓練震度</span>
                    <span className="text-3xl font-bold leading-tight tabular-nums">3</span>
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h4 className="text-lg sm:text-xl font-semibold tracking-tight">
                      架空震源地：サンプル半島東方沖
                    </h4>
                    <p className={`text-xs sm:text-sm tabular-nums ${mutedText}`}>
                      マグニチュード M4.2 · 震源の深さ 約20km · 津波の心配なし（架空データ）
                    </p>
                  </div>
                </div>

                <div className={`pt-4 border-t grid grid-cols-3 gap-3 text-xs ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                  <div>
                    <div className={mutedText}>最大震度（訓練）</div>
                    <div className="font-semibold mt-0.5 tabular-nums">震度 3</div>
                  </div>
                  <div>
                    <div className={mutedText}>情報区分</div>
                    <div className="font-semibold mt-0.5">テスト配信例</div>
                  </div>
                  <div>
                    <div className={mutedText}>配色基準</div>
                    <div className="font-semibold mt-0.5">{paletteMeta.label}</div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-current/10">
                <button
                  type="button"
                  onClick={() => setTtsActive((v) => !v)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    isDark
                      ? 'border-white/20 hover:bg-white/10 text-white'
                      : 'border-slate-300 hover:bg-slate-100 text-slate-900'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{ttsActive ? '音声読み上げデモを閉じる' : '音声読み上げ文面を表示'}</span>
                </button>
                <span className={`text-xs ${mutedText}`}>
                  本体非依存の軽量プレビュー
                </span>
              </div>

              {ttsActive && (
                <div
                  className={`mt-3 rounded-lg p-3 text-xs leading-relaxed border ${
                    isDark ? 'bg-slate-950/70 border-white/10 text-slate-200' : 'bg-slate-100 border-slate-200 text-slate-800'
                  }`}
                >
                  読み上げサンプル：「これは訓練用のサンプルデータです。サンプル半島東方沖で地震が発生しました。最大震度は3です。実際の警報は気象庁の発表をご確認ください。」
                </div>
              )}
            </div>

            {/* Right: Abstract Vector Observation Grid + Weather Sample */}
            <div className={`lg:col-span-5 rounded-xl border p-5 flex flex-col justify-between gap-4 ${surfaceClass}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>震度分布イメージ（架空座標）</span>
                </span>
                <span className={`font-mono tabular-nums ${mutedText}`}>35.0N / 139.0E</span>
              </div>

              {/* Clean architectural SVG wave diagram */}
              <div
                className={`relative h-36 rounded-lg border overflow-hidden flex items-center justify-center ${
                  isDark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-100/80 border-slate-200'
                }`}
              >
                <svg viewBox="0 0 320 140" className="w-full h-full" aria-hidden="true">
                  {/* Subtle coordinate grid */}
                  {[40, 80, 120, 160, 200, 240, 280].map((x) => (
                    <line
                      key={`v-${x}`}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2="140"
                      stroke="currentColor"
                      strokeOpacity="0.08"
                      strokeWidth="1"
                    />
                  ))}
                  {[35, 70, 105].map((y) => (
                    <line
                      key={`h-${y}`}
                      x1="0"
                      y1={y}
                      x2="320"
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity="0.08"
                      strokeWidth="1"
                    />
                  ))}
                  {/* Stylized coastline silhouette */}
                  <path
                    d="M40 125 L82 95 L125 88 L175 62 L215 48 L272 22"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.28"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {/* Concentric seismic wave rings */}
                  <circle cx="175" cy="70" r="46" fill="none" stroke={paletteMeta.mapRing} strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="4 4" />
                  <circle cx="175" cy="70" r="26" fill="none" stroke={paletteMeta.mapRing} strokeOpacity="0.55" strokeWidth="1.5" />
                  <circle cx="175" cy="70" r="7" fill={paletteMeta.intensityBg} />
                  <line x1="168" y1="70" x2="182" y2="70" stroke="#FFFFFF" strokeWidth="1.5" />
                  <line x1="175" y1="63" x2="175" y2="77" stroke="#FFFFFF" strokeWidth="1.5" />
                </svg>
                <span className={`absolute bottom-2 right-2.5 text-[11px] font-mono ${mutedText}`}>
                  DEMO MAP
                </span>
              </div>

              <div className={`grid grid-cols-3 gap-2 pt-3 border-t text-xs ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                <div>
                  <div className={`flex items-center gap-1 ${mutedText}`}>
                    <CloudRain className="w-3 h-3" aria-hidden="true" />
                    <span>観測例</span>
                  </div>
                  <div className="font-mono font-semibold mt-0.5 tabular-nums">12.4°C</div>
                </div>
                <div>
                  <div className={mutedText}>降水量例</div>
                  <div className="font-mono font-semibold mt-0.5 tabular-nums">0.0 mm</div>
                </div>
                <div>
                  <div className={mutedText}>風速例</div>
                  <div className="font-mono font-semibold mt-0.5 tabular-nums">3.2 m/s</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
