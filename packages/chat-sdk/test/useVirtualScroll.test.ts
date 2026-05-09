import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useVirtualScroll } from '../src/hooks/useVirtualScroll';

describe('useVirtualScroll', () => {
  it('should not enable virtual scroll for small lists', () => {
    const { result } = renderHook(() =>
      useVirtualScroll({
        itemCount: 10,
        estimatedItemHeight: 80,
      })
    );

    expect(result.current.isVirtual).toBe(false);
    expect(result.current.startIndex).toBe(0);
    expect(result.current.endIndex).toBe(9);
    expect(result.current.topPadding).toBe(0);
    expect(result.current.bottomPadding).toBe(0);
  });

  it('should enable virtual scroll for large lists', () => {
    const { result } = renderHook(() =>
      useVirtualScroll({
        itemCount: 200,
        estimatedItemHeight: 80,
      })
    );

    expect(result.current.isVirtual).toBe(true);
  });

  it('should return correct range for 0 items', () => {
    const { result } = renderHook(() =>
      useVirtualScroll({
        itemCount: 0,
        estimatedItemHeight: 80,
      })
    );

    expect(result.current.isVirtual).toBe(false);
    expect(result.current.startIndex).toBe(0);
    expect(result.current.endIndex).toBe(-1);
  });
});
