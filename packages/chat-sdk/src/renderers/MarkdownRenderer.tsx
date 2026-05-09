import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  content: string;
  onImageClick?: (src: string) => void;
}

export function MarkdownRenderer({ content, onImageClick }: MarkdownRendererProps) {
  return (
    <ReactMarkdown
      className="bl-markdown"
      remarkPlugins={[remarkGfm]}
      children={content}
      components={{
        code({ className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const codeStr = String(children).replace(/\n$/, '');

          // 判断是否是代码块（而非行内代码）
          const isBlock = className || codeStr.includes('\n');
          if (isBlock) {
            return <CodeBlock language={match?.[1]}>{codeStr}</CodeBlock>;
          }
          return (
            <code className="bl-inline-code" {...props}>
              {children}
            </code>
          );
        },
        img({ src, alt }) {
          return (
            <img
              className="bl-markdown-img"
              src={src}
              alt={alt || ''}
              loading="lazy"
              onClick={() => src && onImageClick?.(src)}
              style={{ cursor: onImageClick ? 'pointer' : 'default' }}
            />
          );
        },
        a({ href, children }) {
          return (
            <a
              className="bl-markdown-link"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          );
        },
        table({ children }) {
          return (
            <div className="bl-table-wrapper">
              <table className="bl-markdown-table">{children}</table>
            </div>
          );
        },
      }}
    />
  );
}
