import { useState, useCallback, useRef, useEffect } from 'react';
import type { BailianAPI, FileObject } from '@bailian/api';
import type { Attachment } from '../types';

interface UseFileUploadOptions {
  client?: BailianAPI;
  accept?: string;
  maxSize?: number; // bytes
  onError?: (error: Error) => void;
}

export function useFileUpload(options: UseFileUploadOptions) {
  const [isUploading, setIsUploading] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const blobUrlsRef = useRef<Set<string>>(new Set());

  // Cleanup DOM element and blob URLs on unmount
  useEffect(() => {
    return () => {
      if (inputRef.current) {
        document.body.removeChild(inputRef.current);
        inputRef.current = null;
      }
      blobUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
      blobUrlsRef.current.clear();
    };
  }, []);

  const processFile = useCallback(async (file: File) => {
    if (options.maxSize && file.size > options.maxSize) {
      options.onError?.(new Error(`File size exceeds ${options.maxSize} bytes`));
      return;
    }

    const isImage = file.type.startsWith('image/');

    if (options.client) {
      setIsUploading(true);
      try {
        const result: FileObject = await options.client.files.upload({ 
          file,
          purpose: 'file-extract'
        });
        const attachment: Attachment = {
          id: result.id,
          name: result.filename,
          type: isImage ? 'image' : 'file',
          size: result.bytes,
        };
        setAttachments(prev => [...prev, attachment]);
      } catch (err) {
        options.onError?.(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setIsUploading(false);
      }
    } else {
      // No client — use local blob URL
      const blobUrl = URL.createObjectURL(file);
      blobUrlsRef.current.add(blobUrl);
      const attachment: Attachment = {
        id: `local-${Date.now()}`,
        name: file.name,
        type: isImage ? 'image' : 'file',
        url: blobUrl,
        size: file.size,
      };
      setAttachments(prev => [...prev, attachment]);
    }
  }, [options]);

  const openFilePicker = useCallback(() => {
    if (!inputRef.current) {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = options.accept || '*';
      input.style.display = 'none';
      document.body.appendChild(input);
      inputRef.current = input;
    }

    const input = inputRef.current;
    input.onchange = async () => {
      const file = input.files?.[0];
      if (file) {
        await processFile(file);
      }
      input.value = '';
    };

    input.click();
  }, [options, processFile]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      await processFile(file);
    }
  }, [processFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const removeAttachment = useCallback((id: string) => {
    setAttachments(prev => {
      const removed = prev.find(a => a.id === id);
      if (removed?.url && blobUrlsRef.current.has(removed.url)) {
        URL.revokeObjectURL(removed.url);
        blobUrlsRef.current.delete(removed.url);
      }
      return prev.filter(a => a.id !== id);
    });
  }, []);

  const clearAttachments = useCallback(() => {
    blobUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    blobUrlsRef.current.clear();
    setAttachments([]);
  }, []);

  return {
    isUploading,
    attachments,
    isDragging,
    openFilePicker,
    removeAttachment,
    clearAttachments,
    handleDrop,
    handleDragOver,
    handleDragLeave,
  };
}
