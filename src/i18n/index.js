/* Two languages, chosen once per page load.
 *
 * The language comes from ?lang= on the address, then the visitor's last
 * choice, then Arabic. Switching reloads the page: every store, the demo data
 * and the formatters start again in the new language, so nothing is left half
 * translated.
 *
 * Text lives in ./ar/<area>.js and ./en/<area>.js, one file per area of the
 * app, each exporting a plain object. A key is "<area>.<path>", for example
 * t('nav.login'). A value may be a string with {name} slots, or a function
 * for text that changes with a number (plurals, Arabic dual). */

const STORE_KEY = 'bookingpro:lang:v1'
export const LOCALES = ['ar', 'en']

const fromFiles = (mods) =>
  Object.fromEntries(
    Object.entries(mods).map(([path, m]) => [path.split('/').pop().replace(/\.js$/, ''), m.default]),
  )

const DICT = {
  ar: fromFiles(import.meta.glob('./ar/*.js', { eager: true })),
  en: fromFiles(import.meta.glob('./en/*.js', { eager: true })),
}

function detect() {
  try {
    const q = new URLSearchParams(globalThis.location?.search ?? '').get('lang')
    if (LOCALES.includes(q)) {
      globalThis.localStorage?.setItem(STORE_KEY, q)
      return q
    }
    const saved = globalThis.localStorage?.getItem(STORE_KEY)
    if (LOCALES.includes(saved)) return saved
  } catch {
    /* private mode or no DOM (tests) */
  }
  return 'ar'
}

/** The language of this page load: 'ar' or 'en'. */
export const locale = detect()
export const isAr = locale === 'ar'
export const isEn = locale === 'en'
export const dir = isAr ? 'rtl' : 'ltr'

function lookup(lang, key) {
  let v = DICT[lang]
  for (const part of key.split('.')) {
    if (v == null) return undefined
    v = v[part]
  }
  return v
}

/**
 * Translate a key. Missing English falls back to Arabic, then to the key, so
 * a gap shows up on screen instead of breaking it.
 * @param {string} key
 * @param {Record<string, unknown> | number} [params] a number is passed to function values
 */
export function t(key, params) {
  let v = lookup(locale, key)
  if (v === undefined) v = lookup('ar', key)
  if (v === undefined) return key
  if (typeof v === 'function') return v(params ?? {})
  if (typeof v === 'string' && params && typeof params === 'object')
    return v.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m))
  return v
}

/** The whole object at a key, for lists (FAQ items, steps, sectors). */
export function tm(key) {
  return lookup(locale, key) ?? lookup('ar', key)
}

/** Pick between two inline values: L('عربي', 'English'). For data, not UI copy. */
export function L(ar, en) {
  return isEn ? en : ar
}

/** Set <html lang dir> to this load's language. */
export function applyDocument() {
  const html = globalThis.document?.documentElement
  if (!html) return
  html.lang = locale
  html.dir = dir
}

/** Switch language: remember it and start the page again. */
export function setLocale(next) {
  if (!LOCALES.includes(next) || next === locale) return
  try {
    localStorage.setItem(STORE_KEY, next)
  } catch {
    /* the query below still carries it */
  }
  const url = new URL(location.href)
  url.searchParams.set('lang', next)
  location.replace(url.toString())
}

/** A storage key for demo data: each language keeps its own demo workspace. */
export function dataKey(key) {
  return isAr ? key : key.replace(/^bookingpro:/, 'bookingpro:en:')
}
