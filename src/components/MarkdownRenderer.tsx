import React from 'react';
import { parseMarkdown, type InlineToken, type MarkdownBlock } from '../lib/markdown';
import { resolveAssetUrl } from '../lib/assets';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

function renderInlineTokens(tokens: InlineToken[], keyPrefix: string): React.ReactNode {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'text':
        return <React.Fragment key={key}>{token.value}</React.Fragment>;
      case 'strong':
        return (
          <strong key={key} className="font-semibold text-[#0B1220] dark:text-[#F8FAFC]">
            {token.value}
          </strong>
        );
      case 'em':
        return (
          <em key={key} className="italic">
            {token.value}
          </em>
        );
      case 'code':
        return (
          <code
            key={key}
            className="font-mono text-[0.875em] px-1.5 py-0.5 rounded bg-slate-900/5 dark:bg-white/10 text-[#0F52BA] dark:text-[#7DD3FC]"
          >
            {token.value}
          </code>
        );
      case 'link': {
        const isExternal = token.href.startsWith('http://') || token.href.startsWith('https://');
        return (
          <a
            key={key}
            href={token.href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="text-[#0F52BA] dark:text-[#38BDF8] underline underline-offset-4 decoration-[#0F52BA]/40 dark:decoration-[#38BDF8]/40 hover:decoration-current transition-colors"
          >
            {token.label}
          </a>
        );
      }
      case 'image':
        return (
          <img
            key={key}
            src={resolveAssetUrl(token.src)}
            alt={token.alt || '記事内画像'}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="my-4 rounded-xl border border-slate-200 dark:border-slate-800 max-w-full h-auto"
          />
        );
      default:
        return null;
    }
  });
}

function renderBlock(block: MarkdownBlock, idx: number): React.ReactNode {
  switch (block.type) {
    case 'heading': {
      const classes: Record<1 | 2 | 3 | 4, string> = {
        1: 'text-2xl sm:text-3xl font-bold tracking-tight mt-10 mb-4 text-[#0B1220] dark:text-[#F8FAFC] scroll-mt-28',
        2: 'text-xl sm:text-2xl font-semibold tracking-tight mt-10 mb-4 pb-2 border-b border-slate-200/80 dark:border-slate-800 text-[#0B1220] dark:text-[#F8FAFC] scroll-mt-28',
        3: 'text-lg font-semibold mt-7 mb-3 text-[#0B1220] dark:text-[#F1F5F9] scroll-mt-28',
        4: 'text-base font-semibold mt-5 mb-2 text-[#0B1220] dark:text-[#F1F5F9] scroll-mt-28',
      };
      if (block.level === 1) return <h1 key={idx} id={block.id} className={classes[1]}>{block.text}</h1>;
      if (block.level === 2) return <h2 key={idx} id={block.id} className={classes[2]}>{block.text}</h2>;
      if (block.level === 3) return <h3 key={idx} id={block.id} className={classes[3]}>{block.text}</h3>;
      return <h4 key={idx} id={block.id} className={classes[4]}>{block.text}</h4>;
    }
    case 'paragraph':
      return (
        <p key={idx} className="my-4 leading-7 text-slate-700 dark:text-slate-300">
          {renderInlineTokens(block.tokens, `p-${idx}`)}
        </p>
      );
    case 'blockquote':
      return (
        <blockquote
          key={idx}
          className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/60 px-5 py-4 text-sm leading-7 text-slate-700 dark:text-slate-300"
        >
          {block.lines.map((line, lIdx) => (
            <p key={lIdx} className={lIdx > 0 ? 'mt-2' : ''}>
              {renderInlineTokens(line, `bq-${idx}-${lIdx}`)}
            </p>
          ))}
        </blockquote>
      );
    case 'ul':
      return (
        <ul key={idx} className="my-4 space-y-2 list-disc pl-6 text-slate-700 dark:text-slate-300 leading-7">
          {block.items.map((item, iIdx) => (
            <li key={iIdx}>{renderInlineTokens(item, `ul-${idx}-${iIdx}`)}</li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol key={idx} className="my-4 space-y-2 list-decimal pl-6 text-slate-700 dark:text-slate-300 leading-7">
          {block.items.map((item, iIdx) => (
            <li key={iIdx}>{renderInlineTokens(item, `ol-${idx}-${iIdx}`)}</li>
          ))}
        </ol>
      );
    case 'code':
      return (
        <div key={idx} className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          {block.language && (
            <div className="px-4 py-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              {block.language}
            </div>
          )}
          <pre className="p-4 overflow-x-auto bg-slate-950 text-slate-100 text-xs sm:text-sm font-mono leading-6">
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case 'table':
      return (
        <div key={idx} className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100/70 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800">
                {block.headers.map((header, hIdx) => (
                  <th key={hIdx} className="px-4 py-2.5 font-semibold text-[#0B1220] dark:text-[#F8FAFC]">
                    {renderInlineTokens(header, `th-${idx}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx} className="bg-white/60 dark:bg-slate-950/40">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-slate-700 dark:text-slate-300 align-top">
                      {renderInlineTokens(cell, `td-${idx}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'hr':
      return <hr key={idx} className="my-8 border-slate-200 dark:border-slate-800" />;
    default:
      return null;
  }
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const { blocks } = parseMarkdown(content);
  return <div className={`max-w-none ${className}`}>{blocks.map((block, idx) => renderBlock(block, idx))}</div>;
}
