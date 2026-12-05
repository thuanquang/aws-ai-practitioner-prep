import Markdown from 'react-markdown';
import { memo } from 'react';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkBreaks from 'remark-breaks';
import rehypeKatex from 'rehype-katex';
import { FrenchEm } from './Pronounce';

/** Currency stays literal; formulas use $$...$$ inline or on separate lines. */
function RichText({ children, inline = false, className = '' }: {
  children: string; inline?: boolean; className?: string;
}) {
  const content = <Markdown
    disallowedElements={inline ? ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'pre', 'blockquote', 'hr'] : undefined}
    unwrapDisallowed
    remarkPlugins={[remarkGfm, remarkBreaks, [remarkMath, { singleDollarTextMath: false }]]}
    rehypePlugins={[[rehypeKatex, { trust: false, strict: 'ignore' }]]}
    components={{
      em: ({ children }) => <FrenchEm inline={inline}>{children}</FrenchEm>,
      p: ({ children }) => inline ? <span>{children}</span> : <p>{children}</p>,
      h1: ({ children }) => <h3>{children}</h3>,
      h2: ({ children }) => <h3>{children}</h3>,
      a: inline ? ({ children }) => <span>{children}</span> : ({ href, children }) => <a href={href} target="_blank" rel="noreferrer noopener">{children}</a>,
      img: ({ alt }) => <span>{alt}</span>,
      input: ({ checked }) => <span>{checked ? '☑' : '☐'}</span>,
      table: ({ children }) => <div className="rich-table" role="region" aria-label="Comparison table" tabIndex={0}><table>{children}</table></div>,
    }}>{children}</Markdown>;
  return inline ? <span className={`rich-text rich-inline ${className}`}>{content}</span>
    : <div className={`rich-text ${className}`}>{content}</div>;
}

export default memo(RichText);
