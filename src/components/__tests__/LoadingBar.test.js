import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import LoadingBar from '../LoadingBar.vue'

/**
 * Mount LoadingBar and return the wrapper plus a reference to window.__loadingBar
 * (which is set in onMounted).
 */
function mountLoadingBar() {
  const wrapper = mount(LoadingBar, {
    attachTo: document.body,
  })
  return { wrapper, loadingBar: window.__loadingBar }
}

describe('LoadingBar.vue', () => {
  let wrapper
  let loadingBar

  beforeEach(() => {
    window.__loadingBar = null
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    wrapper?.unmount()
    window.__loadingBar = null
  })

  describe('mount and registration', () => {
    it('is hidden by default', () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      const bar = document.querySelector('.loading-bar')
      expect(bar).toBeNull()
    })

    it('registers itself on window.__loadingBar after mount', () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      expect(window.__loadingBar).toBeDefined()
      expect(typeof window.__loadingBar.show).toBe('function')
      expect(typeof window.__loadingBar.hide).toBe('function')
      expect(typeof window.__loadingBar.forceHide).toBe('function')
    })

    it('removes window.__loadingBar on unmount', () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      expect(window.__loadingBar).toBeDefined()
      wrapper.unmount()
      wrapper = null
      expect(window.__loadingBar).toBeNull()
    })
  })

  describe('show()', () => {
    it('makes the loading bar visible', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      // Initially hidden
      expect(document.querySelector('.loading-bar')).toBeNull()

      // Show it
      loadingBar.show()
      await nextTick()

      const bar = document.querySelector('.loading-bar')
      expect(bar).not.toBeNull()
      expect(bar.classList.contains('loading-bar')).toBe(true)
    })

    it('shows the inner bar and glint elements', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      loadingBar.show()
      await nextTick()

      expect(document.querySelector('.loading-bar-inner')).not.toBeNull()
      expect(document.querySelector('.loading-bar-glint')).not.toBeNull()
    })
  })

  describe('hide()', () => {
    it('hides the bar after the completion delay (350ms)', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      loadingBar.show()
      await nextTick()
      expect(document.querySelector('.loading-bar')).not.toBeNull()

      // Hide and advance past the 350ms timer + transition fallback
      loadingBar.hide()
      vi.advanceTimersByTime(700)
      await nextTick()

      expect(document.querySelector('.loading-bar')).toBeNull()
    })

    it('sets the inner bar width to 100% on hide before fading out', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      loadingBar.show()
      await nextTick()

      const innerBar = document.querySelector('.loading-bar-inner')
      expect(innerBar).not.toBeNull()

      loadingBar.hide()
      // Should set width to 100% immediately
      expect(innerBar.style.width).toBe('100%')
    })

    it('does not hide the bar if there are still active requests (counting)', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      // Two concurrent requests
      loadingBar.show()
      loadingBar.show()
      await nextTick()
      expect(document.querySelector('.loading-bar')).not.toBeNull()

      // Hide one request — bar should still be visible
      loadingBar.hide()
      vi.advanceTimersByTime(700)
      await nextTick()
      expect(document.querySelector('.loading-bar')).not.toBeNull()

      // Hide the second request — bar should finally disappear
      loadingBar.hide()
      vi.advanceTimersByTime(700)
      await nextTick()
      expect(document.querySelector('.loading-bar')).toBeNull()
    })

    it('handles hide being called more times than show gracefully', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      loadingBar.show()
      await nextTick()

      // Call hide 3 times when only 1 show was called
      loadingBar.hide()
      loadingBar.hide()
      loadingBar.hide()

      vi.advanceTimersByTime(700)
      await nextTick()

      // Bar should be hidden (activeRequests stays at 0)
      expect(document.querySelector('.loading-bar')).toBeNull()
    })
  })

  describe('forceHide()', () => {
    it('immediately hides the bar regardless of active request count', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      // Start 3 concurrent requests
      loadingBar.show()
      loadingBar.show()
      loadingBar.show()
      await nextTick()

      expect(document.querySelector('.loading-bar')).not.toBeNull()

      // forceHide should hide immediately without waiting for timers
      loadingBar.forceHide()
      await nextTick()

      expect(document.querySelector('.loading-bar')).toBeNull()
    })

    it('resets activeRequests to 0', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      loadingBar.show()
      loadingBar.show()
      await nextTick()

      loadingBar.forceHide()
      // After forceHide, subsequent hide calls should not re-show
      loadingBar.hide()
      vi.advanceTimersByTime(400)
      await nextTick()

      expect(document.querySelector('.loading-bar')).toBeNull()
    })
  })

  describe('request counting', () => {
    it('toggles visibility correctly with interleaved show/hide calls', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      // Request 1 starts
      loadingBar.show()
      await nextTick()
      expect(document.querySelector('.loading-bar')).not.toBeNull()

      // Request 2 starts (while 1 is still pending)
      loadingBar.show()
      await nextTick()

      // Request 1 finishes
      loadingBar.hide()
      vi.advanceTimersByTime(700)
      await nextTick()
      // Bar should still be visible because request 2 is still active
      expect(document.querySelector('.loading-bar')).not.toBeNull()

      // Request 2 finishes
      loadingBar.hide()
      vi.advanceTimersByTime(700)
      await nextTick()
      // Bar should now be hidden
      expect(document.querySelector('.loading-bar')).toBeNull()
    })

    it('supports rapid show/hide cycles correctly', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      // Rapid cycle: show, hide immediately
      loadingBar.show()
      loadingBar.hide()
      vi.advanceTimersByTime(700)
      await nextTick()

      // Should be hidden (counter went 1 -> 0)
      expect(document.querySelector('.loading-bar')).toBeNull()
    })

    it('handles a burst of 10 concurrent requests', async () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      for (let i = 0; i < 10; i++) {
        loadingBar.show()
      }
      await nextTick()
      expect(document.querySelector('.loading-bar')).not.toBeNull()

      for (let i = 0; i < 9; i++) {
        loadingBar.hide()
      }
      vi.advanceTimersByTime(700)
      await nextTick()
      // 1 request still active
      expect(document.querySelector('.loading-bar')).not.toBeNull()

      loadingBar.hide()
      vi.advanceTimersByTime(700)
      await nextTick()
      expect(document.querySelector('.loading-bar')).toBeNull()
    })
  })

  describe('cleanup on unmount', () => {
    it('clears pending timer on unmount', () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      loadingBar = mountResult.loadingBar

      loadingBar.show()
      loadingBar.hide()
      // Timer is pending with 350ms

      const clearTimeoutSpy = vi.spyOn(global, 'clearTimeout')

      wrapper.unmount()

      expect(clearTimeoutSpy).toHaveBeenCalled()

      clearTimeoutSpy.mockRestore()
      wrapper = null
    })

    it('removes window.__loadingBar reference on unmount', () => {
      const mountResult = mountLoadingBar()
      wrapper = mountResult.wrapper
      expect(window.__loadingBar).not.toBeNull()

      wrapper.unmount()

      expect(window.__loadingBar).toBeNull()
      wrapper = null
    })
  })
})
