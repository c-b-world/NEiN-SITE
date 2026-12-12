import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Custom original geometric SVG emblem for NEiN / AURORA NEXT.
 * Represents optical wave refraction & disaster-watch clarity.
 */
export function BrandMark({ className = 'w-6 h-6' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="8"
        className="fill-[#0F52BA] dark:fill-[#38BDF8]"
        fillOpacity="0.14"
      />
      <rect
        x="2.75"
        y="2.75"
        width="26.5"
        height="26.5"
        rx="7.25"
        className="stroke-[#0F52BA] dark:stroke-[#38BDF8]"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 22.5V9.5L22.5 22.5V9.5"
        className="stroke-[#0F52BA] dark:stroke-[#E0F2FE]"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 16C10.5 12.2 21.5 19.8 25.5 16"
        className="stroke-[#0EA5E9] dark:stroke-[#38BDF8]"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
    </svg>
  );
}
