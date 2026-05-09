import React, { useState, useCallback } from 'react';

interface CodeBlockProps {
  language?: string;
  children: string;
}

export function CodeBlock({ language, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const textarea = document.createElement('textarea');
      textarea.value = children;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [children]);

  return (
    <div className="bl-code-block">
      <div className="bl-code-header">
        <span className="bl-code-lang">{language || 'text'}</span>
        <button className="bl-code-copy" onClick={handleCopy} type="button">
          {copied ? '✓' : '⎘'}
        </button>
      </div>
      <pre className="bl-code-pre">
        <code className={language ? `language-${language}` : ''}>{children}</code>
      </pre>
    </div>
  );
}
