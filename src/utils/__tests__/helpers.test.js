import { describe, it, expect } from 'vitest'
import { formatPrice, getImageUrl, getCdnImageUrl } from '../helpers'

describe('formatPrice', () => {
  it('formats a whole number as USD currency', () => {
    expect(formatPrice(29)).toBe('$29.00')
  })

  it('formats a decimal number', () => {
    expect(formatPrice(49.99)).toBe('$49.99')
  })

  it('formats zero', () => {
    expect(formatPrice(0)).toBe('$0.00')
  })

  it('formats large numbers with commas', () => {
    expect(formatPrice(1234.56)).toBe('$1,234.56')
  })

  it('handles string numbers by coercing', () => {
    expect(formatPrice('19.95')).toBe('$19.95')
  })
})

describe('getImageUrl', () => {
  it('returns empty string for falsy input', () => {
    expect(getImageUrl('')).toBe('')
    expect(getImageUrl(null)).toBe('')
    expect(getImageUrl(undefined)).toBe('')
  })

  it('returns the input as-is for absolute http URLs', () => {
    const url = 'https://cdn.example.com/img.png'
    expect(getImageUrl(url)).toBe(url)
  })

  it('strips storage/ prefix and prepends the storage base', () => {
    const result = getImageUrl('storage/products/1.jpg')
    expect(result).toBe('/storage/products/1.jpg')
  })

  it('prepends storage base for a plain relative path', () => {
    const result = getImageUrl('products/1.jpg')
    expect(result).toBe('/storage/products/1.jpg')
  })
})

describe('getCdnImageUrl', () => {
  it('returns empty string for falsy input', () => {
    expect(getCdnImageUrl('')).toBe('')
    expect(getCdnImageUrl(null)).toBe('')
    expect(getCdnImageUrl(undefined)).toBe('')
  })

  it('returns the input as-is for absolute http URLs', () => {
    const url = 'https://cdn.example.com/img.png'
    expect(getCdnImageUrl(url)).toBe(url)
  })

  it('strips storage/ prefix and prepends the cdn base', () => {
    const result = getCdnImageUrl('storage/products/1.jpg')
    expect(result).toBe('/storage/products/1.jpg')
  })

  it('prepends cdn base for a plain relative path', () => {
    const result = getCdnImageUrl('products/1.jpg')
    expect(result).toBe('/storage/products/1.jpg')
  })
})
