<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { isSameDay, isWithinInterval, startOfDay, addDays, format } from 'date-fns'
import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  Download,
  SearchX,
  SlidersHorizontal,
} from 'lucide-vue-next'
import { useBookingsStore } from '@/stores/bookings'
import { useCustomersStore } from '@/stores/customers'
import { resources, services, serviceById } from '@/data/catalog'
import { BOOKING_STATUS, PAYMENT_STATUS } from '@/lib/status'
import { downloadCsv } from '@/lib/export'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SkeletonBlock from '@/components/ui/SkeletonBlock.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BookingRow from '@/components/booking/BookingRow.vue'
import BookingsTable from '@/components/booking/BookingsTable.vue'
import { toast } from 'vue-sonner'
import { clone } from '@/lib/clone'
import SearchInput from '@/components/ui/SearchInput.vue'
import { digitsOnly } from '@/lib/digits'
import { locale, t } from '@/i18n'

const emit = defineEmits(['openBooking'])

const route = useRoute()
const store = useBookingsStore()
const customers = useCustomersStore()

const query = ref('')
// What a desk opens this list for is what is coming, not last July.
const quick = ref('upcoming')
const status = ref('all')
const serviceId = ref('all')
const resourceId = ref('all')
/**
 * On a phone the selects and the sort sit behind one button: shown, they took
 * half the screen before the first booking. The button says how many are on.
 */
const showFilters = ref(false)
const activeFilters = computed(
  () => [status.value, serviceId.value, resourceId.value].filter((v) => v !== 'all').length,
)
const sortKey = ref('time')
const sortDesc = ref(false)
const page = ref(1)

/** Large enough that most operators never paginate, small enough to stay fast. */
const PAGE_SIZE = 50

const QUICK = [
  { value: 'upcoming', label: t('app.bookings.quick.upcoming') },
  { value: 'all', label: t('app.bookings.quick.all') },
  { value: 'today', label: t('app.bookings.quick.today') },
  { value: 'week', label: t('app.bookings.quick.week') },
  { value: 'pending', label: t('app.bookings.quick.pending') },
  { value: 'unpaid', label: t('app.bookings.quick.unpaid') },
  { value: 'attention', label: t('app.bookings.quick.attention') },
]

const SORTS = [
  { value: 'time', label: t('app.bookings.sort.time') },
  { value: 'customer', label: t('app.bookings.sort.customer') },
  { value: 'status', label: t('app.bookings.sort.status') },
  { value: 'price', label: t('app.bookings.sort.price') },
]

onMounted(() => {
  query.value = route.query.q ?? ''
  if (route.query.filter === 'attention') quick.value = 'attention'
})

watch(
  () => route.query,
  (q) => {
    if (typeof q.q === 'string') query.value = q.q
    if (q.filter === 'attention') quick.value = 'attention'
  },
)

// Any change to what is being shown resets the page, or you end up looking at
// an empty page 4 of a 12-result list.
watch([query, quick, status, serviceId, resourceId, sortKey, sortDesc], () => (page.value = 1))

const attentionIds = computed(() => new Set(store.attention.map((a) => a.booking.id)))

function matchesQuick(b) {
  const start = new Date(b.startAt)
  switch (quick.value) {
    case 'upcoming':
      // A search looks everywhere: the booking you are hunting for may be past.
      // Otherwise: not started yet, or earlier today and still not closed —
      // a visit already finished this morning is history, not "upcoming".
      return (
        query.value.trim() !== '' ||
        start >= new Date() ||
        ((b.status === 'pending' || b.status === 'confirmed') && start >= startOfDay(new Date()))
      )
    case 'today':
      return isSameDay(start, new Date())
    case 'week':
      return isWithinInterval(start, {
        start: startOfDay(new Date()),
        end: addDays(startOfDay(new Date()), 7),
      })
    case 'pending':
      return b.status === 'pending'
    case 'unpaid':
      return b.paymentStatus === 'unpaid' && b.status !== 'cancelled'
    case 'attention':
      return attentionIds.value.has(b.id)
    default:
      return true
  }
}

function matchesQuery(b) {
  const q = query.value.trim()
  if (!q) return true
  const digits = digitsOnly(q)
  const customer = customers.byId(b.customerId)
  return (
    b.reference.toLowerCase().includes(q.toLowerCase()) ||
    (customer?.name.includes(q) ?? false) ||
    (digits.length > 2 && (digitsOnly(customer?.phone).includes(digits) ?? false))
  )
}

const filtered = computed(() =>
  store.sorted.filter(
    (b) =>
      matchesQuick(b) &&
      matchesQuery(b) &&
      (status.value === 'all' || b.status === status.value) &&
      (serviceId.value === 'all' || b.serviceId === serviceId.value) &&
      (resourceId.value === 'all' || b.resourceId === resourceId.value),
  ),
)

// Status sorts by workflow order, not alphabetically: "pending" before
// "completed" is what an operator means by sorting on status.
const STATUS_ORDER = {
  pending: 0,
  confirmed: 1,
  completed: 2,
  no_show: 3,
  cancelled: 4,
}

const results = computed(() => {
  const rows = [...filtered.value]
  rows.sort((a, b) => {
    let d = 0
    switch (sortKey.value) {
      case 'customer':
        d = (customers.byId(a.customerId)?.name ?? '').localeCompare(
          customers.byId(b.customerId)?.name ?? '',
          locale,
        )
        break
      case 'status':
        d = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
        break
      case 'price':
        d = a.priceMinor - b.priceMinor
        break
      case 'resource':
        d = (store.hydrate(a).resource?.name ?? '').localeCompare(
          store.hydrate(b).resource?.name ?? '',
          locale,
        )
        break
      default:
        d = a.startAt.localeCompare(b.startAt)
    }
    // Ties fall back to time, so the order is stable and predictable.
    return (d || a.startAt.localeCompare(b.startAt)) * (sortDesc.value ? -1 : 1)
  })
  return rows
})

const pageCount = computed(() => Math.max(1, Math.ceil(results.value.length / PAGE_SIZE)))
const paged = computed(() =>
  results.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE),
)

const hasFilters = computed(
  () =>
    query.value.trim() !== '' ||
    quick.value !== 'upcoming' ||
    status.value !== 'all' ||
    serviceId.value !== 'all' ||
    resourceId.value !== 'all',
)

function clearAll() {
  query.value = ''
  quick.value = 'upcoming'
  status.value = 'all'
  serviceId.value = 'all'
  resourceId.value = 'all'
}

/** A row's one-click next step, with the way back. */
function quickAction({ id, status: next }) {
  const before = store.byId(id) ? clone(store.byId(id)) : null
  store.setStatus(id, next)
  toast.success(next === 'confirmed' ? t('app.bookings.confirmed') : t('app.bookings.arrived'), {
    action: { label: t('app.bookings.undo'), onClick: () => before && store.restore(before) },
  })
}

function toggleSort(key) {
  if (sortKey.value === key) sortDesc.value = !sortDesc.value
  else {
    sortKey.value = key
    sortDesc.value = false
  }
}

/** Exports what is on screen after filtering — not the current page, and not
 *  the whole table. What you filtered to is what you meant. */
function exportCsv() {
  const columns = [
    { header: t('app.bookings.csv.reference'), value: (b) => b.reference },
    { header: t('app.bookings.csv.date'), value: (b) => format(new Date(b.startAt), 'yyyy-MM-dd') },
    { header: t('app.bookings.csv.from'), value: (b) => format(new Date(b.startAt), 'HH:mm') },
    { header: t('app.bookings.csv.to'), value: (b) => format(new Date(b.endAt), 'HH:mm') },
    { header: t('app.bookings.csv.customer'), value: (b) => customers.byId(b.customerId)?.name ?? '' },
    { header: t('app.bookings.csv.phone'), value: (b) => customers.byId(b.customerId)?.phone ?? '' },
    { header: t('app.bookings.csv.service'), value: (b) => serviceById(b.serviceId)?.name ?? '' },
    { header: t('app.bookings.csv.status'), value: (b) => BOOKING_STATUS[b.status].label },
    { header: t('app.bookings.csv.payment'), value: (b) => PAYMENT_STATUS[b.paymentStatus].label },
    { header: t('app.bookings.csv.amount'), value: (b) => (b.priceMinor / 100).toFixed(2) },
    { header: t('app.bookings.csv.notes'), value: (b) => b.notes ?? '' },
  ]
  downloadCsv(`bookings-${format(new Date(), 'yyyy-MM-dd')}`, results.value, columns)
}
</script>

<template>
  <div class="w-full p-4 lg:p-6 2xl:px-8">
    <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-fg-subtle text-sm">{{ t('app.bookings.intro') }}</p>
      </div>
      <div class="flex items-center gap-3">
        <p class="text-fg-subtle text-sm">
          <span data-numeric>{{ results.length }}</span> {{ t('app.bookings.of') }}
          <span data-numeric>{{ store.items.length }}</span>
        </p>
        <BaseButton size="sm" :icon="Download" :disabled="results.length === 0" @click="exportCsv">
          {{ t('app.bookings.export') }}
        </BaseButton>
      </div>
    </header>

    <!-- filters -->
    <div class="mb-4 space-y-3">
      <SearchInput
        v-model="query"
        class="max-w-md"
        :placeholder="t('app.bookings.searchPlaceholder')"
      />
      <div
        class="-mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
        role="group"
        :aria-label="t('app.bookings.quickFilters')"
      >
        <button
          v-for="f in QUICK"
          :key="f.value"
          type="button"
          :aria-pressed="quick === f.value"
          class="shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
          :class="
            quick === f.value
              ? 'border-fg bg-fg text-fg-inverse'
              : 'hover:border-primary-line hover:text-primary-fg border-border bg-surface text-fg-muted'
          "
          @click="quick = f.value"
        >
          {{ f.label }}
        </button>
      </div>

      <button
        type="button"
        class="border-border text-fg-muted hover:text-fg inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] border px-3 text-sm font-semibold md:hidden"
        :aria-expanded="showFilters"
        aria-controls="booking-filters"
        @click="showFilters = !showFilters"
      >
        <SlidersHorizontal class="h-4 w-4" aria-hidden="true" />
        {{ t('app.bookings.filterSort') }}
        <span
          v-if="activeFilters"
          class="bg-fg text-fg-inverse grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs"
          data-numeric
          >{{ activeFilters }}</span
        >
      </button>

      <div
        id="booking-filters"
        class="flex-wrap items-end gap-2 md:flex"
        :class="showFilters ? 'flex' : 'hidden'"
      >
        <BaseSelect
          v-model="status"
          :label="t('app.bookings.status')"
          hide-label
          size="sm"
          :options="[
            { value: 'all', label: t('app.bookings.allStatuses') },
            ...Object.entries(BOOKING_STATUS).map(([k, m]) => ({ value: k, label: m.label })),
          ]"
        />
        <BaseSelect
          v-model="serviceId"
          :label="t('app.bookings.service')"
          hide-label
          size="sm"
          :options="[
            { value: 'all', label: t('app.bookings.allServices') },
            ...services.map((s) => ({ value: s.id, label: s.name })),
          ]"
        />
        <BaseSelect
          v-if="resources.length > 1"
          v-model="resourceId"
          :label="t('app.bookings.resource')"
          hide-label
          size="sm"
          :options="[
            { value: 'all', label: t('app.bookings.allTeam') },
            ...resources.map((r) => ({ value: r.id, label: r.name })),
          ]"
        />

        <!-- Sort as buttons rather than table headers: below `sm` the rows are
             cards with no header row to click. -->
        <div class="flex items-center gap-1 md:hidden" role="group" :aria-label="t('app.bookings.sortLabel')">
          <span class="text-fg-subtle me-1 text-xs font-semibold">{{ t('app.bookings.sortPrefix') }}</span>
          <button
            v-for="s in SORTS"
            :key="s.value"
            type="button"
            :aria-pressed="sortKey === s.value"
            class="inline-flex h-9 items-center gap-1 rounded-[var(--radius-md)] border px-2.5 text-xs font-semibold transition-colors"
            :class="
              sortKey === s.value
                ? 'border-primary-line bg-primary-soft text-primary-fg'
                : 'border-border bg-surface text-fg-muted hover:border-primary-line'
            "
            @click="toggleSort(s.value)"
          >
            {{ s.label }}
            <component
              :is="sortDesc ? ArrowDown : ArrowUp"
              v-if="sortKey === s.value"
              class="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span v-if="sortKey === s.value" class="sr-only">
              {{ sortDesc ? t('app.bookings.desc') : t('app.bookings.asc') }}
            </span>
          </button>
        </div>

        <button
          v-if="hasFilters"
          type="button"
          class="text-fg-subtle hover:text-fg h-9 rounded-[var(--radius-md)] px-2.5 text-sm font-semibold"
          @click="clearAll"
        >
          {{ t('app.bookings.clearFilters') }}
        </button>
      </div>
    </div>

    <!-- results -->
    <div class="surface">
      <ErrorState v-if="store.error" :message="store.error" @retry="store.load(true)" />

      <div v-else-if="store.isLoading && !store.loaded" class="p-4">
        <SkeletonBlock variant="row" :count="6" />
      </div>

      <EmptyState
        v-else-if="results.length === 0 && hasFilters"
        variant="no-results"
        :icon="SearchX"
        :title="t('app.bookings.noMatchTitle')"
        :description="t('app.bookings.noMatchText')"
      />

      <EmptyState
        v-else-if="results.length === 0"
        variant="first-run"
        :icon="CalendarPlus"
        :title="t('app.bookings.emptyTitle')"
        :description="t('app.bookings.emptyText')"
      />

      <template v-else>
        <div class="hidden md:block">
          <BookingsTable
            :rows="paged"
            :sort-key="sortKey"
            :sort-desc="sortDesc"
            @open="emit('openBooking', $event)"
            @sort="toggleSort"
            @quick="quickAction"
          />
        </div>
        <div role="list" class="md:hidden">
          <BookingRow
            v-for="b in paged"
            :key="b.id"
            :booking="b"
            show-day
            @open="emit('openBooking', $event)"
          />
        </div>
      </template>
    </div>

    <nav
      v-if="pageCount > 1"
      class="mt-4 flex items-center justify-between gap-3"
      :aria-label="t('app.bookings.pages')"
    >
      <BaseButton size="sm" :disabled="page === 1" @click="page -= 1">{{ t('app.bookings.prev') }}</BaseButton>
      <p class="text-fg-subtle text-sm">
        {{ t('app.bookings.page') }} <span data-numeric>{{ page }}</span> {{ t('app.bookings.of') }}
        <span data-numeric>{{ pageCount }}</span>
      </p>
      <BaseButton size="sm" :disabled="page === pageCount" @click="page += 1">{{ t('app.bookings.next') }}</BaseButton>
    </nav>
  </div>
</template>
