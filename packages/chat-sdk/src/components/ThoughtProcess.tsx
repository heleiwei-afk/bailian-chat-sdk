import React from 'react';
import type { Thought } from '@bailian/api';

interface ThoughtProcessProps {
  thoughts: Thought[];
}

export function ThoughtProcess({ thoughts }: ThoughtProcessProps) {
  return (
    <details className="bl-thought-process">
      <summary>思考过程</summary>
      {thoughts.map((thought, idx) => (
        <div key={idx} className="bl-thought-item">
          <div className="bl-thought-action">{thought.action_name}</div>
          {thought.thought && <div className="bl-thought-content">{thought.thought}</div>}
        </div>
      ))}
    </details>
  );
}
