// Waeda's plans: names, the console's plan page, and the alerts about them.
export default {
  free: { name: 'المجانية', tagline: 'لتجربة الحجز الذاتي في منشأة صغيرة' },
  basic: { name: 'الأساسية', tagline: 'لمنشأة بفريق صغير وحجوزات يومية' },
  pro: { name: 'الاحترافية', tagline: 'لمنشأة مزدحمة يكلّفها كل موعد ضائع' },

  features: {
    refill: 'إعادة ملء المواعيد الملغاة',
    deposits: 'طلب عربون من المعرّضين للغياب',
  },

  alert: {
    outOfMessages: 'انتهت رسائل واتساب لهذا الشهر: المساعد متوقف عن التذكير، والحجز مستمر.',
    addMessages: 'أضف رسائل',
    trialEnding: ({ n }) =>
      `تنتهي تجربتك بعد ${n === 1 ? 'يوم واحد' : `${n} أيام`}، ثم تنتقل للباقة المجانية.`,
    choosePlan: 'اختر باقتك',
    lowMessages: 'بقي {n} رسالة لهذا الشهر.',
  },

  panel: {
    rowStaff: 'من الفريق',
    rowMessages: 'رسالة واتساب شهرياً',
    always: ['صفحة الحجز وحجوزات بلا حد', 'مساعد الحضور: التذكير والتأكيد', 'صندوق المحادثات'],
    trialTitle: 'تجربة {plan}',
    trialLine: ({ n }) =>
      `باقٍ ${n} ${n > 2 && n < 11 ? 'أيام' : 'يوماً'}، ثم تنتقل للمجانية ما لم تختر باقة.`,
    freeTitle: 'الباقة المجانية',
    freeLine: 'مناسبة للبداية. رقِّ متى احتجت فريقاً أكبر أو رسائل أكثر.',
    paidTitle: 'باقة {plan}',
    perYear: 'سنوياً',
    perMonth: 'شهرياً',
    meterMessages: 'رسائل واتساب هذا الشهر',
    meterStaff: 'الفريق النشط',
    askPack: '{n} رسالة إضافية لهذا الشهر بـ{price}.',
    askPlan: 'باقة {plan} بـ{price} {cycle}.',
    perYearFree: 'سنوياً (شهران مجاناً)',
    packAdded: 'أُضيفت {n} رسالة لهذا الشهر',
    planActive: 'فُعّلت باقة {plan}',
    requested: 'وصلنا طلبك، وسنفعّله ونتواصل معك قريباً',
    requestFailed: 'تعذّر إرسال الطلب. حاول مرة أخرى.',
    yourSubscription: 'اشتراكك',
    addPack: 'أضف {n} رسالة',
    pendingPlan: 'طلبك لباقة {plan} قيد التفعيل. سنتواصل معك قريباً.',
    pendingPack: 'طلبك لباقة رسائل قيد التفعيل. سنتواصل معك قريباً.',
    usedOf: '{used} من {of}',
    note: 'الحجوزات لا تتوقف أبداً. إذا انتهت الرسائل يتوقف المساعد عن التذكير حتى الشهر القادم أو حتى تضيف رسائل.',
    plans: 'الباقات',
    cycle: 'دورة الدفع',
    monthly: 'شهري',
    yearlyFree: 'سنوي · شهران مجاناً',
    free: 'مجاناً',
    slashYear: '/ سنة',
    slashMonth: '/ شهر',
    current: 'باقتك الحالية',
    choose: 'اختر {plan}',
    footnote:
      'الأسعار بالريال وتشمل ضريبة القيمة المضافة. إعادة الملء تبدأ من {refill}، وطلب العربون في {deposits}.',
    confirmTitle: 'تأكيد الطلب',
    confirm: 'تأكيد',
  },
}
