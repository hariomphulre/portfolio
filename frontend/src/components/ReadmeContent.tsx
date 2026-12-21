import { type ReactNode } from 'react';

export type Readme = { markdown: string; rawUrl: string; pageUrl: string };

function resolveUrl(value: string, base: string): string | undefined {
  try {
    const url = new URL(value, base);
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}

function inline(text: string, readme: Readme): ReactNode[] {
  const pattern = /(!?\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\*\*([^*]+)\*\*|__([^_]+)__|\x60([^\x60]+)\x60|<img\b[^>]*>)/gi;
  const nodes: ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > end) nodes.push(text.slice(end, index));
    const key = String(index);
    if (match[1]?.startsWith('![')) {
      const src = resolveUrl(match[3], readme.rawUrl);
      if (src) nodes.push(<img key={key} src={src} alt={match[2]} loading="lazy" />);
    } else if (match[1]?.startsWith('[')) {
      const href = resolveUrl(match[3], readme.pageUrl);
      nodes.push(href ? <a key={key} href={href} target="_blank" rel="noreferrer">{match[2]}</a> : match[2]);
    } else if (match[4] || match[5]) nodes.push(<strong key={key}>{match[4] || match[5]}</strong>);
    else if (match[6]) nodes.push(<code key={key}>{match[6]}</code>);
    else {
      const src = match[0].match(/\bsrc=["']([^"']+)["']/i)?.[1];
      const alt = match[0].match(/\balt=["']([^"']*)["']/i)?.[1] || '';
      const resolved = src && resolveUrl(src, readme.rawUrl);
      if (resolved) nodes.push(<img key={key} src={resolved} alt={alt} loading="lazy" />);
    }
    end = index + match[0].length;
  }
  if (end < text.length) nodes.push(text.slice(end));
  return nodes;
}

export function ReadmeContent({ readme }: { readme: Readme }) {
  const lines = readme.markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  const startsBlock = (line: string) => /^(?:#{1,6}\s|\x60\x60\x60|~~~|[-*+]\s|\d+\.\s|>\s?|---+\s*$)/.test(line);
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const key = i;
    const fence = line.match(/^\s*(?:\x60\x60\x60|~~~)(.*)/);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*(?:\x60\x60\x60|~~~)/.test(lines[i])) code.push(lines[i++]);
      i++;
      blocks.push(<pre key={key}><code>{code.join('\n')}</code></pre>);
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      const Tag = ('h' + heading[1].length) as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      blocks.push(<Tag key={key}>{inline(heading[2], readme)}</Tag>);
      i++; continue;
    }
    if (/^\s*---+\s*$/.test(line)) { blocks.push(<hr key={key} />); i++; continue; }
    if (/^(?:[-*+]\s|\d+\.\s)/.test(line)) {
      const ordered = /^\d+\./.test(line);
      const items: ReactNode[] = [];
      while (i < lines.length && /^(?:[-*+]\s|\d+\.\s)/.test(lines[i])) {
        const item = lines[i].replace(/^(?:[-*+]|\d+\.)\s+/, '');
        items.push(<li key={i}>{inline(item, readme)}</li>); i++;
      }
      blocks.push(ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>);
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push(<blockquote key={key}>{inline(quote.join(' '), readme)}</blockquote>);
      continue;
    }
    const paragraph = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) paragraph.push(lines[i++]);
    const content = paragraph.join('\n').replace(/<\/?(?:div|center|p|br|a|details|summary)\b[^>]*>/gi, '');
    if (content.trim()) blocks.push(<p key={key}>{inline(content, readme)}</p>);
  }
  return <div className="readme-content">{blocks}</div>;
}
