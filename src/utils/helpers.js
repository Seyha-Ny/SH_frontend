const storageBase = import.meta.env.VITE_STORAGE_URL || ''
const cdnBase = import.meta.env.VITE_CDN_BASE_URL || storageBase

export function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  if (path.startsWith('storage/')) return `${storageBase}/${path}`
  return `${storageBase}/${path}`
}

export function getCdnImageUrl(path) {
  if (!path) return ''
  if (path && path.startsWith('http')) return path
  if (path && path.startsWith('storage/')) return `${cdnBase}/${path}`
  return `${cdnBase}/${path}`
}

export function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}
