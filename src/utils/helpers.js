const storageBase = import.meta.env.VITE_STORAGE_URL || ''
const cdnBase = import.meta.env.VITE_CDN_BASE_URL || storageBase

function stripStoragePrefix(path) {
  return path.startsWith('storage/') ? path.slice(8) : path
}

export function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${storageBase}/${stripStoragePrefix(path)}`
}

export function getCdnImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${cdnBase}/${stripStoragePrefix(path)}`
}

export function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}
