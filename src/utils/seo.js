function setTag(name, value) {
  if (!value) return
  let meta = document.querySelector(`meta[name="${name}"]`)
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', name)
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', value)
}

function clearOG() {
  document.querySelectorAll('meta[property^="og:"]').forEach((el) => el.remove())
}

function setOG(property, value) {
  if (!value) return
  const key = `og:${property}`
  let meta = document.querySelector(`meta[property="${key}"]`)
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('property', key)
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', value)
}

export function setPageHead({ title, description, og = {} }) {
  const base = 'SH_store'
  const fullTitle = title ? `${title} — ${base}` : base
  document.title = fullTitle

  if (description) {
    setTag('description', description)
  }

  // Clear previous OG tags to prevent stale data between navigations
  clearOG()

  const ogTitle = og.title || title || base
  const ogDescription = og.description || description || ''
  const ogImage = og.image || ''
  const ogUrl = og.url || window.location.href

  setOG('title', ogTitle)
  setOG('description', ogDescription)
  if (ogImage) setOG('image', ogImage)
  setOG('url', ogUrl)
  setOG('type', og.type || 'website')
  setOG('site_name', og.site_name || base)
}

export function setProductHead(product) {
  const name = product?.name || 'Product'
  const price = product?.price ? `$${product.price}` : ''
  const desc = product?.description || ''
  const siteUrl = window.location.origin
  const imageUrl = product?.image
    ? `${siteUrl}/storage/${product.image}`
    : ''

  setPageHead({
    title: name,
    description: `${name}${price ? ` — ${price}` : ''}${desc ? `. ${desc.slice(0, 120)}` : ''}`,
    og: {
      title: name,
      description: `${name}${price ? ` — ${price}` : ''}${desc ? `. ${desc.slice(0, 120)}` : ''}`,
      image: imageUrl,
      type: 'product',
      url: window.location.href,
    },
  })
}
