import React from 'react';

interface FileRendererProps {
  name: string;
  size?: number;
  url?: string;
}

function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf': return '📄';
    case 'doc': case 'docx': return '📝';
    case 'xls': case 'xlsx': return '📊';
    case 'ppt': case 'pptx': return '📎';
    case 'zip': case 'rar': case '7z': return '📦';
    case 'mp3': case 'wav': case 'ogg': return '🎵';
    case 'mp4': case 'avi': case 'mov': return '🎬';
    default: return '📁';
  }
}

export function FileRenderer({ name, size, url }: FileRendererProps) {
  const content = (
    <div className="bl-file-renderer">
      <span className="bl-file-icon">{getFileIcon(name)}</span>
      <div className="bl-file-info">
        <span className="bl-file-name">{name}</span>
        {size != null && <span className="bl-file-size">{formatFileSize(size)}</span>}
      </div>
    </div>
  );

  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="bl-file-link">
        {content}
      </a>
    );
  }
  return content;
}
