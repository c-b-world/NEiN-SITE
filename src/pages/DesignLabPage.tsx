import React from 'react';
import { DesignExperienceLab } from '../components/DesignExperienceLab';
import { useAccessibility } from '../context/AccessibilityContext';

export function DesignLabPage() {
  const { t } = useAccessibility();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3 max-w-3xl">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {t.nav.service} · UI・デザイン体験
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B1220] dark:text-white">
          NEiN UI・デザイン体験ラボ
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Classic UI / Liquid Glass UI、ライト / ダーク、季節別背景、色覚多様性（CUD・高コントラスト）に配慮した配色モードを、アプリ本体から独立した軽量デモで体験できます。
        </p>
      </header>

      <DesignExperienceLab />
    </div>
  );
}
