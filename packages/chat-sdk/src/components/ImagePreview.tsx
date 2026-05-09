import React, { useState } from 'react';

interface ImagePreviewProps {
  src: string;
  alt?: string;
  onClose: () => void;
}

export function ImagePreview({ src, alt, onClose }: ImagePreviewProps) {
  return (
    <div className="bl-image-preview-overlay" onClick={onClose}>
      <div className="bl-image-preview-content" onClick={e => e.stopPropagation()}>
        <button className="bl-image-preview-close" onClick={onClose} type="button">
          ✕
        </button>
        <img src={src} alt={alt || ''} className="bl-image-preview-img" />
      </div>
    </div>
  );
}
