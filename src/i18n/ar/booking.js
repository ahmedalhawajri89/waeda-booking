// The customer's side: the booking page, the manage page, and their parts.
export default {
  today: 'اليوم',
  tomorrow: 'غداً',
  /** date-fns pattern for a day in a sentence. */
  dayPattern: 'EEEE d MMMM',
  listSep: '، ',
  back: 'رجوع',
  retry: 'إعادة المحاولة',
  tryAgain: 'حاول مرة أخرى',
  copy: 'نسخ',

  store: {
    openUntil: 'مفتوح الآن حتى {time}',
    closedToday: 'مغلق اليوم',
    opensAt: 'يفتح {time}',
    closedForDay: 'أغلق لهذا اليوم',
    bookedVia: 'الحجز عبر',
    brand: 'وعدة',
  },

  notFound: {
    title: 'الصفحة غير موجودة',
    body: 'الرابط الذي فتحته غير صحيح أو تم نقل الصفحة. تأكد من العنوان أو عد إلى البداية.',
    bookingPage: 'صفحة الحجز',
    home: 'الصفحة الرئيسية',
  },

  code: {
    demo: 'نسخة تجريبية: واتساب غير مربوط بعد، فهذا رمزك',
    digit: 'الرقم {n} من الرمز',
    wrong: 'الرمز غير صحيح. حاول مرة أخرى.',
    resendIn: 'إعادة الإرسال بعد {n} ثانية',
    resend: 'أعد إرسال الرمز',
    sentTo: 'أدخل الرمز المرسل إلى',
    tooMany: 'طلبت رموزاً كثيرة. انتظر قليلاً ثم أعد المحاولة.',
    sendFailed: 'تعذّر إرسال الرمز. حاول مرة أخرى.',
  },

  slots: {
    noneTitle: 'لا توجد أوقات متاحة',
    noneBody: 'هذا اليوم خارج ساعات العمل أو محجوز بالكامل. جرّب يوماً آخر.',
    pickTime: 'اختر الوقت',
    taken: '{label} — محجوز',
    past: '{label} — مضى',
    unavailable: '{label}، غير متاح',
    of: 'أوقات {label}',
    loading: 'جاري تحميل الأوقات',
    busyFailed: 'تعذّر التحقق من الأوقات المحجوزة، فلم نعرضها حتى لا تختار وقتاً محجوزاً.',
  },

  periods: {
    am: 'صباحاً',
    noon: 'ظهراً',
    pm: 'مساءً',
    late: 'بعد منتصف الليل',
  },

  ticket: {
    copied: 'نُسخ رقم الحجز',
    copyFailed: 'تعذّر النسخ. انسخ الرقم يدوياً.',
    day: 'اليوم',
    time: 'الوقت',
    reference: 'رقم الحجز',
  },

  days: {
    prevWeek: 'الأسبوع السابق',
    nextWeek: 'الأسبوع التالي',
    prevMonth: 'الشهر السابق',
    nextMonth: 'الشهر التالي',
    pickDay: 'اختر اليوم',
    closed: '، مغلق',
    full: '، محجوز بالكامل',
    free: ({ n }) => `، ${n} وقتاً متاحاً`,
    weekdays: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
  },

  timeline: {
    closed: 'مغلق في هذا اليوم.',
    now: 'الوقت الحالي',
  },

  fields: {
    name: 'الاسم',
    fullName: 'الاسم الكامل',
    phone: 'رقم الجوال',
    nameRequired: 'الاسم مطلوب',
    phoneRequired: 'رقم الجوال مطلوب',
    phoneShort: 'رقم الجوال غير مكتمل',
  },

  waitlist: {
    open: 'لا يناسبك أي وقت؟ انضم لقائمة الانتظار',
    done: 'سجّلناك. إذا تفرّغ وقت {day} نرسل لك رسالة، وأول من يرد يأخذه.',
    titleFull: 'هذا اليوم ممتلئ — نبّهني إذا تفرّغ وقت',
    title: 'نبّهني إذا تفرّغ وقت',
    preferred: 'الوقت المفضّل',
    submit: 'نبّهني',
    parts: {
      any: 'أي وقت',
      morning: 'الصبح',
      noon: 'الظهر',
      afternoon: 'العصر',
      evening: 'المساء',
    },
  },

  /** The booking page. */
  page: {
    who: 'مع من؟',
    anyone: 'أي متاح',
    with: 'مع',
    place: {
      court: { word: 'ملعب', which: 'أي ملعب؟', first: 'أول ملعب متاح' },
      place: { word: 'مكان', which: 'أي مكان؟', first: 'أول مكان متاح' },
    },
    genders: { any: 'الكل', female: 'مختصات', male: 'مختصون' },
    genderLabel: 'المختص',
    servicesFallback: 'الخدمات',
    all: 'الكل',
    emptyClosed: 'لا يوجد دوام في هذا اليوم. اختر يوماً آخر.',
    emptyOver: 'انتهت أوقات هذا اليوم. اختر يوماً آخر.',
    emptyFull: 'كل الأوقات في هذا اليوم محجوزة. اختر يوماً آخر، أو اطلب أن ننبّهك إذا تفرّغ وقت.',
    seats: {
      blocked: 'غير متاحة',
      full: 'ممتلئة',
      left: ({ n }) =>
        n === 1 ? 'بقي مقعد واحد' : n <= 3 ? `بقي ${n} مقاعد` : `${n} مقعداً متاحاً`,
    },
    next: {
      service: 'اختر الخدمة',
      when: 'اختر الموعد',
      details: 'أكمل بياناتك',
      confirm: 'تأكيد الحجز',
    },
    restored: 'استأنفنا حجزك من حيث توقفت',
    verifyFailed: 'تعذّر التحقق من الرمز. حاول مرة أخرى.',
    bookFailed: 'تعذّر إتمام الحجز. تحقّق من الاتصال ثم حاول مرة أخرى.',
    icsDescription: 'رقم الحجز {reference}\n{url}',
    shareMessage:
      'حجزت موعداً في {business}\n{service}\n{date} الساعة {time}\nرقم الحجز: {reference}\n{url}',

    doneTitle: 'تم حجز موعدك',
    doneBody: 'ستصلك رسالة على الواتساب قبل الموعد بيوم لتأكيد حضورك.',
    addToCalendar: 'أضف إلى تقويمك',
    shareWhatsapp: 'شارك على واتساب',
    manage: 'إدارة الحجز',
    manageNote: 'تقدر تعدّل الموعد أو تلغيه من رابط إدارة الحجز، دون أن تتصل.',

    verifyTitle: 'أدخل رمز التحقق',
    verifySent: 'أرسلنا رمزاً من 4 أرقام على واتساب إلى',
    editPhone: 'تعديل الرقم',
    confirming: 'جاري تأكيد الحجز…',
    verifyOnce: 'نتحقق من الرقم مرة واحدة فقط على هذا الجهاز.',

    hi: 'أهلاً',
    savedHere: '، بياناتك محفوظة على هذا الجهاز.',
    notMe: 'لست أنا',

    service: 'الخدمة',
    categories: 'تصنيفات الخدمات',
    when: 'الموعد',
    nearest: 'أقرب موعد:',
    pickServiceFirst: 'اختر الخدمة أولاً لتظهر الأوقات المتاحة.',
    sessionsTitle: 'الحصص القادمة · {n} مقعداً في كل حصة',
    noSessions: 'لا حصص مجدولة في الأسابيع القادمة.',
    sessionsOn: 'حصص {day}',
    length: 'المدة',
    timesOn: 'الأوقات المتاحة {day}',
    slotTaken: 'الوقت الذي اخترته حُجز قبل لحظات. اختر وقتاً آخر من الأوقات المتاحة الآن.',

    details: 'بياناتك',
    phoneHint: 'يصلك عليه التذكير وتأكيد الموعد.',
    notes: 'ملاحظات للمنشأة',
    optional: 'اختياري',
    noAccount: 'لا تحتاج حساباً ولا كلمة مرور. نتحقق من رقمك مرة واحدة برمز على الواتساب.',

    summary: 'ملخص الحجز',
    total: 'الإجمالي',
    payThere: 'الدفع في المنشأة عند الحضور.',
    payThereShort: 'الدفع في المنشأة عند الحضور',
    noServiceYet: 'لم تختر خدمة بعد',
  },

  /** The customer's own booking: /booking/{reference}. */
  manage: {
    noMatch: 'رقم الجوال لا يطابق هذا الحجز',
    cancelledTitle: 'أُلغي هذا الحجز',
    cancelledLine: 'الوقت عاد متاحاً لغيرك.',
    pastTitle: 'انتهى هذا الموعد',
    pastLine: 'نتمنى أن تكون الزيارة أعجبتك.',
    confirmedTitle: 'موعدك مؤكد',
    pendingTitle: 'بانتظار التأكيد',
    pendingLine: '{when} · ستصلك رسالة قبل الموعد لتأكيد حضورك.',
    unseen: 'أُرسل إلى {business}. تظهر هنا علامة الاستلام فور اطلاعهم عليه.',
    seen: 'وصل حجزك إلى {business}',
    shareMessage:
      'موعدي في {business}\n{service}\n{date} الساعة {time}\nرقم الحجز: {reference}\n{url}',
    moved: 'نُقل موعدك إلى {when}',
    takenJustNow: 'هذا الوقت حُجز قبل لحظات. اختر وقتاً آخر.',
    moveFailed: 'تعذّر تعديل الموعد. حاول مرة أخرى.',
    cancelled: 'أُلغي حجزك',
    cancelFailed: 'تعذّر إلغاء الحجز. حاول مرة أخرى.',

    notFoundTitle: 'لم نجد هذا الحجز',
    notFoundBefore: 'لا يوجد حجز بالرقم',
    notFoundAfter: '. تأكد من الرقم كما وصلك في رسالة التأكيد.',
    book: 'احجز موعداً',

    yourBooking: 'حجزك رقم',
    enterPhone: 'أدخل رقم الجوال الذي حجزت به لعرض الحجز وإدارته.',
    phoneMissing: 'اكتب رقم جوالك أولاً',
    phoneNoMatch: 'الرقم لا يطابق هذا الحجز',
    show: 'عرض الحجز',

    addToCalendar: 'أضف لتقويمك',
    directions: 'الاتجاهات',
    share: 'شارك',
    change: 'تعديل الموعد',
    pickNew: 'اختر موعداً جديداً',
    close: 'إغلاق',
    sameService: 'نفس الخدمة',
    withName: ' مع {name}',
    noTimes: 'لا أوقات متاحة في هذا اليوم. اختر يوماً آخر.',
    saving: 'جاري الحفظ…',
    confirmNew: 'تأكيد الموعد الجديد',
    cancel: 'إلغاء الحجز',
    tooLate: 'باقي أقل من ساعتين على موعدك. للتعديل أو الإلغاء الآن تواصل مع {business}.',
    bookNew: 'احجز موعداً جديداً',

    cancelTitle: 'تريد إلغاء موعدك؟',
    cancelBody: 'إذا كان الوقت فقط لا يناسبك، تقدر تنقل الموعد ليوم آخر بدل إلغائه.',
    moveInstead: 'تعديل الموعد بدلاً من ذلك',
    cancelling: 'جاري الإلغاء…',
    confirmCancel: 'نعم، ألغِ الحجز',
    keep: 'تراجع',
  },
}
