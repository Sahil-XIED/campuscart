// src/hooks/useDebounce.js

import { useState, useEffect } from 'react';

/**
 * Delays updating a value until the user stops typing.
 *
 * Without debounce: every keystroke fires an API call.
 * "p" → API call, "ph" → API call, "phy" → API call... wasteful.
 *
 * With debounce: only fires when the user pauses for `delay` ms.
 * Industry standard for search inputs is 300–500ms.
 *
 * @param {any}    value - the value to debounce (usually a search string)
 * @param {number} delay - milliseconds to wait (default 400)
 * @returns {any}        - the debounced value
 */
const useDebounce = (value, delay = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Set a timer to update debouncedValue after the delay
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: cancel the timer if value changes before delay expires
    // This is what makes it a "debounce" — each keystroke resets the clock
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;