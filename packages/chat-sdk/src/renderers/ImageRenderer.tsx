import React from 'react';

interface ImageRendererProps {
  src: string;
  alt?: string;
  onClick?: (src: string) => void;
}

export function ImageRenderer({ src, alt, onClick }: ImageRendererProps) {
  return (
    <div className="bl-image-renderer">
      <img
        className="bl-rendered-image"
        src={src}
        alt={alt || ''}
        loading="lazy"
        onClick={() => onClick?.(src)}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
      />
    </div>
  );
}
