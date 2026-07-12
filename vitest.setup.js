import { vi } from 'vitest'

/**
 * vue-devtools-kit tries to access localStorage during module init and
 * jsdom throws SecurityError without --localstorage-file. Mock it here so
 * all tests (especially auth store tests that rely on localStorage) work.
 */
const store = {}
const localStorageMock = {
  getItem: vi.fn((key) => store[key] ?? null),
  setItem: vi.fn((key, value) => { store[key] = String(value) }),
  removeItem: vi.fn((key) => { delete store[key] }),
  clear: vi.fn(() => { Object.keys(store).forEach((k) => delete store[k]) }),
  get length() {
    return Object.keys(store).length
  },
  key: vi.fn((index) => Object.keys(store)[index] ?? null),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  configurable: true,
  writable: true,
})
