<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { subDays, startOfDay } from 'date-fns'
import {
  BarChart3,
  CalendarRange,
  CircleSlash,
  Clock4,
  TrendingUp,
  UserX,
  Wallet,
} from 'lucide-vue-next'
import BaseTabs from '@/components/ui/BaseTabs.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SkeletonBlock from '@/components/ui/SkeletonBlock.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import KpiCard from '@/components/analytics/KpiCard.vue'
import BaseChart from '@/components/analytics/BaseChart.vue'
import DemandHeatmap from '@/components/analytics/DemandHeatmap.vue'
import { useBookingsStore } from '@/stores/bookings'
import { schedule, resourceById, serviceById } from '@/data/catalog'
import { weekSpan } from '@/lib/hours'
import { initialOf } from '@/data/business'
import { chartColors } from '@/composables/useChartTheme'
import { duration, money } from '@/lib/format'
import {
  byChannel,
  byResource,
  byStatus,
  computeKpis,
  dailySeries,
  demandHeatmap,
  topServices,
} from '@/lib/analytics'
import { dir, isAr, t, tm } from '@/i18n'

// Axes and tooltips follow the page: the value axis sits on the reading side.
const START = isAr ? 'right' : 'left'
const END = isAr ? 'left' : 'right'
const TOOLTIP = { rtl: isAr, textDirection: dir }

/**
 * The operational read-out. TodayView answers "what do I do now"; this
 * answers "how is the business doing", which is a different question and
 * deserves a different screen rather than a row of tiles bolted onto Today.
 *
 * Every figure is derived in src/lib/analytics.ts from bookings already in
 * the store. Nothing here is invented, which is also why there is no
 * "vs. last period" delta — the range is user-chosen, so the comparison
 * period would be arbitrary.
 */
const store = useBookingsStore()
const route = useRoute()
const router = useRouter()

const RANGES = [
  { value: '7', label: t('app.analytics.range7') },
  { value: '30', label: t('app.analytics.range30') },
  { value: '90', label: t('app.analytics.range90') },
]

const days = ref(String(route.query.range ?? '30'))
watch(days, (v) => router.replace({ query: { ...route.query, range: v } }))

const range = computed(() => {
  const n = Number(days.value) || 30
  return { from: startOfDay(subDays(new Date(), n - 1)), to: new Date() }
})

onMounted(() => store.load())

const kpis = computed(() => computeKpis(store.items, range.value, schedule))
const series = computed(() => dailySeries(store.items, range.value))
const channels = computed(() => byChannel(store.items, range.value))
const statuses = computed(() => byStatus(store.items, range.value))
const services = computed(() => topServices(store.items, range.value))
/** Per person on the team, with each one's share of the period's revenue. */
const team = computed(() => {
  const rows = byResource(store.items, range.value)
  const total = rows.reduce((s, r) => s + r.revenueMinor, 0) || 1
  return rows.map((r) => ({
    ...r,
    resource: resourceById(r.resourceId),
    share: r.revenueMinor / total,
  }))
})

// The rows follow the business's own hours, late nights included.
const span = computed(() => weekSpan(schedule) ?? { fromHour: 8, toHour: 20 })
const FROM_HOUR = computed(() => span.value.fromHour)
const TO_HOUR = computed(() => span.value.toHour)
const heatmap = computed(() =>
  demandHeatmap(store.items, range.value, FROM_HOUR.value, TO_HOUR.value, schedule),
)

const pct = (n) => `${Math.round(n * 100)}%`

/* --------------------------------------------------------------- charts */

const revenueChart = computed(() => {
  const c = chartColors()
  return {
    type: 'line',
    data: {
      labels: series.value.map((p) => p.label),
      datasets: [
        {
          label: t('app.analytics.revenueSeries'),
          data: series.value.map((p) => p.revenueMinor / 100),
          borderColor: c.primary,
          backgroundColor: c.primarySoft,
          fill: true,
          tension: 0.35,
          pointRadius: 0,
          pointHoverRadius: 4,
          yAxisID: 'y',
        },
        {
          label: t('app.analytics.bookingsSeries'),
          data: series.value.map((p) => p.bookings),
          borderColor: c.accent,
          borderDash: [4, 4],
          tension: 0.35,
          pointRadius: 0,
          pointHoverRadius: 4,
          yAxisID: 'y1',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } },
        y: { position: START, grid: { color: c.grid }, beginAtZero: true },
        // Counts and money on one chart need separate scales, or the smaller
        // series flattens against the axis of the larger one.
        y1: { position: END, grid: { display: false }, beginAtZero: true },
      },
      plugins: { legend: { display: false }, tooltip: TOOLTIP },
    },
  }
})

const CHANNEL_LABELS = tm('app.analytics.channels')

/** The channels as a legend in words: each colour, its name, its count and share. */
const channelLegend = computed(() => {
  const c = chartColors()
  const colors = [c.primary, c.accent, c.info]
  const entries = Object.entries(channels.value)
  const total = entries.reduce((s, [, n]) => s + n, 0) || 1
  return entries.map(([k, n], i) => ({
    key: k,
    label: CHANNEL_LABELS[k],
    count: n,
    share: pct(n / total),
    color: colors[i],
  }))
})
const lineColors = computed(() => {
  const c = chartColors()
  return { revenue: c.primary, bookings: c.accent }
})

const channelChart = computed(() => {
  const c = chartColors()
  return {
    type: 'doughnut',
    data: {
      labels: Object.keys(channels.value).map((k) => CHANNEL_LABELS[k]),
      datasets: [
        {
          data: Object.values(channels.value),
          backgroundColor: [c.primary, c.accent, c.info],
          borderWidth: 2,
          borderColor: c.surface,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      // The legend is drawn beside the ring in HTML, with counts and shares.
      plugins: { legend: { display: false }, tooltip: TOOLTIP },
    },
  }
})

const STATUS_LABELS = tm('app.analytics.statuses')

const statusChart = computed(() => {
  const c = chartColors()
  return {
    type: 'bar',
    data: {
      labels: Object.keys(statuses.value).map((k) => STATUS_LABELS[k]),
      datasets: [
        {
          data: Object.values(statuses.value),
          backgroundColor: [c.warning, c.info, c.success, c.muted, c.danger],
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { display: false } },
        y: { position: START, grid: { color: c.grid }, beginAtZero: true },
      },
      plugins: { legend: { display: false }, tooltip: TOOLTIP },
    },
  }
})

const servicesChart = computed(() => {
  const c = chartColors()
  return {
    type: 'bar',
    data: {
      labels: services.value.map((s) => serviceById(s.serviceId)?.name ?? s.serviceId),
      datasets: [
        {
          data: services.value.map((s) => s.revenueMinor / 100),
          backgroundColor: c.primary,
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: c.grid }, beginAtZero: true },
        y: { grid: { display: false } },
      },
      plugins: { legend: { display: false }, tooltip: TOOLTIP },
    },
  }
})

const summary = computed(
  () =>
    t('app.analytics.summary', {
      count: kpis.value.bookingCount,
      days: days.value,
      occupancy: pct(kpis.value.occupancy),
      collected: money(kpis.value.revenueCollected),
    }),
)
</script>

<template>
  <div class="w-full space-y-6 p-4 lg:p-6 2xl:px-8">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-fg-subtle text-[13px]">{{ t('app.analytics.intro') }}</p>
      </div>
      <BaseTabs v-model="days" :items="[...RANGES]" :label="t('app.analytics.rangeLabel')" size="sm" />
    </header>

    <ErrorState v-if="store.error" :message="store.error" @retry="store.load(true)" />

    <div v-else-if="store.isLoading && !store.loaded" class="space-y-4">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <SkeletonBlock v-for="n in 6" :key="n" variant="card" />
      </div>
    </div>

    <EmptyState
      v-else-if="kpis.bookingCount === 0"
      :icon="CalendarRange"
      variant="no-results"
      :title="t('app.analytics.emptyTitle')"
      :description="t('app.analytics.emptyText')"
    />

    <template v-else>
      <p class="sr-only">{{ summary }}</p>

      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          :label="t('app.analytics.occupancy')"
          :value="pct(kpis.occupancy)"
          :hint="t('app.analytics.occupancyHint')"
          :icon="TrendingUp"
        />
        <KpiCard
          :label="t('app.analytics.collected')"
          :value="money(kpis.revenueCollected)"
          :hint="t('app.analytics.collectedHint')"
          :icon="Wallet"
          tone="success"
        />
        <KpiCard
          :label="t('app.analytics.outstanding')"
          :value="money(kpis.revenueOutstanding)"
          :hint="t('app.analytics.outstandingHint')"
          :icon="Clock4"
          tone="warning"
        />
        <KpiCard
          :label="t('app.analytics.noShowRate')"
          :value="pct(kpis.noShowRate)"
          :hint="t('app.analytics.noShowHint')"
          :icon="UserX"
          :tone="kpis.noShowRate > 0.15 ? 'danger' : 'neutral'"
        />
        <KpiCard
          :label="t('app.analytics.cancelRate')"
          :value="pct(kpis.cancellationRate)"
          :hint="t('app.analytics.cancelHint')"
          :icon="CircleSlash"
        />
        <KpiCard
          :label="t('app.analytics.leadTime')"
          :value="t('app.analytics.hours', { n: Math.round(kpis.medianLeadHours) })"
          :hint="t('app.analytics.leadHint')"
          :icon="BarChart3"
        />
      </div>

      <section class="surface p-4">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 class="type-h3 text-fg">{{ t('app.analytics.revenueTitle') }}</h2>
          <ul class="text-fg-muted flex flex-wrap gap-4 text-xs" data-legend="revenue">
            <li class="flex items-center gap-1.5">
              <span
                class="h-0.5 w-5 rounded-full"
                :style="{ background: lineColors.revenue }"
                aria-hidden="true"
              />
              {{ t('app.analytics.revenueSeries') }}
            </li>
            <li class="flex items-center gap-1.5">
              <span
                class="w-5 border-t-2 border-dashed"
                :style="{ borderColor: lineColors.bookings }"
                aria-hidden="true"
              />
              {{ t('app.analytics.bookingsSeries') }}
            </li>
          </ul>
        </div>
        <BaseChart
          :config="revenueChart"
          :height="280"
          :summary="t('app.analytics.revenueSummary')"
        />
      </section>

      <div class="grid gap-4 lg:grid-cols-2">
        <section class="surface p-4">
          <h2 class="type-h3 text-fg mb-4">{{ t('app.analytics.channelsTitle') }}</h2>
          <div class="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
            <BaseChart
              :config="channelChart"
              :height="220"
              :summary="t('app.analytics.channelsSummary', channels)"
            />
            <ul class="space-y-2.5 text-sm" data-legend="channels">
              <li v-for="l in channelLegend" :key="l.key" class="flex items-center gap-2.5">
                <span
                  class="h-2.5 w-2.5 shrink-0 rounded-full"
                  :style="{ background: l.color }"
                  aria-hidden="true"
                />
                <span class="text-fg min-w-16">{{ l.label }}</span>
                <span class="text-fg font-semibold" data-numeric>{{ l.count }}</span>
                <span class="text-fg-subtle text-xs" data-numeric>{{ l.share }}</span>
              </li>
            </ul>
          </div>
        </section>

        <section class="surface p-4">
          <h2 class="type-h3 text-fg mb-4">{{ t('app.analytics.statusTitle') }}</h2>
          <BaseChart
            :config="statusChart"
            :height="240"
            :summary="t('app.analytics.statusSummary', statuses)"
          />
        </section>
      </div>

      <section class="surface p-4">
        <h2 class="type-h3 text-fg mb-1">{{ t('app.analytics.demandTitle') }}</h2>
        <p class="text-fg-subtle mb-4 text-[13px]">
          {{ t('app.analytics.demandText') }}
        </p>
        <DemandHeatmap :cells="heatmap" :from-hour="FROM_HOUR" :to-hour="TO_HOUR" />
      </section>

      <div class="grid gap-4 xl:grid-cols-2">
        <section class="surface overflow-hidden" aria-labelledby="team-h">
          <header class="border-border border-b px-4 py-3">
            <h2 id="team-h" class="type-h3 text-fg">{{ t('app.analytics.teamTitle') }}</h2>
            <p class="text-fg-subtle text-[13px]">{{ t('app.analytics.teamText') }}</p>
          </header>
          <table class="w-full text-sm">
            <thead>
              <tr class="border-border text-fg-subtle border-b text-xs">
                <th scope="col" class="px-4 py-2 text-start font-semibold">{{ t('app.analytics.colPerson') }}</th>
                <th scope="col" class="px-4 py-2 text-end font-semibold">{{ t('app.analytics.colBookings') }}</th>
                <th scope="col" class="px-4 py-2 text-end font-semibold">{{ t('app.analytics.colBooked') }}</th>
                <th scope="col" class="px-4 py-2 text-end font-semibold">{{ t('app.analytics.colNoShow') }}</th>
                <th scope="col" class="px-4 py-2 text-start font-semibold">{{ t('app.analytics.colRevenue') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="r in team"
                :key="r.resourceId"
                class="border-border border-b last:border-b-0"
              >
                <td class="px-4 py-3">
                  <span class="flex items-center gap-2.5">
                    <span
                      class="bg-surface-sunken text-fg grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold"
                      aria-hidden="true"
                      >{{ initialOf(r.resource?.name) }}</span
                    >
                    <span class="min-w-0">
                      <span class="text-fg block truncate font-semibold">{{
                        r.resource?.name ?? t('app.analytics.deleted')
                      }}</span>
                      <span v-if="r.resource?.role" class="text-fg-subtle block truncate text-xs">{{
                        r.resource.role
                      }}</span>
                    </span>
                  </span>
                </td>
                <td class="text-fg px-4 py-3 text-end font-semibold" data-numeric>{{ r.count }}</td>
                <td class="text-fg-muted px-4 py-3 text-end whitespace-nowrap">
                  {{ duration(Math.round(r.bookedMin)) }}
                </td>
                <td
                  class="px-4 py-3 text-end"
                  :class="r.noShowRate > 0.15 ? 'text-danger-700 font-semibold' : 'text-fg-muted'"
                  data-numeric
                >
                  {{ pct(r.noShowRate) }}
                </td>
                <td class="w-[38%] px-4 py-3">
                  <span class="text-fg block text-xs font-semibold" data-numeric>{{
                    money(r.revenueMinor)
                  }}</span>
                  <span class="bg-surface-sunken mt-1 block h-1.5 overflow-hidden rounded-full">
                    <span
                      class="bg-fg block h-full rounded-full"
                      :style="{ width: `${Math.round(r.share * 100)}%` }"
                    />
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section class="surface p-4">
          <h2 class="type-h3 text-fg mb-4">{{ t('app.analytics.servicesTitle') }}</h2>
          <BaseChart
            :config="servicesChart"
            :height="Math.max(160, services.length * 52)"
            :summary="t('app.analytics.servicesSummary')"
          />
        </section>
      </div>
    </template>
  </div>
</template>
