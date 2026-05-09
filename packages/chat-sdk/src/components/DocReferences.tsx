import React from 'react';
import type { DocReference } from '@bailian/api';

interface DocReferencesProps {
  references: DocReference[];
}

export function DocReferences({ references }: DocReferencesProps) {
  return (
    <div className="bl-doc-references">
      {references.map((ref, idx) => (
        <div key={idx} className="bl-doc-ref-item">
          <span className="bl-doc-ref-title">{ref.title}</span>
        </div>
      ))}
    </div>
  );
}
