import React, { useState } from 'react';
import { resolveAssetUrl } from '../lib/assets';
import { BrandMark } from './BrandMark';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveAssetUrl(src);

  if (!resolved || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || 'NEiN Visual'}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 via-sky-50 to-slate-200 dark:from-slate-900 dark:via-slate-800 dark:to-sky-950/50 text-slate-600 dark:text-slate-300 p-6 ${className}`}
      >
        <BrandMark className="w-8 h-8 opacity-85" />
        {fallbackTitle && (
          <span className="text-xs font-medium text-center max-w-[20ch] leading-relaxed">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
