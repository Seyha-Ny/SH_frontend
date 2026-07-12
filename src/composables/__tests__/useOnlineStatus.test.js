import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

// --- Mocks ---
const mockError = vi.fn()
const mockSuccess = vi.fn()

vi.mock('../../stores/ui', () => ({
  useUiStore: () => ({
    error: mockError,
    success: mockSuccess,
  }),
}))

const mockT = vi.fn((key) => {
  const map = {
    'offline.toastTitle': "You're offline",
    'offline.toastMessage': 'Check your connection.',
    'offline.backTitle': 'Back online',
    'offline.backMessage': 'Your connection has been restored.',
  }
  return map[key] ?? key
})

vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: mockT }),
}))

// --- Import after mocks are hoisted ---
import { useOnlineStatus } from '../useOnlineStatus'

/**
 * Mount a thin wrapper component so Vue lifecycle hooks fire.
 */
function mountComposable(...args) {
  const result = {}
  mount({
    setup() {
      const data = useOnlineStatus(...args)
      Object.assign(result, data)
      return () => {} // render nothing
    },
    template: '<div />',
  })
  return result
}

describe('useOnlineStatus', () => {
  let addEventListenerSpy
  let removeEventListenerSpy

  beforeEach(() => {
    mockError.mockClear()
    mockSuccess.mockClear()
    mockT.mockClear()

    addEventListenerSpy = vi.spyOn(window, 'addEventListener')
    removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')

    // Default: online
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    })
  })

  afterEach(() => {
    addEventListenerSpy?.mockRestore()
    removeEventListenerSpy?.mockRestore()
  })

  it('returns isOnline as true when navigator.onLine is true', () => {
    const { isOnline } = mountComposable(false)
    expect(isOnline.value).toBe(true)
  })

  it('returns isOnline as false when navigator.onLine is false', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })
    const { isOnline } = mountComposable(false)
    expect(isOnline.value).toBe(false)
  })

  it('registers online and offline event listeners on mount', () => {
    mountComposable(false)
    expect(addEventListenerSpy).toHaveBeenCalledWith('online', expect.any(Function))
    expect(addEventListenerSpy).toHaveBeenCalledWith('offline', expect.any(Function))
  })

  it('does NOT show a toast on mount when online (showToasts=true)', () => {
    mountComposable(true)
    expect(mockError).not.toHaveBeenCalled()
    expect(mockSuccess).not.toHaveBeenCalled()
  })

  it('shows an error toast on mount when offline (showToasts=true)', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })
    mountComposable(true)
    expect(mockError).toHaveBeenCalledWith("You're offline", 'Check your connection.')
  })

  it('does not show toasts when showToasts is false', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })
    mountComposable(false)
    expect(mockError).not.toHaveBeenCalled()
  })

  it('sets isOnline to true and shows success toast when coming back online', async () => {
    // Start offline
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })
    const { isOnline } = mountComposable(true)

    // Simulate coming back online
    window.dispatchEvent(new Event('online'))
    await nextTick()

    expect(isOnline.value).toBe(true)
    expect(mockSuccess).toHaveBeenCalledWith('Back online', 'Your connection has been restored.')
  })

  it('sets isOnline to false and shows error toast when going offline', async () => {
    const { isOnline } = mountComposable(true)

    window.dispatchEvent(new Event('offline'))
    await nextTick()

    expect(isOnline.value).toBe(false)
    expect(mockError).toHaveBeenCalledWith("You're offline", 'Check your connection.')
  })

  it('cleans up event listeners on unmount', () => {
    // Spy on removeEventListener before mounting
    const removeSpy = vi.spyOn(window, 'removeEventListener')

    const wrapper = mount({
      setup() {
        useOnlineStatus(false)
        return () => {}
      },
      template: '<div />',
    })

    wrapper.unmount()

    expect(removeSpy).toHaveBeenCalledWith('online', expect.any(Function))
    expect(removeSpy).toHaveBeenCalledWith('offline', expect.any(Function))

    removeSpy.mockRestore()
  })
})
