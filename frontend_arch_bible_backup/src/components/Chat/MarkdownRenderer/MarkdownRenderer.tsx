import React from 'react';
import { cn } from '@/lib/utils';

interface MarkdownRendererProps {
  content: string;
}

const parseInline = (text: string): React.ReactNode => {
  // Handle inline code first
  const parts = text.split(/(`[^`]+`)/);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="inline-code">{part.slice(1, -1)}</code>;
    }
    // Handle bold
    const boldParts = part.split(/(\*\*[^*]+\*\*)/);
    return boldParts.map((bp, j) => {
      if (bp.startsWith('**') && bp.endsWith('**')) {
        return <strong key={j}>{bp.slice(2, -2)}</strong>;
      }
      // Handle italic
      const italicParts = bp.split(/(\*[^*]+\*)/);
      return italicParts.map((ip, k) => {
        if (ip.startsWith('*') && ip.endsWith('*')) {
          return <em key={k}>{ip.slice(1, -1)}</em>;
        }
        return <span key={k}>{ip}</span>;
      });
    });
  });
};

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // Skip closing ```
      blocks.push(
        <pre key={blocks.length} className="code-block">
          <code className={cn('language-' + lang)}>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Headers
    const headerMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      const text = headerMatch[2];
      const Tag = `h${level + 3}` as keyof JSX.IntrinsicElements; // h4, h5, h6
      blocks.push(
        <Tag key={blocks.length} className="markdown-heading">
          {parseInline(text)}
        </Tag>
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (line.trim() === '---' || line.trim() === '***') {
      blocks.push(<hr key={blocks.length} className="markdown-hr" />);
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      blocks.push(
        <blockquote key={blocks.length} className="markdown-blockquote">
          {parseInline(quoteLines.join('\n'))}
        </blockquote>
      );
      continue;
    }

    // Lists
    if (line.match(/^[\-\*\+]\s+/) || line.match(/^\d+\.\s+/)) {
      const listItems: React.ReactNode[] = [];
      const isOrdered = line.match(/^\d+\.\s+/);
      while (i < lines.length && (lines[i].match(/^[\-\*\+]\s+/) || lines[i].match(/^\d+\.\s+/))) {
        const itemText = lines[i].replace(/^[\-\*\+]\s+/, '').replace(/^\d+\.\s+/, '');
        listItems.push(<li key={listItems.length}>{parseInline(itemText)}</li>);
        i++;
      }
      blocks.push(
        isOrdered ? (
          <ol key={blocks.length} className="markdown-list markdown-ol">{listItems}</ol>
        ) : (
          <ul key={blocks.length} className="markdown-list markdown-ul">{listItems}</ul>
        )
      );
      continue;
    }

    // Paragraph
    if (line.trim() !== '') {
      const paragraphLines: string[] = [line];
      i++;
      while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('```') && !lines[i].match(/^#{1,3}\s/) && !lines[i].trim().match(/^[\-\*\+]\s+/) && !lines[i].trim().match(/^\d+\.\s+/) && !lines[i].startsWith('> ')) {
        paragraphLines.push(lines[i]);
        i++;
      }
      blocks.push(
        <p key={blocks.length} className="markdown-paragraph">
          {parseInline(paragraphLines.join(' '))}
        </p>
      );
      continue;
    }

    i++;
  }

  return <div className="markdown-content">{blocks}</div>;
}