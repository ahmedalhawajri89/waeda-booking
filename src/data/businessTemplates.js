import { L } from '@/i18n'

/**
 * Where a new business starts: the services places like it usually sell,
 * what their staff are called, and the hours they usually keep.
 *
 * Starting points, not settings. Every line is shown to the owner during
 * sign-up to keep, change or drop, and all of it can be edited later. The
 * sector keys match the ones on the landing page.
 */

/**
 * @typedef {{ name: string, category: string, durationMin: number, price: number, iconKey: string,
 *   durationOptions?: number[], peakFrom?: string, peakPrice?: number,
 *   capacity?: number, sessions?: { weekday: number, time: string }[] }} TemplateService
 */

export const SECTORS = [
  {
    key: 'clinic',
    category: L('عيادة', 'Clinic'),
    label: L('عيادة أو مركز طبي', 'Clinic or medical center'),
    icon: 'Stethoscope',
    staffRole: L('طبيب', 'Doctor'),
    staffPlaceholder: L('د. سارة العتيبي', 'Dr. Sara Al-Otaibi'),
    services: [
      {
        name: L('كشف عام', 'General checkup'),
        category: L('الكشف', 'Checkups'),
        durationMin: 20,
        price: 150,
        iconKey: 'Stethoscope',
      },
      {
        name: L('استشارة متخصصة', 'Specialist consultation'),
        category: L('الكشف', 'Checkups'),
        durationMin: 30,
        price: 250,
        iconKey: 'Stethoscope',
      },
      {
        name: L('مراجعة', 'Follow-up visit'),
        category: L('المتابعة', 'Follow-up'),
        durationMin: 15,
        price: 80,
        iconKey: 'HeartPulse',
      },
    ],
  },
  {
    key: 'salon',
    category: L('صالون تجميل', 'Beauty salon'),
    label: L('صالون أو مركز تجميل', 'Salon or beauty center'),
    icon: 'Scissors',
    staffRole: L('أخصائية', 'Specialist'),
    staffPlaceholder: L('أ. ريم', 'Reem'),
    services: [
      {
        name: L('قص وتصفيف', 'Haircut and styling'),
        category: L('الشعر', 'Hair'),
        durationMin: 45,
        price: 120,
        iconKey: 'Scissors',
      },
      {
        name: L('صبغة كاملة', 'Full color'),
        category: L('الشعر', 'Hair'),
        durationMin: 90,
        price: 350,
        iconKey: 'Scissors',
      },
      {
        name: L('تنظيف بشرة', 'Facial cleansing'),
        category: L('البشرة', 'Skin'),
        durationMin: 60,
        price: 220,
        iconKey: 'Sparkles',
      },
    ],
  },
  {
    key: 'training',
    category: L('مركز تدريب', 'Training center'),
    label: L('مركز تدريب أو تعليم', 'Training or tutoring center'),
    icon: 'GraduationCap',
    staffRole: L('مدرّب', 'Trainer'),
    staffPlaceholder: L('أ. فهد', 'Fahad'),
    services: [
      {
        name: L('حصة خصوصية', 'Private lesson'),
        category: L('الحصص', 'Lessons'),
        durationMin: 60,
        price: 120,
        iconKey: 'Sparkles',
      },
      {
        // A class: twelve seats, Sunday and Tuesday evenings.
        name: L('ورشة جماعية', 'Group workshop'),
        category: L('الورش', 'Workshops'),
        durationMin: 120,
        price: 300,
        iconKey: 'Sparkles',
        capacity: 12,
        sessions: [
          { weekday: 0, time: '18:00' },
          { weekday: 2, time: '18:00' },
        ],
      },
      {
        name: L('تحديد مستوى', 'Placement test'),
        category: L('الحصص', 'Lessons'),
        durationMin: 30,
        price: 0,
        iconKey: 'Sparkles',
      },
    ],
  },
  {
    key: 'services',
    category: L('خدمات واستشارات', 'Services and consulting'),
    label: L('شركة أو مقدّم خدمات', 'Company or service provider'),
    icon: 'Briefcase',
    staffRole: L('مستشار', 'Consultant'),
    staffPlaceholder: L('م. عبدالله', 'Eng. Abdullah'),
    services: [
      {
        name: L('استشارة أولية', 'Initial consultation'),
        category: L('الاستشارات', 'Consultations'),
        durationMin: 30,
        price: 0,
        iconKey: 'Sparkles',
      },
      {
        name: L('جلسة استشارية', 'Consulting session'),
        category: L('الاستشارات', 'Consultations'),
        durationMin: 60,
        price: 400,
        iconKey: 'Sparkles',
      },
      {
        name: L('زيارة ميدانية', 'Site visit'),
        category: L('الزيارات', 'Visits'),
        durationMin: 120,
        price: 750,
        iconKey: 'Wrench',
      },
    ],
  },
  {
    key: 'restaurant',
    category: L('مطعم ومقهى', 'Restaurant and café'),
    label: L('مطعم أو مقهى', 'Restaurant or café'),
    icon: 'UtensilsCrossed',
    staffRole: L('القسم', 'Section'),
    staffPlaceholder: L('الصالة الرئيسية', 'Main hall'),
    services: [
      {
        name: L('طاولة لشخصين', 'Table for two'),
        category: L('الطاولات', 'Tables'),
        durationMin: 90,
        price: 0,
        iconKey: 'Coffee',
      },
      {
        name: L('طاولة عائلية', 'Family table'),
        category: L('الطاولات', 'Tables'),
        durationMin: 120,
        price: 50,
        iconKey: 'Coffee',
      },
      {
        name: L('جلسة خاصة', 'Private seating'),
        category: L('الجلسات', 'Seating'),
        durationMin: 120,
        price: 150,
        iconKey: 'Coffee',
      },
    ],
  },
  {
    // A place is booked, not a person: courts, by the hour, dearer in the evening.
    key: 'sports',
    category: L('ملاعب ونادي رياضي', 'Courts and sports club'),
    label: L('ملاعب أو نادي رياضي', 'Courts or sports club'),
    icon: 'Trophy',
    staffRole: L('ملعب', 'Court'),
    staffPlaceholder: L('ملعب 1', 'Court 1'),
    resourceKind: 'place',
    staffTitle: L('ملاعبك', 'Your courts'),
    staffHint: L(
      'كل ملعب له جدول مستقل، والعميل يحجز أول ملعب متاح أو يختار.',
      'Each court has its own schedule. Customers book the first free court or pick one.',
    ),
    hoursKey: 'late',
    services: [
      {
        name: L('حجز ملعب بادل', 'Padel court'),
        category: L('البادل', 'Padel'),
        durationMin: 60,
        durationOptions: [60, 90, 120],
        price: 150,
        peakFrom: '17:00',
        peakPrice: 200,
        iconKey: 'Trophy',
      },
      {
        name: L('ملعب كرة خماسي', 'Five-a-side football pitch'),
        category: L('كرة القدم', 'Football'),
        durationMin: 60,
        durationOptions: [60, 90],
        price: 250,
        peakFrom: '18:00',
        peakPrice: 300,
        iconKey: 'Trophy',
      },
    ],
  },
  {
    key: 'any',
    category: L('حجز مواعيد', 'Appointments'),
    label: L('نشاط آخر', 'Something else'),
    icon: 'CalendarDays',
    staffRole: L('موظف', 'Staff member'),
    staffPlaceholder: L('اسم الموظف', 'Staff member name'),
    services: [
      {
        name: L('موعد قصير', 'Short appointment'),
        category: L('المواعيد', 'Appointments'),
        durationMin: 30,
        price: 100,
        iconKey: 'Sparkles',
      },
      {
        name: L('موعد عادي', 'Standard appointment'),
        category: L('المواعيد', 'Appointments'),
        durationMin: 60,
        price: 180,
        iconKey: 'Sparkles',
      },
    ],
  },
]

export const sectorByKey = (key) =>
  SECTORS.find((s) => s.key === key) ?? SECTORS[SECTORS.length - 1]

/** 0 = Sunday … 6 = Saturday. */
const week = (open, close, closed = []) =>
  Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    open,
    close,
    isClosed: closed.includes(weekday),
  }))

export const HOURS_PRESETS = [
  {
    key: 'sat-thu',
    label: L('السبت إلى الخميس', 'Saturday to Thursday'),
    detail: L('9 ص إلى 9 م، والجمعة إجازة', '9 am to 9 pm, closed Friday'),
    hours: week('09:00', '21:00', [5]),
  },
  {
    key: 'daily',
    label: L('كل أيام الأسبوع', 'Every day'),
    detail: L('10 ص إلى 10 م', '10 am to 10 pm'),
    hours: week('10:00', '22:00'),
  },
  {
    // Courts, cafés in Ramadan: the evening runs into the small hours.
    key: 'late',
    label: L('مسائي حتى الفجر', 'Evenings, open late'),
    detail: L('4 م إلى 2 فجراً، كل الأيام', '4 pm to 2 am, every day'),
    hours: week('16:00', '02:00'),
  },
  {
    key: 'office',
    label: L('الأحد إلى الخميس', 'Sunday to Thursday'),
    detail: L('8 ص إلى 4 م، دوام مكتبي', '8 am to 4 pm, office hours'),
    hours: week('08:00', '16:00', [5, 6]),
  },
]

export const DURATIONS = [15, 20, 30, 45, 60, 90, 120]
