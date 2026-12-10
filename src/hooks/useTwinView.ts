import { useCallback, useState } from 'react';

export type TwinView = '3d' | '2d';

const KEY = 'greenhouse.twinView';

/**
 * 3D twin or 2D plan. The 2D plan is the default on tablets and phones and when the system asks
 * for reduced motion; 3D stays one click away. The choice is remembered.
 */
export function useTwinView(): [TwinView, (v: TwinView) => void] {
  const [view, setView] = useState<TwinView>(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === '3d' || saved === '2d') return saved;
    } catch {
      // Storage can be unavailable (private mode); fall through to the default.
    }
    if (typeof window === 'undefined' || !window.matchMedia) return '3d';
    const small = window.matchMedia('(max-width: 1279px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return small || reduced ? '2d' : '3d';
  });

  const choose = useCallback((v: TwinView) => {
    setView(v);
    try {
      localStorage.setItem(KEY, v);
    } catch {
      // Not remembered, still switched.
    }
  }, []);

  return [view, choose];
}
