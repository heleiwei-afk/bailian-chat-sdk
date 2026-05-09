import React, { useState } from 'react';

interface FilePreviewProps {
  url: string;
  name: string;
  type: string;
  onClose: () => void;
}

export function FilePreview({ url, name, type, onClose }: FilePreviewProps) {
  const isPDF = type === 'application/pdf' || name.endsWith('.pdf');
  
  return (
    <div className="bl-file-preview-modal" onClick={onClose}>
      <div className="bl-file-preview-content" onClick={e => e.stopPropagation()}>
        <div className="bl-file-preview-header">
          <span>{name}</span>
          <button onClick={onClose} className="bl-file-preview-close">✕</button>
        </div>
        <div className="bl-file-preview-body">
          {isPDF ? (
            <iframe src={url} title={name} />
          ) : (
            <div className="bl-file-preview-unsupported">
              <p>无法预览此文件类型</p>
              <a href={url} target="_blank" rel="noopener noreferrer">下载文件</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
