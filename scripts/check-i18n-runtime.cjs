// Reproduce vue-i18n runtime compilation errors exactly as the app would
const { createI18n } = require('vue-i18n')
const en = require('../src/locales/en.json')
const km = require('../src/locales/km.json')

function collectKeys(obj, path, out) {
  for (const k of Object.keys(obj)) {
    const p = path ? path + '.' + k : k
    if (typeof obj[k] === 'object' && obj[k] !== null) collectKeys(obj[k], p, out)
    else out.push(p)
  }
}

const enKeys = []
collectKeys(en, '', enKeys)

for (const locale of ['en', 'km']) {
  const i18n = createI18n({
    legacy: false,
    locale,
    fallbackLocale: 'en',
    messages: { en, km },
  })
  const t = i18n.global.t
  for (const key of enKeys) {
    try {
      t(key)
      t(key, 1) // plural-ish call
      t(key, { count: 1 }) // named arg call
    } catch (e) {
      console.log('FAIL [' + locale + '] ' + key + ' :: ' + e.message)
    }
  }
}
console.log('runtime check done')
