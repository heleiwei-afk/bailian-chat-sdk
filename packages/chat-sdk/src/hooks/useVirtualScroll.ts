import { useState, useRef, useCallback, useEffect, useMemo } from 'react';

interface UseVirtualScrollOptions {
  /** 总项目数 */
  itemCount: number;
  /** 预估每项高度 */
  estimatedItemHeight: number;
  /** 上下额外渲染的项目数 */
  overscan?: number;
}

interface VirtualScrollResult {
  /** 容器 ref */
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** 可见项目的起始索引 */
  startIndex: number;
  /** 可见项目的结束索引 */
  endIndex: number;
  /** 顶部占位高度 */
  topPadding: number;
  /** 底部占位高度 */
  bottomPadding: number;
  /** 滚动事件处理 */
  onScroll: () => void;
  /** 是否启用虚拟滚动（项目数少时不启用） */
  isVirtual: boolean;
}

const VIRTUAL_THRESHOLD = 100; // 超过 100 条消息才启用虚拟滚动

export function useVirtualScroll(options: UseVirtualScrollOptions): VirtualScrollResult {
  const { itemCount, estimatedItemHeight, overscan = 5 } = options;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  const isVirtual = itemCount > VIRTUAL_THRESHOLD;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });

    observer.observe(container);
    setContainerHeight(container.clientHeight);

    return () => observer.disconnect();
  }, []);

  const onScroll = useCallback(() => {
    const container = containerRef.current;
    if (container) {
      setScrollTop(container.scrollTop);
    }
  }, []);

  const { startIndex, endIndex, topPadding, bottomPadding } = useMemo(() => {
    if (!isVirtual) {
      return {
        startIndex: 0,
        endIndex: itemCount - 1,
        topPadding: 0,
        bottomPadding: 0,
      };
    }

    const totalHeight = itemCount * estimatedItemHeight;
    const start = Math.max(0, Math.floor(scrollTop / estimatedItemHeight) - overscan);
    const visibleCount = Math.ceil(containerHeight / estimatedItemHeight);
    const end = Math.min(itemCount - 1, start + visibleCount + overscan * 2);

    return {
      startIndex: start,
      endIndex: end,
      topPadding: start * estimatedItemHeight,
      bottomPadding: Math.max(0, (itemCount - end - 1) * estimatedItemHeight),
    };
  }, [isVirtual, itemCount, estimatedItemHeight, scrollTop, containerHeight, overscan]);

  return {
    containerRef,
    startIndex,
    endIndex,
    topPadding,
    bottomPadding,
    onScroll,
    isVirtual,
  };
}
