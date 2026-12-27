<script setup>
import { computed } from 'vue'
import {
  ArrowLeft,
  CalendarCheck,
  Copy,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { useBookingsStore } from '@/stores/bookings'
import { useGuardStore } from '@/stores/guard'
import { useAuthStore } from '@/stores/auth'
import { resources } from '@/data/catalog'
import { business } from '@/data/business'
import { useBookingMove } from '@/composables/useBookingMove'
import { ATTENTION } from '@/lib/status'
import { clone } from '@/lib/clone'
import { money, relativeDay, relativeDayTime, time } from '@/lib/format'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import SkeletonBlock from '@/components/ui/SkeletonBlock.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import ResourceDay from '@/components/booking/ResourceDay.vue'
import { t } from '@/i18n'

/**
 * The working surface, read in the order the morning asks it:
 *   how does today look (the numbers) → who is where, when (the day, one
 *   column per person) → what needs me, and what is next (the side).
 * A business with no bookings yet is shown the one thing that brings them:
 * its own booking link.
 */
const emit = defineEmits(['openBooking', 'createAt'])
const store = useBookingsStore()
const guard = useGuardStore()
const auth = useAuthStore()
const { move } = useBookingMove()

const team = computed(() => resources.filter((r) => r.isActive))
const live = computed(() =>
  store.today.filter((b) => b.status !== 'cancelled' && b.status !== 'no_show'),
)
const attention = computed(() => store.attention)
const next = computed(() => store.upcoming.slice(0, 4))
/**
 * The next few, with the day said where it changes: late in the afternoon the
 * list runs into tomorrow, and "9:30" under "4:30" read as a time already past.
 */
const nextRows = computed(() =>
  next.value.map((b, i) => {
    const day = relativeDay(b.startAt)
    const prev = i ? relativeDay(next.value[i - 1].startAt) : t('app.today.todayWord')
    return { b, day: day !== prev ? day : null }
  }),
)
const occupancy = computed(() => store.occupancyToday)

const KPIS = computed(() => [
  { label: t('app.today.kpiToday'), value: live.value.length },
  {
    label: t('app.today.kpiConfirmed'),
    value: live.value.filter((b) => b.status === 'confirmed' || b.status === 'completed').length,
  },
  {
    label: t('app.today.kpiPending'),
    value: live.value.filter((b) => b.status === 'pending').length,
    warn: true,
  },
  // On a phone four numbers are enough; the rest wait for a wider screen.
  { label: t('app.today.kpiOccupancy'), value: `${Math.round(occupancy.value.ratio * 100)}%`, wide: true },
  { label: t('app.today.kpiExpected'), value: money(live.value.reduce((s, b) => s + b.priceMinor, 0)) },
])

/**
 * Close a booking whose time has passed. The guard learns only from closed
 * bookings, so this one tap is what keeps its risk scores honest.
 */
function close(booking, status) {
  const before = clone(booking)
  store.setStatus(booking.id, status)
  const name = store.hydrate(booking).customer?.name ?? ''
  toast.success(status === 'completed' ? t('app.today.arrivedToast', { name }) : t('app.today.noShowToast', { name }), {
    action: { label: t('app.today.undo'), onClick: () => store.restore(before) },
  })
}

const protectedTotal = computed(() => guard.protectedRevenue?.total ?? 0)

/* the link, for a business still waiting on its first bookings */
const isNew = computed(() => store.loaded && store.items.length === 0)
const url = computed(() => `${window.location.origin}/b/${auth.user?.orgSlug || business.slug}`)
async function copyLink() {
  try {
    await navigator.clipboard.writeText(url.value)
    toast.success(t('app.today.linkCopied'))
  } catch {
    toast.error(t('app.today.copyFailed'))
  }
}
const shareUrl = computed(
  () =>
    `https://wa.me/?text=${encodeURIComponent(t('app.today.whatsappText', { name: business.name, url: url.value }))}`,
)
</script>

<template>
  <div class="w-full p-4 lg:p-6 2xl:px-8">
    <div v-if="store.isLoading && !store.loaded" class="space-y-4">
      <SkeletonBlock variant="card" :count="1" />
      <SkeletonBlock variant="row" :count="5" />
    </div>

    <div v-else-if="store.error" class="surface">
      <EmptyState
        variant="error"
        :icon="TriangleAlert"
        :title="t('app.today.loadFailed')"
        :description="store.error"
      >
        <template #action>
          <BaseButton variant="primary" :icon="RefreshCw" @click="store.load(true)">
            {{ t('app.today.retry') }}
          </BaseButton>
        </template>
      </EmptyState>
    </div>

    <!-- a business with nothing yet: the link is the next step -->
    <div v-else-if="isNew" class="surface mx-auto max-w-2xl p-8 text-center sm:p-12">
      <span
        class="bg-surface-sunken text-fg mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full"
      >
        <CalendarCheck class="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 class="font-display text-fg mb-2 text-xl font-bold">{{ t('app.today.emptyTitle') }}</h2>
      <p class="text-fg-muted mb-6">
        {{ t('app.today.emptyText') }}
      </p>
      <div
        class="border-border bg-surface-sunken mx-auto mb-4 flex max-w-md items-center gap-2 rounded-[var(--radius-md)] border p-1.5 ps-3"
      >
        <span class="text-fg min-w-0 flex-1 truncate text-start text-sm font-semibold" dir="ltr">{{
          url.replace(/^https?:\/\//, '')
        }}</span>
        <button
          type="button"
          class="bg-surface text-fg hover:bg-surface-hover flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-semibold"
          @click="copyLink"
        >
          <Copy class="h-4 w-4" aria-hidden="true" /> {{ t('app.today.copy') }}
        </button>
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <a
          :href="shareUrl"
          target="_blank"
          rel="noopener"
          class="border-border bg-surface text-fg hover:bg-surface-hover flex items-center gap-2 rounded-[var(--radius-md)] border px-4 py-2.5 text-sm font-bold"
        >
          <MessageCircle class="h-4 w-4" aria-hidden="true" /> {{ t('app.today.whatsapp') }}
        </a>
        <BaseButton variant="primary" @click="emit('createAt', null)">{{ t('app.today.addFirst') }}</BaseButton>
      </div>
    </div>

    <template v-else>
      <!-- the numbers -->
      <dl class="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <div
          v-for="k in KPIS"
          :key="k.label"
          class="border-border bg-surface rounded-[var(--radius-lg)] border px-4 py-3"
          :class="k.wide && 'hidden sm:block'"
        >
          <dt class="text-fg-subtle text-xs">{{ k.label }}</dt>
          <dd
            class="font-display mt-0.5 text-xl font-bold"
            :class="k.warn && k.value ? 'text-warning-700' : 'text-fg'"
            data-numeric
          >
            {{ k.value }}
          </dd>
        </div>
        <RouterLink
          to="/app/guard"
          class="border-border bg-surface hover:border-border-strong hidden rounded-[var(--radius-lg)] border px-4 py-3 transition-colors sm:block"
        >
          <dt class="text-fg-subtle flex items-center gap-1 text-xs">
            <ShieldCheck class="text-primary-fg h-3.5 w-3.5" aria-hidden="true" /> {{ t('app.today.protected') }}
          </dt>
          <dd class="font-display text-fg mt-0.5 text-xl font-bold" data-numeric>
            {{ money(protectedTotal) }}
          </dd>
        </RouterLink>
      </dl>

      <div class="grid gap-5 xl:grid-cols-[1fr_22rem]">
        <!-- the day, one column per person -->
        <section class="surface min-w-0 overflow-hidden" aria-labelledby="day-h">
          <header class="border-border flex items-center justify-between border-b px-4 py-3">
            <h2 id="day-h" class="text-fg text-sm font-bold">{{ t('app.today.schedule') }}</h2>
            <RouterLink
              to="/app/calendar"
              class="text-fg-subtle hover:text-fg flex items-center gap-1 text-xs font-semibold"
            >
              {{ t('app.today.fullCalendar') }} <ArrowLeft class="h-3.5 w-3.5 ltr:rotate-180" aria-hidden="true" />
            </RouterLink>
          </header>
          <ResourceDay
            :date="store.currentDay()"
            :resources="team"
            :scale="1.1"
            @open="emit('openBooking', $event)"
            @create="emit('createAt', $event)"
            @move="move"
          />
        </section>

        <!-- what needs me, and what is next. On a phone it comes before the
             day, since it is what the morning has to act on. -->
        <div class="order-first min-w-0 space-y-5 xl:order-none" data-today-side>
          <section class="surface overflow-hidden" aria-labelledby="att-h">
            <header class="border-border flex items-center justify-between border-b px-4 py-3">
              <h2 id="att-h" class="text-fg flex items-center gap-2 text-sm font-bold">
                {{ t('app.today.needsAction') }}
                <span
                  v-if="attention.length"
                  class="bg-warning-100 text-warning-700 rounded-full px-2 py-0.5 text-xs"
                  data-numeric
                  >{{ attention.length }}</span
                >
              </h2>
              <RouterLink
                v-if="attention.length > 5"
                to="/app/bookings?filter=attention"
                class="text-fg-subtle hover:text-fg text-xs font-semibold"
                >{{ t('app.today.seeAll') }}</RouterLink
              >
            </header>
            <p v-if="!attention.length" class="text-fg-subtle px-4 py-6 text-center text-sm">
              {{ t('app.today.nothingWaiting') }}
            </p>
            <ul v-else class="divide-border divide-y">
              <li
                v-for="item in attention.slice(0, 5)"
                :key="item.booking.id + item.reason"
                class="hover:bg-surface-hover flex items-center gap-2 pe-3 transition-colors"
              >
                <button
                  type="button"
                  class="flex min-w-0 flex-1 items-start gap-3 py-3 ps-4 text-start"
                  @click="emit('openBooking', item.booking.id)"
                >
                  <component
                    :is="ATTENTION[item.reason].icon"
                    class="mt-0.5 h-4 w-4 shrink-0"
                    :class="
                      ATTENTION[item.reason].tone === 'danger'
                        ? 'text-danger-700'
                        : 'text-warning-700'
                    "
                    aria-hidden="true"
                  />
                  <span class="min-w-0 flex-1">
                    <span class="text-fg block truncate text-sm font-semibold">{{
                      store.hydrate(item.booking).customer?.name
                    }}</span>
                    <span class="text-fg-subtle block truncate text-xs"
                      >{{ ATTENTION[item.reason].label }} ·
                      {{ relativeDayTime(item.booking.startAt) }}</span
                    >
                  </span>
                </button>

                <!-- the answer, without opening anything -->
                <div
                  v-if="item.reason === 'overdue_completion'"
                  class="flex shrink-0 gap-1"
                  role="group"
                  :aria-label="t('app.today.attendanceOf', { name: store.hydrate(item.booking).customer?.name ?? '' })"
                >
                  <button
                    type="button"
                    class="border-border text-success-700 hover:bg-success-50 rounded-[var(--radius-sm)] border px-2 py-1 text-xs font-semibold"
                    @click="close(item.booking, 'completed')"
                  >
                    {{ t('app.today.arrived') }}
                  </button>
                  <button
                    type="button"
                    class="border-border text-danger-700 hover:bg-danger-50 rounded-[var(--radius-sm)] border px-2 py-1 text-xs font-semibold"
                    @click="close(item.booking, 'no_show')"
                  >
                    {{ t('app.today.noShow') }}
                  </button>
                </div>
                <button
                  v-else-if="item.reason === 'unacknowledged'"
                  type="button"
                  class="border-border text-fg hover:bg-surface shrink-0 rounded-[var(--radius-sm)] border px-2 py-1 text-xs font-semibold"
                  @click="store.acknowledge(item.booking.id)"
                >
                  {{ t('app.today.acknowledge') }}
                </button>
              </li>
            </ul>
          </section>

          <section class="surface overflow-hidden" aria-labelledby="next-h">
            <header class="border-border border-b px-4 py-3">
              <h2 id="next-h" class="text-fg text-sm font-bold">{{ t('app.today.next') }}</h2>
            </header>
            <p v-if="!next.length" class="text-fg-subtle px-4 py-6 text-center text-sm">
              {{ t('app.today.noUpcoming') }}
            </p>
            <ul v-else class="divide-border divide-y">
              <li v-for="{ b, day } in nextRows" :key="b.id">
                <p
                  v-if="day"
                  class="bg-surface-sunken text-fg-muted px-4 py-1.5 text-xs font-semibold"
                >
                  {{ day }}
                </p>
                <button
                  type="button"
                  class="hover:bg-surface-hover flex w-full items-center gap-3 px-4 py-3 text-start transition-colors"
                  @click="emit('openBooking', b.id)"
                >
                  <time
                    :datetime="b.startAt"
                    class="text-fg w-16 shrink-0 text-sm font-bold whitespace-nowrap"
                    data-numeric
                    >{{ time(b.startAt) }}</time
                  >
                  <span class="min-w-0 flex-1">
                    <span class="text-fg block truncate text-sm">{{
                      store.hydrate(b).customer?.name
                    }}</span>
                    <span class="text-fg-subtle block truncate text-xs"
                      >{{ store.hydrate(b).service?.name }} ·
                      {{ store.hydrate(b).resource?.name }}</span
                    >
                  </span>
                  <!-- only a pending one says so in words; it is the one to chase -->
                  <StatusBadge :status="b.status" size="sm" :icon-only="b.status !== 'pending'" />
                </button>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>
