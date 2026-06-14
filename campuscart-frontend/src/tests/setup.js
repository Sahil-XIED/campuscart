// campuscart-frontend/src/tests/setup.js

import '@testing-library/jest-dom';

/**
 * Global mocks applied before every frontend test.
 *
 * We mock:
 * 1. localStorage — jsdom has it but we want clean state
 * 2. window.matchMedia — not in jsdom
 * 3. IntersectionObserver — not in jsdom
 */

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem:    (k)    => store[k] ?? null,
    setItem:    (k, v) => { store[k] = String(v); },
    removeItem: (k)    => { delete store[k]; },
    clear:      ()     => { store = {}; },
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock matchMedia — required by some components
window.matchMedia = window.matchMedia || function () {
  return {
    matches:             false,
    addListener:         () => {},
    removeListener:      () => {},
    addEventListener:    () => {},
    removeEventListener: () => {},
  };
};

// Mock IntersectionObserver — used by lazy loading
window.IntersectionObserver = class {
  observe()   {}
  unobserve() {}
  disconnect(){}
};

// Suppress console.error for known expected errors in tests
const originalError = console.error;
// eslint-disable-next-line no-undef
beforeAll(() => {
  console.error = (...args) => {
    if (args[0]?.includes('Warning:')) return;
    originalError(...args);
  };
});
// eslint-disable-next-line no-undef
afterAll(() => {
  console.error = originalError;
});