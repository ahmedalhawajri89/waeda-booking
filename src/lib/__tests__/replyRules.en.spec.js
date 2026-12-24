import { describe, expect, it } from 'vitest'
import { understandReply } from '../replyRules'

// Tuesday 5 March 2030, 10:00 local time — the same clock as the Arabic spec.
const NOW = new Date(2030, 2, 5, 10, 0)
const read = (text, ctx = {}) => understandReply(text, { now: NOW, ...ctx })
const H = 60

describe('understandReply — English replies', () => {
  it.each([
    ['Yes', 'confirm'],
    ['ok', 'confirm'],
    ['Confirm', 'confirm'],
    ["Yes, I'll be there", 'confirm'],
    ['I’ll be there!', 'confirm'],
    ['See you then', 'confirm'],
    ["I won't be late", 'confirm'],
    ['Cancel', 'cancel'],
    ['Please cancel it', 'cancel'],
    ["Sorry, I can't make it", 'cancel'],
    ['I cant make it', 'cancel'],
    ['nope', 'cancel'],
    ['no', 'cancel'],
    ["I'll be 15 minutes late", 'late'],
    ["Yes, but I'm running late", 'late'],
    ['Who is this?', 'unknown'],
    ['10 minutes', 'unknown'],
  ])('%s → %s', (text, intent) => {
    expect(read(text).intent).toBe(intent)
  })
})

describe('understandReply — moving an appointment, in English', () => {
  it.each([
    ['Can I move it to tomorrow?', { intent: 'reschedule', day: '2030-03-06' }],
    ['Reschedule please', { intent: 'reschedule' }],
    ['Can we change the time?', { intent: 'reschedule' }],
    ['Day after tomorrow', { intent: 'reschedule', day: '2030-03-07' }],
    ['Thursday afternoon', { intent: 'reschedule', day: '2030-03-07', window: [12 * H, 18 * H] }],
    [
      'tomorrow in the evening',
      { intent: 'reschedule', day: '2030-03-06', window: [17 * H, 21 * H] },
    ],
    ['Tomorrow at 5', { intent: 'reschedule', day: '2030-03-06', time: 17 * H }],
    ['tomorrow 10am', { intent: 'reschedule', day: '2030-03-06', time: 10 * H }],
    ['at 4:30pm', { intent: 'reschedule', time: 16 * H + 30 }],
    [
      'Move it to tomorrow after 6pm',
      { intent: 'reschedule', day: '2030-03-06', window: [18 * H, 24 * H] },
    ],
    ['tomorrow after 6 pm', { intent: 'reschedule', day: '2030-03-06', window: [18 * H, 24 * H] }],
    ['no, tomorrow please', { intent: 'reschedule', day: '2030-03-06' }],
  ])('%s', (text, expected) => {
    expect(read(text)).toEqual(expected)
  })

  it("reads today's own weekday as next week", () => {
    expect(read('Can we do Tuesday?').day).toBe('2030-03-12')
  })

  it('still takes a bare number as a choice while an offer is open', () => {
    expect(read('2', { offered: 3 })).toEqual({ intent: 'choose', option: 2 })
  })
})
