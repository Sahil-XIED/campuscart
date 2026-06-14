// campuscart-frontend/src/tests/hooks/useDebounce.test.js

import { renderHook, act } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import useDebounce from '../../hooks/useDebounce';

/**
 * Tests for the useDebounce custom hook.
 *
 * We use fake timers (vi.useFakeTimers) so tests don't
 * actually wait 400ms — they run in milliseconds.
 */
describe('useDebounce', () => {

  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  test('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('initial', 400));
    expect(result.current).toBe('initial');
  });

  test('does not update value before delay expires', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 400),
      { initialProps: { value: 'initial' } }
    );

    rerender({ value: 'updated' });

    // 200ms has passed — delay not expired yet
    act(() => { vi.advanceTimersByTime(200); });
    expect(result.current).toBe('initial');
  });

  test('updates value after delay expires', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 400),
      { initialProps: { value: 'initial' } }
    );

    rerender({ value: 'updated' });

    // Full 400ms has passed
    act(() => { vi.advanceTimersByTime(400); });
    expect(result.current).toBe('updated');
  });

  test('resets timer if value changes rapidly', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 400),
      { initialProps: { value: 'a' } }
    );

    // Type rapidly
    rerender({ value: 'ab' });
    act(() => { vi.advanceTimersByTime(200); });

    rerender({ value: 'abc' });
    act(() => { vi.advanceTimersByTime(200); });

    // Only 200ms since last change — not updated yet
    expect(result.current).toBe('a');

    // Now full 400ms since last change
    act(() => { vi.advanceTimersByTime(200); });
    expect(result.current).toBe('abc');
  });
});