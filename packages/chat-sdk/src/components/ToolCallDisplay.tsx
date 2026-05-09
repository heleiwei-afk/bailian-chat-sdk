import React from 'react';

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

interface ToolCallDisplayProps {
  toolCalls: ToolCall[];
}

export function ToolCallDisplay({ toolCalls }: ToolCallDisplayProps) {
  return (
    <div className="bl-tool-calls">
      {toolCalls.map(call => (
        <div key={call.id} className="bl-tool-call-item">
          <span className="bl-tool-call-icon">🔧</span>
          <span className="bl-tool-call-name">{call.function.name}</span>
          <details className="bl-tool-call-args">
            <summary>参数</summary>
            <pre>{call.function.arguments}</pre>
          </details>
        </div>
      ))}
    </div>
  );
}
