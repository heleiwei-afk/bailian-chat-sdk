import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from '../src/hooks/useTheme';

describe('useTheme', () => {
  it('should initialize with light theme', () => {
    const { result } = renderHook(() => useTheme('light'));
    expect(result.current.theme).toBe('light');
  });

  it('should initialize with dark theme', () => {
    const { result } = renderHook(() => useTheme('dark'));
    expect(result.current.theme).toBe('dark');
  });

  it('should switch theme', () => {
    const { result } = renderHook(() => useTheme('light'));
    
    act(() => {
      result.current.setTheme('dark');
    });
    
    expect(result.current.theme).toBe('dark');
  });

  it('should detect system theme when auto', () => {
    const { result } = renderHook(() => useTheme('auto'));
    expect(['light', 'dark']).toContain(result.current.theme);
  });
});
