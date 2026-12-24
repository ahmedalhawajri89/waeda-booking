import { format, formatDistanceToNowStrict, isSameDay, isToday, isTomorrow } from 'date-fns'
import { ar, enUS } from 'date-fns/locale'
import { inZone } from './zone'
import { isEn } from '@/i18n'

/** date-fns locale for this page load. */
export const DATE_LOCALE = isEn ? enUS : ar
const locale = DATE_LOCALE

/* Single source of truth for every user-visible number, date and time.
 * Nothing in the app hand-builds a display string. */

// Latin digits, matching date-fns' Arabic locale: one screen used to show
// "١٬٩٦٠ ر.س" beside "2%" and "9:00 ص".
export const NUMBER_LOCALE = isEn ? 'en-US' : 'ar-SA-u-nu-latn'

const currency = new Intl.NumberFormat(NUMBER_LOCALE, {
  style: 'currency',
  currency: 'SAR',
  maximumFractionDigits: 0,
})

/** 15000 → "150 ر.س" (minor units in, formatted currency out). */
export function money(minor) {
  return currency.format(minor / 100)
}

/** On the business's clock, so a time reads the same wherever it is read. @param {string | Date} iso */
export function toDate(iso) {
  return inZone(iso)
}

/** "10:00 ص" */
export function time(iso) {
  return format(toDate(iso), 'h:mm a', { locale })
}

/** "10:00 ص – 10:30 ص" */
export function timeRange(startIso, endIso) {
  return `${time(startIso)} – ${time(endIso)}`
}

/** "الأحد 9 أغسطس" */
export function dayLabel(iso) {
  return format(toDate(iso), isEn ? 'EEEE, MMMM d' : 'EEEE d MMMM', { locale })
}

/** "الأحد 9 أغسطس 2026" */
export function fullDate(iso) {
  return format(toDate(iso), isEn ? 'EEEE, MMMM d, yyyy' : 'EEEE d MMMM yyyy', { locale })
}

/** "اليوم" / "غداً" / "الأحد 9 أغسطس" — for lists mixing several days. */
export function relativeDay(iso) {
  const d = toDate(iso)
  if (isToday(d)) return isEn ? 'Today' : 'اليوم'
  if (isTomorrow(d)) return isEn ? 'Tomorrow' : 'غداً'
  return dayLabel(d)
}

/** "4 إلى 10 أكتوبر", or "28 سبتمبر إلى 4 أكتوبر" across a month. */
export function weekRange(startIso, endIso) {
  const start = toDate(startIso)
  const end = toDate(endIso)
  const sameMonth = start.getMonth() === end.getMonth()
  if (isEn) return sameMonth ? `${format(start, 'MMMM d', { locale })}–${format(end, 'd', { locale })}` : `${format(start, 'MMMM d', { locale })} – ${format(end, 'MMMM d', { locale })}`
  const from = format(start, sameMonth ? 'd' : 'd MMMM', { locale })
  return `${from} إلى ${format(end, 'd MMMM', { locale })}`
}

/** "اليوم، 10:00 ص" */
export function relativeDayTime(iso) {
  return `${relativeDay(iso)}${isEn ? ',' : '،'} ${time(iso)}`
}

/** "قبل 3 ساعات" / "خلال 20 دقيقة" */
export function fromNow(iso) {
  const d = toDate(iso)
  const distance = formatDistanceToNowStrict(d, { locale })
  if (isEn) return d.getTime() < Date.now() ? `${distance} ago` : `in ${distance}`
  return d.getTime() < Date.now() ? `قبل ${distance}` : `خلال ${distance}`
}

/** "30 دقيقة" / "ساعة" / "ساعة و30 دقيقة" */
export function duration(min) {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (isEn) {
    const parts = [h && `${h} h`, m && `${m} min`].filter(Boolean)
    return parts.join(' ') || '—'
  }
  const hPart = h === 0 ? '' : h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : `${h} ساعات`
  const mPart = m === 0 ? '' : `${m} دقيقة`
  if (hPart && mPart) return `${hPart} و${mPart}`
  return hPart || mPart || '—'
}

export { isSameDay }
