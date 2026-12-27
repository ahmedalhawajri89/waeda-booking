<script setup>
import { ArrowDown, ArrowUp, ArrowUpDown, Check, UserCheck } from 'lucide-vue-next'
import { useBookingsStore } from '@/stores/bookings'
import { useGuardStore } from '@/stores/guard'
import { money, relativeDay, time } from '@/lib/format'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import RiskBadge from '@/components/guard/RiskBadge.vue'
import { PAYMENT_STATUS } from '@/lib/status'
import { t } from '@/i18n'

/**
 * Bookings as a table, for screens wide enough to read across a row.
 *
 * Every column a desk compares on, headers that sort, and the one next step
 * a row usually needs — confirm a pending booking, mark an arrival — on the
 * row itself, so the common case never opens the drawer.
 *
 * The columns follow the room the table has, not the screen, because the
 * sidebar takes its share: under 1100px the resource moves under the service,
 * and under 940px the payment moves under the price and the action is an icon.
 */
defineProps({
  rows: { type: Array, required: true },
  sortKey: { type: String, required: true },
  sortDesc: { type: Boolean, required: true },
})
const emit = defineEmits(['open', 'sort', 'quick'])

const store = useBookingsStore()
const guard = useGuardStore()

const COLUMNS = [
  { key: 'time', label: t('ops.table.time'), sortable: true },
  { key: 'customer', label: t('ops.table.customer'), sortable: true },
  { key: 'service', label: t('ops.table.service') },
  { key: 'resource', label: t('ops.table.resource'), sortable: true, room: 'hidden @min-[1100px]:table-cell' },
  { key: 'status', label: t('ops.table.status'), sortable: true },
  { key: 'payment', label: t('ops.table.payment'), room: 'hidden @min-[940px]:table-cell' },
  { key: 'price', label: t('ops.table.price'), sortable: true, end: true },
]

const risk = (b) => {
  const r = guard.riskOf(b.id)
  return r && r.tier !== 'low' ? r : null
}

/** The one action a row most often needs, if any. */
function quickOf(b) {
  if (b.status === 'pending') return { status: 'confirmed', label: t('ops.table.confirm'), icon: Check }
  if (b.status === 'confirmed' && new Date(b.startAt) <= new Date())
    return { status: 'completed', label: t('ops.table.arrived'), icon: UserCheck }
  return null
}
</script>

<template>
  <div class="@container">
    <table class="w-full border-collapse text-sm">
      <thead class="bg-surface sticky top-16 z-10">
        <tr class="border-border border-b">
          <th
            v-for="c in COLUMNS"
            :key="c.key"
            scope="col"
            class="text-fg-subtle px-2.5 @min-[940px]:px-3 @min-[1200px]:px-4 py-2.5 text-xs font-semibold whitespace-nowrap"
            :class="[c.end ? 'text-end' : 'text-start', c.room]"
            :aria-sort="
              sortKey === c.key
                ? sortDesc
                  ? 'descending'
                  : 'ascending'
                : c.sortable
                  ? 'none'
                  : undefined
            "
          >
            <button
              v-if="c.sortable"
              type="button"
              class="hover:text-fg inline-flex items-center gap-1"
              :class="sortKey === c.key && 'text-fg'"
              @click="emit('sort', c.key)"
            >
              {{ c.label }}
              <component
                :is="sortKey === c.key ? (sortDesc ? ArrowDown : ArrowUp) : ArrowUpDown"
                class="h-3.5 w-3.5"
                :class="sortKey !== c.key && 'opacity-40'"
                aria-hidden="true"
              />
            </button>
            <template v-else>{{ c.label }}</template>
          </th>
          <th scope="col" class="w-12 @min-[940px]:w-24"><span class="sr-only">{{ t('ops.table.action') }}</span></th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="b in rows"
          :key="b.id"
          class="group border-border hover:bg-surface-hover cursor-pointer border-b last:border-b-0"
          @click="emit('open', b.id)"
        >
          <td class="px-2.5 @min-[940px]:px-3 @min-[1200px]:px-4 py-3 @min-[940px]:whitespace-nowrap">
            <span class="text-fg block font-semibold whitespace-nowrap" data-numeric>{{ time(b.startAt) }}</span>
            <span class="text-fg-subtle block text-xs">{{ relativeDay(b.startAt) }}</span>
          </td>
          <td class="px-2.5 @min-[940px]:px-3 @min-[1200px]:px-4 py-3">
            <button
              type="button"
              class="text-fg focus-visible:ring-ring block max-w-[14rem] truncate text-start font-semibold"
              @click.stop="emit('open', b.id)"
            >
              {{ store.hydrate(b).customer?.name ?? t('ops.resourceDay.customer') }}
            </button>
            <span class="text-fg-subtle block text-xs" dir="ltr" data-numeric>{{ b.reference }}</span>
          </td>
          <td class="text-fg-muted max-w-[14rem] px-2.5 @min-[940px]:px-3 @min-[1200px]:px-4 py-3">
            <span class="block @min-[940px]:truncate">{{ store.hydrate(b).service?.name }}</span>
            <span class="text-fg-subtle block truncate text-xs @min-[1100px]:hidden">{{
              store.hydrate(b).resource?.name
            }}</span>
          </td>
          <td class="hidden @min-[1100px]:table-cell text-fg-muted px-2.5 @min-[940px]:px-3 @min-[1200px]:px-4 py-3 whitespace-nowrap">
            {{ store.hydrate(b).resource?.name }}
          </td>
          <td class="px-2.5 @min-[940px]:px-3 @min-[1200px]:px-4 py-3">
            <span class="flex flex-col items-start gap-1 @min-[1200px]:flex-row @min-[1200px]:items-center @min-[1200px]:gap-1.5">
              <StatusBadge :status="b.status" size="sm" />
              <RiskBadge v-if="risk(b)" :risk="risk(b)" size="sm" :show-percent="false" />
            </span>
          </td>
          <td class="hidden @min-[940px]:table-cell text-fg-muted px-2.5 @min-[940px]:px-3 @min-[1200px]:px-4 py-3 text-xs whitespace-nowrap">
            {{ PAYMENT_STATUS[b.paymentStatus].label }}
          </td>
          <td class="text-fg px-2.5 @min-[940px]:px-3 @min-[1200px]:px-4 py-3 text-end font-semibold whitespace-nowrap" data-numeric>
            {{ money(b.priceMinor) }}
            <span class="text-fg-subtle block text-xs font-normal @min-[940px]:hidden">{{
              PAYMENT_STATUS[b.paymentStatus].label
            }}</span>
          </td>
          <td class="px-2 py-3 text-end @min-[940px]:px-3">
            <button
              v-if="quickOf(b)"
              type="button"
              class="border-border bg-surface text-fg hover:border-fg inline-flex items-center gap-1 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
              :aria-label="`${quickOf(b).label}: ${store.hydrate(b).customer?.name ?? ''}`"
              @click.stop="emit('quick', { id: b.id, status: quickOf(b).status })"
            >
              <component :is="quickOf(b).icon" class="h-3.5 w-3.5" aria-hidden="true" />
              <span class="hidden @min-[940px]:inline">{{ quickOf(b).label }}</span>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
