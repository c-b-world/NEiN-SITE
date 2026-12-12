export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'strong'; value: string }
  | { type: 'em'; value: string }
  | { type: 'code'; value: string }
  | { type: 'link'; label: string; href: string }
  | { type: 'image'; alt: string; src: string };

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3 | 4; id: string; text: string }
  | { type: 'paragraph'; tokens: InlineToken[] }
  | { type: 'blockquote'; lines: InlineToken[][] }
  | { type: 'ul'; items: InlineToken[][] }
  | { type: 'ol'; items: InlineToken[][] }
  | { type: 'code'; language: string; code: string }
  | { type: 'table'; headers: InlineToken[][]; rows: InlineToken[][][] }
  | { type: 'hr' };

/**
 * Strictly validates URLs to prevent XSS via javascript:, data:, vbscript:, etc.
 * Allows http(s), mailto, root-relative/relative paths, and same-page hash anchors.
 */
export function sanitizeUrl(rawUrl: string, allowRelative = true): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject control characters and whitespace tricks
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('file:')
  ) {
    return null;
  }

  if (lower.startsWith('https://') || lower.startsWith('http://') || lower.startsWith('mailto:')) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
        return trimmed;
      }
      return null;
    } catch {
      return null;
    }
  }

  if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('#'))) {
    // Disallow protocol-relative URLs like //evil.example
    if (trimmed.startsWith('//')) return null;
    return trimmed;
  }

  return null;
}

export function slugifyHeading(text: string): string {
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || 'section';
}

export function parseInlineMarkdown(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let i = 0;
  let buffer = '';

  const flushBuffer = () => {
    if (buffer) {
      tokens.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (i < input.length) {
    // Inline code: `code`
    if (input[i] === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1) {
        flushBuffer();
        tokens.push({ type: 'code', value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Image: ![alt](url)
    if (input[i] === '!' && input[i + 1] === '[') {
      const closeBracket = input.indexOf(']', i + 2);
      if (closeBracket !== -1 && input[closeBracket + 1] === '(') {
        const closeParen = input.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          const alt = input.slice(i + 2, closeBracket);
          const rawSrc = input.slice(closeBracket + 2, closeParen);
          const safeSrc = sanitizeUrl(rawSrc, true);
          flushBuffer();
          if (safeSrc) {
            tokens.push({ type: 'image', alt, src: safeSrc });
          } else {
            tokens.push({ type: 'text', value: alt || '[画像URLが無効です]' });
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Link: [label](url)
    if (input[i] === '[') {
      const closeBracket = input.indexOf(']', i + 1);
      if (closeBracket !== -1 && input[closeBracket + 1] === '(') {
        const closeParen = input.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          const label = input.slice(i + 1, closeBracket);
          const rawHref = input.slice(closeBracket + 2, closeParen);
          const safeHref = sanitizeUrl(rawHref, true);
          flushBuffer();
          if (safeHref) {
            tokens.push({ type: 'link', label, href: safeHref });
          } else {
            tokens.push({ type: 'text', value: label });
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Bold: **text**
    if (input[i] === '*' && input[i + 1] === '*') {
      const end = input.indexOf('**', i + 2);
      if (end !== -1) {
        flushBuffer();
        tokens.push({ type: 'strong', value: input.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    // Italic: *text*
    if (input[i] === '*' && input[i + 1] !== ' ') {
      const end = input.indexOf('*', i + 1);
      if (end !== -1 && end > i + 1) {
        flushBuffer();
        tokens.push({ type: 'em', value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    buffer += input[i];
    i += 1;
  }

  flushBuffer();
  return tokens;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = trimmed.replace(/^\|/, '').replace(/\|$/, '').split('|');
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c.trim()));
}

function parseTableRow(line: string): InlineToken[][] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => parseInlineMarkdown(cell.trim()));
}

/**
 * Parses Markdown into a safe AST. Raw HTML tags are treated as plain text
 * (never injected into innerHTML / dangerouslySetInnerHTML), eliminating XSS.
 */
export function parseMarkdown(markdown: string): { blocks: MarkdownBlock[]; toc: TocHeading[] } {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks: MarkdownBlock[] = [];
  const toc: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  const nextUniqueId = (text: string): string => {
    const base = slugifyHeading(text);
    const count = usedIds.get(base) ?? 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // skip closing fence
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Headings (# to ####)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      const text = headingMatch[2].trim();
      const id = nextUniqueId(text);
      blocks.push({ type: 'heading', level, id, text });
      if (level === 2 || level === 3) {
        toc.push({ id, text, level });
      }
      i += 1;
      continue;
    }

    // Table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = parseTableRow(lines[i]);
      i += 2;
      const rows: InlineToken[][][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(parseTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: InlineToken[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        const content = lines[i].trim().replace(/^>\s?/, '');
        if (content) quoteLines.push(parseInlineMarkdown(content));
        i += 1;
      }
      blocks.push({ type: 'blockquote', lines: quoteLines });
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(parseInlineMarkdown(lines[i].trim().replace(/^[-*+]\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (collect contiguous lines until blank or block starter)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', tokens: parseInlineMarkdown(paraLines.join(' ')) });
  }

  return { blocks, toc };
}

/**
 * Estimates reading time in minutes for Japanese + English mixed prose.
 */
export function estimateReadingTimeMinutes(text: string): number {
  const cleaned = text.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>\-|[\]()]/g, ' ');
  const cjkChars = (cleaned.match(/[\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/g) || []).length;
  const latinWords = cleaned
    .replace(/[\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const minutes = cjkChars / 450 + latinWords / 200;
  return Math.max(1, Math.ceil(minutes));
}
