import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { setPageHead, setProductHead } from '../seo'

beforeEach(() => {
  document.head.innerHTML = ''
  document.title = ''
})

afterEach(() => {
  document.head.innerHTML = ''
  document.title = ''
})

describe('setPageHead', () => {
  it('sets the document title from a title string', () => {
    setPageHead({ title: 'All Products' })
    expect(document.title).toBe('All Products — SH_store')
  })

  it('uses the base name when no title is given', () => {
    setPageHead({})
    expect(document.title).toBe('SH_store')
  })

  it('sets a meta description tag', () => {
    setPageHead({ description: 'Browse our catalog.' })
    const meta = document.querySelector('meta[name="description"]')
    expect(meta).not.toBeNull()
    expect(meta.getAttribute('content')).toBe('Browse our catalog.')
  })

  it('does not create a description meta when description is empty', () => {
    setPageHead({ title: 'Home' })
    const meta = document.querySelector('meta[name="description"]')
    expect(meta).toBeNull()
  })

  it('sets OG title from og.title when provided', () => {
    setPageHead({
      title: 'Products',
      og: { title: 'Shop All Products' },
    })
    const ogTitle = document.querySelector('meta[property="og:title"]')
    expect(ogTitle.getAttribute('content')).toBe('Shop All Products')
  })

  it('falls back to page title for OG title', () => {
    setPageHead({ title: 'Products' })
    const ogTitle = document.querySelector('meta[property="og:title"]')
    expect(ogTitle.getAttribute('content')).toBe('Products')
  })

  it('falls back to base name for OG title when nothing else', () => {
    setPageHead({})
    const ogTitle = document.querySelector('meta[property="og:title"]')
    expect(ogTitle.getAttribute('content')).toBe('SH_store')
  })

  it('sets OG description, image, url, type, and site_name', () => {
    setPageHead({
      title: 'Product',
      description: 'A great product.',
      og: {
        image: 'https://example.com/img.png',
        url: 'https://example.com/p/1',
        type: 'product',
      },
    })
    expect(document.querySelector('meta[property="og:description"]').getAttribute('content')).toBe('A great product.')
    expect(document.querySelector('meta[property="og:image"]').getAttribute('content')).toBe('https://example.com/img.png')
    expect(document.querySelector('meta[property="og:url"]').getAttribute('content')).toBe('https://example.com/p/1')
    expect(document.querySelector('meta[property="og:type"]').getAttribute('content')).toBe('product')
    expect(document.querySelector('meta[property="og:site_name"]').getAttribute('content')).toBe('SH_store')
  })

  it('prevents stale OG tags by clearing previous ones', () => {
    // First call — sets og:title, og:url, og:type, og:site_name, og:image = 5 tags
    setPageHead({ title: 'First', og: { image: 'https://example.com/1.png' } })
    expect(document.querySelectorAll('meta[property^="og:"]').length).toBe(5)

    // Second call — no image, no description so og:image and og:description are skipped
    // Result: og:title, og:url, og:type, og:site_name = 4 tags
    setPageHead({ title: 'Second' })
    const ogTags = document.querySelectorAll('meta[property^="og:"]')
    expect(ogTags.length).toBe(4)
    expect(document.querySelector('meta[property="og:image"]')).toBeNull()
  })

  it('does not set OG image when not provided', () => {
    setPageHead({ title: 'Test' })
    expect(document.querySelector('meta[property="og:image"]')).toBeNull()
  })
})

describe('setProductHead', () => {
  it('sets the title to the product name', () => {
    setProductHead({ name: 'Wireless Headphones', price: 129, description: 'Great sound.' })
    expect(document.title).toBe('Wireless Headphones — SH_store')
  })

  it('includes price and description snippet in the description', () => {
    setProductHead({ name: 'Sneakers', price: 89, description: 'Comfortable everyday sneakers.' })
    const metaDesc = document.querySelector('meta[name="description"]')
    expect(metaDesc.getAttribute('content')).toContain('Sneakers')
    expect(metaDesc.getAttribute('content')).toContain('$89')
    expect(metaDesc.getAttribute('content')).toContain('Comfortable everyday sneakers.')
  })

  it('truncates long descriptions to 120 characters', () => {
    const longDesc = 'A'.repeat(300)
    setProductHead({ name: 'Long', price: 10, description: longDesc })
    const metaDesc = document.querySelector('meta[name="description"]')
    // The description snippet is the first 120 chars of the description
    expect(metaDesc.getAttribute('content')).toContain(longDesc.slice(0, 120))
    expect(metaDesc.getAttribute('content')).not.toContain(longDesc.slice(121))
  })

  it('sets OG type to product', () => {
    setProductHead({ name: 'Item', price: 25 })
    const ogType = document.querySelector('meta[property="og:type"]')
    expect(ogType.getAttribute('content')).toBe('product')
  })

  it('sets OG image from product.image', () => {
    setProductHead({ name: 'Item', price: 10, image: 'products/item.jpg' })
    const ogImage = document.querySelector('meta[property="og:image"]')
    // Uses window.location.origin
    expect(ogImage.getAttribute('content')).toBe(`${window.location.origin}/storage/products/item.jpg`)
  })

  it('handles missing product gracefully with defaults', () => {
    setProductHead(null)
    expect(document.title).toBe('Product — SH_store')
    const ogTitle = document.querySelector('meta[property="og:title"]')
    expect(ogTitle.getAttribute('content')).toBe('Product')
  })
})
