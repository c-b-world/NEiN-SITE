import React from 'react';
import { getQuotaUpgradeLink } from '../lib/firebase';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  isQuotaError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '', isQuotaError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const msg = error?.message || '予期しないエラーが発生しました。';
    const isQuotaError =
      msg.toLowerCase().includes('quota exceeded') ||
      msg.toLowerCase().includes('resource-exhausted');
    return { hasError: true, message: msg, isQuotaError };
  }

  componentDidCatch(error: Error) {
    console.error('Portal ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#070B14] text-[#0B1220] dark:text-[#F1F5F9] flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-5 shadow-sm">
          <h1 className="font-display text-xl font-bold">
            {this.state.isQuotaError
              ? '無料枠の上限に達しました'
              : 'データの読み込みまたは操作中に問題が発生しました'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {this.state.isQuotaError
              ? 'Firebase Firestore 無料枠の1日あたりの上限に達したため、一時的にリアルタイム同期を制限しています。上限は毎日太平洋時間 0:00 に自動リセットされます。'
              : '権限設定またはネットワーク接続により処理を完了できませんでした。ページを再読み込みして、静的データモードで閲覧を継続できます。'}
          </p>
          {this.state.isQuotaError && (
            <a
              href={getQuotaUpgradeLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-medium text-[#0F52BA] dark:text-[#38BDF8] underline"
            >
              Firebase コンソールでデータベース使用状況を確認する →
            </a>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '', isQuotaError: false });
                window.location.hash = '#/';
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#0F52BA] dark:bg-[#0284C7]"
            >
              ホームへ戻る
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700"
            >
              再読み込み
            </button>
          </div>
        </div>
      </div>
    );
  }
}
