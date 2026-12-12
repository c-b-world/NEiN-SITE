import React, { useRef } from 'react';

export interface TabOption<T extends string = string> {
  key: T;
  label: string;
  count?: number;
}

interface SegmentedTabsProps<T extends string = string> {
  tabs: Array<TabOption<T>>;
  activeKey: T;
  onChange: (key: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Accessible AURORA NEXT domain tab bar with keyboard ArrowLeft/ArrowRight navigation,
 * single-line labels, and horizontal scroll safety on narrow mobile viewports.
 */
export function SegmentedTabs<T extends string = string>({
  tabs,
  activeKey,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedTabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const target = tabs[nextIdx];
      onChange(target.key);
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      buttons?.[nextIdx]?.focus();
    }
  };

  return (
    <div className={`overflow-x-auto -mx-1 px-1 pb-1 ${className}`}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className="inline-flex min-w-full sm:min-w-0 items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/80 border border-slate-300/60 dark:border-slate-700/60"
      >
        {tabs.map((tab, idx) => {
          const isSelected = tab.key === activeKey;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`tab-${tab.key}`}
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onChange(tab.key)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-white dark:bg-slate-950 text-[#0B1220] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isSelected
                      ? 'text-[#0F52BA] dark:text-[#38BDF8]'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
