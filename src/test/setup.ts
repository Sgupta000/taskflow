import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

if (typeof globalThis.ResizeObserver === 'undefined') {
  class ResizeObserverStub {
    public observe(): void {
      // No-op in jsdom
    }
    public unobserve(): void {
      // No-op in jsdom
    }
    public disconnect(): void {
      // No-op in jsdom
    }
  }
  globalThis.ResizeObserver = ResizeObserverStub;
}

afterEach(() => {
  cleanup();
});
