// Waeda's plans: names, the console's plan page, and the alerts about them.
const days = (n) => (n === 1 ? '1 day' : `${n} days`)

export default {
  free: { name: 'Free', tagline: 'For trying self-service booking in a small business' },
  basic: { name: 'Basic', tagline: 'For a small team with bookings every day' },
  pro: { name: 'Pro', tagline: 'For a busy business where every missed appointment costs money' },

  features: {
    refill: 'Refill canceled appointments',
    deposits: 'Ask likely no-shows for a deposit',
  },

  alert: {
    outOfMessages:
      "This month's WhatsApp messages have run out. The assistant has stopped sending reminders, and bookings carry on.",
    addMessages: 'Add messages',
    trialEnding: ({ n }) => `Your trial ends in ${days(n)}, then you move to the free plan.`,
    choosePlan: 'Choose your plan',
    lowMessages: ({ n }) =>
      n === 1 ? '1 message left this month.' : `${n} messages left this month.`,
  },

  panel: {
    rowStaff: 'on the team',
    rowMessages: 'WhatsApp messages a month',
    always: [
      'Booking page and unlimited bookings',
      'Attendance assistant: reminders and confirmations',
      'Chat inbox',
    ],
    trialTitle: '{plan} trial',
    trialLine: ({ n }) => `${days(n)} left, then you move to the free plan unless you choose one.`,
    freeTitle: 'Free plan',
    freeLine: 'Good for getting started. Upgrade when you need a bigger team or more messages.',
    paidTitle: '{plan} plan',
    perYear: 'a year',
    perMonth: 'a month',
    meterMessages: 'WhatsApp messages this month',
    meterStaff: 'Active team',
    askPack: '{n} extra messages this month for {price}.',
    askPlan: '{plan} plan for {price} {cycle}.',
    perYearFree: 'a year (2 months free)',
    packAdded: '{n} messages added for this month',
    planActive: 'The {plan} plan is now active',
    requested: "We got your request. We'll activate it and get in touch soon.",
    requestFailed: "Couldn't send the request. Please try again.",
    yourSubscription: 'Your subscription',
    addPack: 'Add {n} messages',
    pendingPlan: "Your request for the {plan} plan is being activated. We'll be in touch soon.",
    pendingPack: "Your request for a message pack is being activated. We'll be in touch soon.",
    usedOf: '{used} of {of}',
    note: 'Bookings never stop. If messages run out, the assistant stops sending reminders until next month or until you add more.',
    plans: 'Plans',
    cycle: 'Billing cycle',
    monthly: 'Monthly',
    yearlyFree: 'Yearly · 2 months free',
    free: 'Free',
    slashYear: '/ year',
    slashMonth: '/ month',
    current: 'Your current plan',
    choose: 'Choose {plan}',
    footnote:
      'Prices are in SAR and include VAT. Refilling starts on {refill}, and deposits come with {deposits}.',
    confirmTitle: 'Confirm request',
    confirm: 'Confirm',
  },
}
