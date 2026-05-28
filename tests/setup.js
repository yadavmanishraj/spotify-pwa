import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock window.Audio correctly
global.Audio = class {
  constructor() {
    this.addEventListener = vi.fn();
    this.removeEventListener = vi.fn();
    this.play = vi.fn().mockResolvedValue();
    this.pause = vi.fn();
    this.load = vi.fn();
    this.src = '';
    this.volume = 0.5;
    this.currentTime = 0;
    this.duration = 0;
  }
};

// Mock caches API
global.caches = {
  open: vi.fn().mockResolvedValue({
    match: vi.fn().mockResolvedValue(null),
    put: vi.fn().mockResolvedValue()
  })
};
