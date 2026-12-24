import { addDays, format, startOfDay } from 'date-fns'
import { toLatinDigits } from './digits'

/**
 * Reading a customer's reply with rules — the guard's understanding when no
 * language model is configured, and its fallback when one is.
 *
 * Mirrored word for word by RuleUnderstanding.php: the demo and the server
 * must read the same message the same way. Each list below is ordinary Gulf,
 * Levantine and Egyptian usage for the handful of things a reply to "confirm
 * your appointment" actually says.
 *
 * @typedef {object} Understanding
 * @property {'confirm' | 'cancel' | 'late' | 'reschedule' | 'choose' | 'unknown'} intent
 * @property {number} [option]  'choose': which offered time, 1-based.
 * @property {string} [day]     'reschedule': 'YYYY-MM-DD', when one was named.
 * @property {[number, number]} [window] 'reschedule': minutes from midnight.
 * @property {number} [time]    'reschedule': an exact time, minutes from midnight.
 */

// `\b` is ASCII-only in JavaScript — it never matches after an Arabic letter —
// so the end of a word is spelled out: end of text, whitespace or punctuation.
const END = String.raw`(?=$|[\s.!،؟?,])`
const CONFIRM = new RegExp(
  String.raw`^(1|نعم|اي|ايوه|إيوه|ايوا|أكيد|اكيد|تمام|مؤكد|أؤكد|اؤكد|جاي|جاية|راح اجي|بجي|ما راح اتأخر|ما راح أتأخر|مارح اتأخر|مش راح اتأخر|ok|okay|yes)${END}|^(👍|✅)`,
  'iu',
)
const CANCEL = new RegExp(
  String.raw`^(2|ألغ\S*|الغ\S*|إلغاء|الغاء|ما راح (اجي|أجي|احضر|أحضر)|مارح (اجي|أجي|احضر|أحضر)|ما بقدر|ما اقدر|ما أقدر|مش جاي|مب جاي|cancel)${END}`,
  'iu',
)
// A bare "no" cancels only on its own: "لا مشكلة" and "لا، جاي" are not a
// cancel. After a leading "لا،" the rest has to say cancel by itself.
const NO = /^(لا|no)$/iu
const NO_LEAD = /^(لا|no)[\s،,]+/iu
const LATE = /(بتأخر|بتاخر|متأخر|متاخر|راح اتأخر|تأخير|late)/iu
const CHANGE =
  /(أغير|اغير|أغيّر|غير الموعد|غيّر|تغيير|أأجل|اأجل|أجل|أجّل|تأجيل|خليها|خلّيها|خليه|خلّيه|انقل|نقل|أبدل|ابدل|بدّل|بدل|موعد ثاني|وقت ثاني|موعد تاني|وقت تاني|وقت آخر|موعد آخر|موعد اخر|وقت اخر)/u

/** Relative days, longest phrase first so "بعد بكرة" is not read as "بكرة". */
const RELATIVE = [
  [/بعد\s*(بكرة|بكره|بكرا|غد)/u, 2],
  [/(بكرة|بكره|بكرا|غدا|غداً|الغد|بكرى)/u, 1],
  [/(اليوم|هاليوم)/u, 0],
]
const WEEKDAYS = [
  [/(الأحد|الاحد|احد)/u, 0],
  [/(الإثنين|الاثنين|اثنين|الإتنين|الاتنين)/u, 1],
  [/(الثلاثاء|الثلاثا|ثلاثاء|التلات|الثلاث)/u, 2],
  [/(الأربعاء|الاربعاء|اربعاء|الأربعا|الاربع)/u, 3],
  [/(الخميس|خميس)/u, 4],
  [/(الجمعة|الجمعه|جمعة)/u, 5],
  [/(السبت|سبت)/u, 6],
]
const H = 60
const PARTS = [
  [/(الصبح|الصباح|صباحا|صباحاً|بدري)/u, [9 * H, 12 * H]],
  [/(الظهر|الضهر|ظهرا|ظهراً)/u, [12 * H, 15 * H]],
  [/(العصر|عصرا|عصراً)/u, [15 * H, 18 * H]],
  [/(المغرب|المسا|المساء|مساء|مساءً|بالليل|الليل)/u, [17 * H, 21 * H]],
]
const AM = /^(ص|صباح|صباحا|الصبح)$/u
const PM = /^(م|مساء|مساءً|العصر|المسا|المغرب|الظهر|بالليل)$/u
const HOUR = new RegExp(
  String.raw`(الساعة|الساعه|ساعة)?\s*(\d{1,2})(?:[:.](\d{2}))?\s*(ص|صباحا|صباح|الصبح|م|مساءً|مساء|العصر|المسا|المغرب|الظهر|بالليل)?${END}`,
  'u',
)

/* English. A customer may answer in either language whatever the page is in,
 * so these are read alongside the Arabic lists, never instead of them. None
 * of them can match Arabic text, so the Arabic readings above are unchanged. */
const AP = "['’]?"
const CONFIRM_EN = new RegExp(
  String.raw`^(yes|yeah|yep|yup|sure|ok|okay|k|kk|fine|great|perfect|confirm|confirmed|of course|definitely|sounds good|no problem|no worries|see you|will do|alright|all right|got it)(?=$|[\s.!,?])` +
    String.raw`|\b(i${AP}ll be there|i will be there|i${AP}m coming|im coming|i confirm|on my way|count me in|won${AP}t be late|see you (then|there|soon|tomorrow))\b`,
  'i',
)
const CANCEL_EN = new RegExp(
  String.raw`(?<!(don${AP}t|do not|not)\s)\bcancel\w*` +
    String.raw`|\b(can${AP}t|cannot|can not|won${AP}t|will not|unable to)\s+(make it|come|attend|be able to)` +
    String.raw`|\bnot (coming|going to make it)\b`,
  'i',
)
const NO_EN = /^(nope|nah|no thanks|no thank you)$/i
const LATE_EN = new RegExp(
  String.raw`\b(running late|running behind|minutes? late|mins? late|bit late|little late|i${AP}m late|delayed)\b` +
    String.raw`|(?<!(won${AP}t|will not|not|never)\s)\bbe late\b`,
  'i',
)
const CHANGE_EN = new RegExp(
  String.raw`\b(re-?schedul\w*|move|moving|change|changing|postpone|push it|push back|another (time|day|slot)|different (time|day|slot)|other time|new time|rebook|switch|how about|what about|(can|could) we (do|make it))\b`,
  'i',
)
/** Longest phrase first, as above: "day after tomorrow" is not "tomorrow". */
const RELATIVE_EN = [
  [/\bday after tomorrow\b/i, 2],
  [/\b(tomorrow|tmrw|tmr|tomorow)\b/i, 1],
  [/\b(today|tonight)\b/i, 0],
]
const WEEKDAYS_EN = [
  [/\b(sunday|sun)\b/i, 0],
  [/\b(monday|mon)\b/i, 1],
  [/\b(tuesday|tues|tue)\b/i, 2],
  [/\b(wednesday|wed)\b/i, 3],
  [/\b(thursday|thurs|thur|thu)\b/i, 4],
  [/\b(friday|fri)\b/i, 5],
  [/\b(saturday|sat)\b/i, 6],
]
const PARTS_EN = [
  [/\b(morning|early)\b/i, [9 * H, 12 * H]],
  [/\b(noon|midday|lunchtime|lunch time)\b/i, [12 * H, 15 * H]],
  [/\bafternoon\b/i, [12 * H, 18 * H]],
  [/\b(evening|tonight|night|maghrib)\b/i, [17 * H, 21 * H]],
]
// "at 5", "5pm", "after 6 pm": the word or the suffix is what says it is a time.
const HOUR_EN = new RegExp(
  String.raw`\b(at|after|before|around)?\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|a\.m\.?|pm|p\.m\.?|o${AP}clock)?(?=$|[\s.!,?])`,
  'i',
)

/**
 * @param {string} text
 * @param {{ now?: Date, offered?: number }} [ctx] `offered`: how many times an
 *   open offer listed — while one is open, a bare number picks from it.
 * @returns {Understanding}
 */
export function understandReply(text, ctx = {}) {
  const now = ctx.now ?? new Date()
  const t = toLatinDigits(text.trim()).replace(/[.!،؟?]+$/u, '')

  if (ctx.offered) {
    const n = /^(\d)$/.exec(t)
    if (n && Number(n[1]) >= 1 && Number(n[1]) <= ctx.offered) {
      return { intent: 'choose', option: Number(n[1]) }
    }
  }

  // The menu every message offers: 1 confirm, 2 cancel, 3 another time.
  if (t === '3') return { intent: 'reschedule' }

  const when = readWhen(t, now)
  if (CHANGE.test(t) || CHANGE_EN.test(t)) return { intent: 'reschedule', ...when }
  if (NO.test(t) || CANCEL.test(t.replace(NO_LEAD, ''))) return { intent: 'cancel' }
  if (NO_EN.test(t) || CANCEL_EN.test(t)) return { intent: 'cancel' }
  // "Yes, but I'll be 10 minutes late" is a late, not a plain yes.
  if (LATE_EN.test(t)) return { intent: 'late' }
  if (CONFIRM.test(t) || CONFIRM_EN.test(t)) return { intent: 'confirm' }
  if (LATE.test(t)) return { intent: 'late' }
  // A day or a time of day on its own — "الخميس العصر" — is a request to move.
  if (when.day || when.window || when.time !== undefined) return { intent: 'reschedule', ...when }
  return { intent: 'unknown' }
}

/** Kept for callers that only need the intent. */
export const interpretReply = (text, ctx) => understandReply(text, ctx).intent

/** Day, part of day and hour named in the text, if any. */
function readWhen(t, now) {
  /** @type {Omit<Understanding, 'intent'>} */
  const out = {}

  let offset = null
  for (const [re, days] of [...RELATIVE, ...RELATIVE_EN]) {
    if (re.test(t)) {
      offset = days
      break
    }
  }
  if (offset === null) {
    for (const [re, weekday] of [...WEEKDAYS, ...WEEKDAYS_EN]) {
      if (re.test(t)) {
        // The next one to come — today's own weekday means next week.
        offset = (weekday - now.getDay() + 7) % 7 || 7
        break
      }
    }
  }
  if (offset !== null) out.day = format(addDays(startOfDay(now), offset), 'yyyy-MM-dd')

  for (const [re, window] of [...PARTS, ...PARTS_EN]) {
    if (re.test(t)) {
      out.window = window
      break
    }
  }

  // A number counts as a time only with something that says it is one —
  // "الساعة", a part of day, or a day — never a bare "2", which means cancel.
  const m = HOUR.exec(t)
  if (m && (m[1] || m[4] || out.day || out.window)) {
    let hour = Number(m[2])
    const minute = Number(m[3] ?? 0)
    const suffix = m[4] ?? ''
    if (hour <= 23 && minute < 60) {
      if (AM.test(suffix)) {
        if (hour === 12) hour = 0
      } else if (PM.test(suffix) || (out.window && out.window[0] >= 12 * H)) {
        if (hour < 12) hour += 12
      } else if (hour >= 1 && hour <= 7) {
        // Bare 1–7 is afternoon: nobody books a haircut at 3 in the morning.
        hour += 12
      }
      out.time = hour * H + minute
    }
  }

  // English: only with a word or suffix that marks a time, or a day or part
  // of day beside it, as above. "after 6pm" asks for the evening from six on,
  // "before 5" for anything up to five, rather than for one exact time.
  const e = HOUR_EN.exec(t)
  const cue = e && (e[1] || e[4])
  if (e && (cue || (out.time === undefined && (out.day || out.window)))) {
    let hour = Number(e[2])
    const minute = Number(e[3] ?? 0)
    const suffix = (e[4] ?? '').toLowerCase()
    if (hour <= 23 && minute < 60) {
      if (suffix.startsWith('a')) {
        if (hour === 12) hour = 0
      } else if (suffix.startsWith('p') || (out.window && out.window[0] >= 12 * H)) {
        if (hour < 12) hour += 12
      } else if (hour >= 1 && hour <= 7) {
        hour += 12
      }
      const at = hour * H + minute
      const edge = (e[1] ?? '').toLowerCase()
      if (edge === 'after') {
        delete out.time
        out.window = [at, 24 * H]
      } else if (edge === 'before') {
        delete out.time
        out.window = [0, at]
      } else {
        out.time = at
      }
    }
  }
  return out
}
