import { dayLabel, money, relativeDay, time } from './format'
import { isAtStake, tierOf } from './risk'
import { candidatesFor, freedSlots } from './waitlist'
import { t, tm } from '@/i18n'

/**
 * What the appointment guard does, as pure functions over data.
 *
 * `planActions` looks at upcoming bookings, the messages already sent and the
 * policy, and returns what is due now — nothing more. Whoever plays backend
 * (LocalRepository on the demo, GuardEngine.php against the API, which
 * mirrors this file) carries the actions out. Because every action is keyed on
 * a message that would record it, running the planner twice sends nothing
 * twice: it is safe to call on every page load and every scheduler tick.
 */

/** @typedef {'reminder' | 'confirm_request' | 'deposit_request' | 'release_notice' | 'reschedule_offer' | 'backfill_offer' | 'ack_confirm' | 'ack_cancel' | 'ack_handoff' | 'ack_rescheduled' | 'no_slots' | 'backfill_won' | 'backfill_taken' | 'backfill_declined'} Template */

/**
 * @typedef {object} Message
 * @property {string} id
 * @property {string} bookingId
 * @property {'out' | 'in'} direction
 * @property {Template | 'reply'} template
 * @property {string} body
 * @property {string} at ISO
 * @property {'confirm' | 'cancel' | 'late' | 'reschedule' | 'choose' | 'unknown'} [intent] On inbound messages.
 * @property {{ options: string[], used?: boolean }} [payload] On a reschedule offer: the times offered.
 */

/**
 * @typedef {{ kind: 'send', bookingId: string, template: Template }
 *         | { kind: 'release', bookingId: string }
 *         | { kind: 'backfill', bookingId: string, customerId: string, entryId: string | null, reason: string }} GuardAction
 *   `backfill`: offer the freed booking's time to another customer.
 */

const HOUR = 3_600_000

/** Has this booking already been sent this message? */
const sent = (messages, bookingId, template) =>
  messages.some(
    (m) => m.bookingId === bookingId && m.direction === 'out' && m.template === template,
  )

/** Did the customer confirm, by reply or because staff marked it? */
export function customerConfirmed(booking, messages) {
  return (
    (booking.history ?? []).some((e) => e.type === 'customer_confirmed') ||
    messages.some(
      (m) => m.bookingId === booking.id && m.direction === 'in' && m.intent === 'confirm',
    )
  )
}

/**
 * @param {{
 *   bookings: import('@/types').Booking[],
 *   messages: Message[],
 *   policy: import('./guard').GuardPolicy,
 *   model: import('./risk').RiskModel,
 *   waitlist?: import('./waitlist').WaitlistEntry[],
 *   now?: number,
 * }} input
 * @returns {GuardAction[]}
 */
export function planActions({
  bookings,
  messages,
  policy,
  model,
  waitlist = [],
  now = Date.now(),
}) {
  /** @type {GuardAction[]} */
  const actions = []

  for (const b of bookings) {
    if (!isAtStake(b, now)) continue
    const untilStart = new Date(b.startAt).getTime() - now
    const tier = tierOf(model.score(b).probability, policy)
    const confirmed = customerConfirmed(b, messages)
    const askedToConfirm = sent(messages, b.id, 'confirm_request')

    // Released first: a booking past its release point gets nothing else.
    if (
      policy.autoRelease &&
      askedToConfirm &&
      !confirmed &&
      untilStart <= policy.releaseHoursBefore * HOUR
    ) {
      actions.push({ kind: 'release', bookingId: b.id })
      continue
    }

    if (
      tier !== 'low' &&
      !confirmed &&
      !askedToConfirm &&
      untilStart <= policy.confirmHoursBefore * HOUR
    ) {
      actions.push({ kind: 'send', bookingId: b.id, template: 'confirm_request' })
      continue
    }

    // A confirmation request is itself a reminder, so the plain one is only
    // for bookings that will not get it.
    if (
      !askedToConfirm &&
      !sent(messages, b.id, 'reminder') &&
      untilStart <= policy.remindHoursBefore * HOUR
    ) {
      actions.push({ kind: 'send', bookingId: b.id, template: 'reminder' })
    }

    if (
      tier === 'high' &&
      policy.depositForHigh &&
      !confirmed &&
      b.paymentStatus === 'unpaid' &&
      !sent(messages, b.id, 'deposit_request') &&
      untilStart <= policy.remindHoursBefore * HOUR
    ) {
      actions.push({ kind: 'send', bookingId: b.id, template: 'deposit_request' })
    }
  }

  // A slot freed by a cancellation or a release is offered to whoever wants
  // it — so a no-show caught early becomes a booking instead of an empty hour.
  for (const slot of freedSlots(bookings, messages, now)) {
    for (const c of candidatesFor(slot, { waitlist, bookings, now })) {
      actions.push({ kind: 'backfill', bookingId: slot.id, ...c })
    }
  }
  return actions
}

/* ---------------------------------------------------------------- replies */

// Reading replies lives in replyRules.js; re-exported here for the callers
// that already import it from the engine.
export { interpretReply, understandReply } from './replyRules'

/* -------------------------------------------------------------- templates */

/**
 * @param {Template} template
 * @param {{ name: string, service: string, startAt: string, depositMinor?: number,
 *           options?: string[], fallback?: boolean }} ctx
 */
/** Every message about a booking ends the same way, so a reply is one key. */
const REPLY_MENU = t('guard.msg.menu')

export function render(template, ctx) {
  const first = ctx.name.split(' ')[0]
  const when = t('guard.msg.when', { day: relativeDay(ctx.startAt), time: time(ctx.startAt) })
  const slots = { first, service: ctx.service, when, menu: REPLY_MENU }
  switch (template) {
    case 'reminder':
    case 'confirm_request':
    case 'ack_confirm':
    case 'ack_rescheduled':
    case 'backfill_offer':
    case 'backfill_won':
      return t(`guard.msg.${template}`, slots)
    case 'deposit_request':
      return t('guard.msg.deposit_request', {
        day: dayLabel(ctx.startAt),
        amount: money(ctx.depositMinor ?? 0),
      })
    case 'release_notice':
      return t('guard.msg.release_notice', { time: time(ctx.startAt) })
    case 'ack_cancel':
    case 'ack_handoff':
    case 'backfill_taken':
    case 'backfill_declined':
    case 'no_slots':
      return t(`guard.msg.${template}`)
    case 'reschedule_offer':
      return [
        ctx.fallback ? t('guard.msg.offerFallback') : t('guard.msg.offerHead'),
        ...(ctx.options ?? []).map((at, i) =>
          t('guard.msg.offerOption', { n: i + 1, day: relativeDay(at), time: time(at) }),
        ),
        t('guard.msg.offerTail'),
      ].join('\n')
  }
}

/** A deposit is a third of the price, rounded to whole riyals. */
export const depositFor = (priceMinor) => Math.round(priceMinor / 3 / 100) * 100

export const TEMPLATE_LABEL = { ...tm('guard.template') }
