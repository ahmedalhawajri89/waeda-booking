import { BadgeCheck, CalendarCheck, MousePointerClick } from 'lucide-vue-next'
import { L } from '@/i18n'

/**
 * Presentation-only fixtures for the marketing page.
 *
 * These exist as separate, deliberately *different* sets because the previous
 * build reused one cast of names across the hero artifact and the showcase
 * screens, so three distinct panels on the same page looked like the same
 * screenshot pasted three times. Different venue, different names, different
 * services per surface is what makes them read as three products' worth of
 * evidence rather than one.
 *
 * Nothing here reaches the operator app — that data comes from the store.
 */

/**
 * @typedef {object} DemoBlock
 * @property {string} name
 * @property {string} service
 * @property {number} startMin Minutes from midnight.
 * @property {number} durMin
 * @property {'success' | 'info' | 'warning'} tone
 */

/** Hero artifact: a clinic day. */
export const heroDay = {
  title: L('عيادة النخيل', 'Al Nakheel Clinic'),
  room: L('غرفة 1', 'Room 1'),
  openMin: 9 * 60,
  closeMin: 18 * 60,
  blocks: [
    {
      name: L('ريم الدوسري', 'Reem Al-Dosari'),
      service: L('استشارة أولى', 'First consultation'),
      startMin: 9 * 60,
      durMin: 40,
      tone: 'success',
    },
    {
      name: L('بدر الشمري', 'Bader Al-Shammari'),
      service: L('متابعة دورية', 'Routine follow-up'),
      startMin: 10 * 60 + 20,
      durMin: 60,
      tone: 'success',
    },
    {
      name: L('لمياء الغامدي', 'Lamia Al-Ghamdi'),
      service: L('استشارة أولى', 'First consultation'),
      startMin: 11 * 60 + 40,
      durMin: 40,
      tone: 'info',
    },
    {
      name: L('طارق المالكي', 'Tariq Al-Malki'),
      service: L('فحص شامل', 'Full checkup'),
      startMin: 14 * 60,
      durMin: 60,
      tone: 'info',
    },
    {
      name: L('جواهر الزهراني', 'Jawaher Al-Zahrani'),
      service: L('متابعة دورية', 'Routine follow-up'),
      startMin: 15 * 60 + 20,
      durMin: 40,
      tone: 'warning',
    },
  ],
}

/** The booking scene 2 reschedules — deliberately aimed at an occupied slot. */
export const heroConflict = {
  name: L('منيرة العنزي', 'Munira Al-Anazi'),
  service: L('استشارة أولى', 'First consultation'),
  durMin: 40,
  /** Where the operator drops it: straight on top of the 10:20 booking. */
  attemptMin: 10 * 60 + 40,
  /** Where the availability engine puts it instead. */
  resolvedMin: 12 * 60 + 40,
}

export const heroChannels = [
  { key: 'online', label: L('الموقع', 'Website'), icon: MousePointerClick },
  { key: 'phone', label: L('الهاتف', 'Phone'), icon: CalendarCheck },
  { key: 'walk_in', label: L('الاستقبال', 'Front desk'), icon: BadgeCheck },
]
