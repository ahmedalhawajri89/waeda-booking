// The customer's side: the booking page, the manage page, and their parts.
const s = (n, one, many) => (n === 1 ? one : many)

export default {
  today: 'Today',
  tomorrow: 'Tomorrow',
  /** date-fns pattern for a day in a sentence. */
  dayPattern: 'EEEE, MMMM d',
  listSep: ', ',
  back: 'Back',
  retry: 'Try again',
  tryAgain: 'Try again',
  copy: 'Copy',

  store: {
    openUntil: 'Open now until {time}',
    closedToday: 'Closed today',
    opensAt: 'Opens at {time}',
    closedForDay: 'Closed for the day',
    bookedVia: 'Booking by',
    brand: 'Waeda',
  },

  notFound: {
    title: 'Page not found',
    body: 'The link you opened is wrong, or the page has moved. Check the address or go back to the start.',
    bookingPage: 'Booking page',
    home: 'Home',
  },

  code: {
    demo: "Demo: WhatsApp isn't connected yet, so here's your code",
    digit: 'Digit {n} of the code',
    wrong: 'Wrong code. Try again.',
    resendIn: ({ n }) => `Resend in ${n} ${s(n, 'second', 'seconds')}`,
    resend: 'Resend code',
    sentTo: 'Enter the code sent to',
    tooMany: "You've asked for a lot of codes. Wait a little, then try again.",
    sendFailed: "Couldn't send the code. Try again.",
  },

  slots: {
    noneTitle: 'No open times',
    noneBody: 'This day is outside opening hours or fully booked. Try another day.',
    pickTime: 'Pick a time',
    taken: '{label}, booked',
    past: '{label}, passed',
    unavailable: '{label}, not available',
    of: '{label} times',
    loading: 'Loading times',
    busyFailed:
      "We couldn't check which times are taken, so we're not showing any. That way you won't pick one that's booked.",
  },

  periods: {
    am: 'Morning',
    noon: 'Afternoon',
    pm: 'Evening',
    late: 'After midnight',
  },

  ticket: {
    copied: 'Booking number copied',
    copyFailed: "Couldn't copy. Copy the number by hand.",
    day: 'Day',
    time: 'Time',
    reference: 'Booking number',
  },

  days: {
    prevWeek: 'Previous week',
    nextWeek: 'Next week',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    pickDay: 'Pick a day',
    closed: ', closed',
    full: ', fully booked',
    free: ({ n }) => `, ${n} ${s(n, 'time', 'times')} open`,
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },

  timeline: {
    closed: 'Closed this day.',
    now: 'Current time',
  },

  fields: {
    name: 'Name',
    fullName: 'Full name',
    phone: 'Mobile number',
    nameRequired: 'Enter your name',
    phoneRequired: 'Enter your mobile number',
    phoneShort: 'This number is too short',
  },

  waitlist: {
    open: 'None of these times work? Join the waitlist',
    done: "You're on the list. If a time opens up on {day}, we'll message you. The first to reply gets it.",
    titleFull: 'This day is full. Tell me if a time opens up',
    title: 'Tell me if a time opens up',
    preferred: 'Preferred time',
    submit: 'Notify me',
    parts: {
      any: 'Any time',
      morning: 'Morning',
      noon: 'Midday',
      afternoon: 'Afternoon',
      evening: 'Evening',
    },
  },

  /** The booking page. */
  page: {
    who: 'With whom?',
    anyone: 'Anyone free',
    with: 'With',
    place: {
      court: { word: 'Court', which: 'Which court?', first: 'First free court' },
      place: { word: 'Place', which: 'Which place?', first: 'First free place' },
    },
    genders: { any: 'Anyone', female: 'Women', male: 'Men' },
    genderLabel: 'Specialist',
    servicesFallback: 'Services',
    all: 'All',
    emptyClosed: 'Closed this day. Pick another day.',
    emptyOver: "This day's times are over. Pick another day.",
    emptyFull:
      'Every time this day is booked. Pick another day, or ask us to tell you if a time opens up.',
    seats: {
      blocked: 'Not available',
      full: 'Full',
      left: ({ n }) => (n === 1 ? '1 seat left' : n <= 3 ? `${n} seats left` : `${n} seats open`),
    },
    next: {
      service: 'Choose a service',
      when: 'Choose a time',
      details: 'Add your details',
      confirm: 'Confirm booking',
    },
    restored: 'We kept your booking where you left off',
    verifyFailed: "Couldn't check the code. Try again.",
    bookFailed: "Couldn't finish the booking. Check your connection and try again.",
    icsDescription: 'Booking number {reference}\n{url}',
    shareMessage:
      'I booked an appointment at {business}\n{service}\n{date} at {time}\nBooking number: {reference}\n{url}',

    doneTitle: "You're booked",
    doneBody: "We'll message you on WhatsApp the day before to confirm you're coming.",
    addToCalendar: 'Add to calendar',
    shareWhatsapp: 'Share on WhatsApp',
    manage: 'Manage booking',
    manageNote: 'You can change or cancel from the manage link. No need to call.',

    verifyTitle: 'Enter your code',
    verifySent: 'We sent a 4-digit code on WhatsApp to',
    editPhone: 'Change number',
    confirming: 'Confirming your booking…',
    verifyOnce: 'We only check your number once on this device.',

    hi: 'Hi',
    savedHere: ', your details are saved on this device.',
    notMe: 'Not me',

    service: 'Service',
    categories: 'Service categories',
    when: 'Time',
    nearest: 'Soonest:',
    pickServiceFirst: 'Pick a service first to see open times.',
    sessionsTitle: 'Upcoming sessions · {n} seats in each',
    noSessions: 'No sessions scheduled in the coming weeks.',
    sessionsOn: 'Sessions on {day}',
    length: 'Length',
    timesOn: 'Open times: {day}',
    slotTaken: 'Someone just booked the time you chose. Pick another open time.',

    details: 'Your details',
    phoneHint: 'Your reminder and confirmation go to this number.',
    notes: 'Notes for the business',
    optional: 'Optional',
    noAccount: 'No account or password needed. We check your number once with a WhatsApp code.',

    summary: 'Your booking',
    total: 'Total',
    payThere: 'You pay at the business when you arrive.',
    payThereShort: 'Pay when you arrive',
    noServiceYet: 'No service chosen yet',
  },

  /** The customer's own booking: /booking/{reference}. */
  manage: {
    noMatch: "That number doesn't match this booking",
    cancelledTitle: 'This booking was cancelled',
    cancelledLine: 'The time is open to others again.',
    pastTitle: 'This appointment is over',
    pastLine: 'We hope you enjoyed your visit.',
    confirmedTitle: 'Your appointment is confirmed',
    pendingTitle: 'Waiting for confirmation',
    pendingLine: "{when} · We'll message you before the appointment to confirm you're coming.",
    unseen: 'Sent to {business}. A check mark shows here as soon as they see it.',
    seen: '{business} has your booking',
    shareMessage:
      'My appointment at {business}\n{service}\n{date} at {time}\nBooking number: {reference}\n{url}',
    moved: 'Moved to {when}',
    takenJustNow: 'Someone just booked that time. Pick another.',
    moveFailed: "Couldn't change the time. Try again.",
    cancelled: 'Your booking is cancelled',
    cancelFailed: "Couldn't cancel the booking. Try again.",

    notFoundTitle: "We couldn't find this booking",
    notFoundBefore: "There's no booking with the number",
    notFoundAfter: '. Check the number in your confirmation message.',
    book: 'Book a time',

    yourBooking: 'Your booking',
    enterPhone: 'Enter the mobile number you booked with to see and manage it.',
    phoneMissing: 'Enter your mobile number first',
    phoneNoMatch: "That number doesn't match this booking",
    show: 'Show booking',

    addToCalendar: 'Add to calendar',
    directions: 'Directions',
    share: 'Share',
    change: 'Change time',
    pickNew: 'Pick a new time',
    close: 'Close',
    sameService: 'Same service',
    withName: ' with {name}',
    noTimes: 'No open times this day. Pick another day.',
    saving: 'Saving…',
    confirmNew: 'Confirm new time',
    cancel: 'Cancel booking',
    tooLate:
      'Your appointment is less than two hours away. To change or cancel now, contact {business}.',
    bookNew: 'Book a new time',

    cancelTitle: 'Cancel your appointment?',
    cancelBody: "If it's only the time that doesn't suit you, you can move it to another day.",
    moveInstead: 'Change the time',
    cancelling: 'Cancelling…',
    confirmCancel: 'Yes, cancel it',
    keep: 'Keep it',
  },
}
