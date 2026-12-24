<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  Building2,
  Clock,
  Copy,
  ExternalLink,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  CreditCard,
  Pencil,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { businessHours, resources, services } from '@/data/catalog'
import { business, initialOf } from '@/data/business'
import { duration, money } from '@/lib/format'
import { SERVICE_ICON_KEYS, SERVICE_ICON_LABELS, iconFor } from '@/lib/icons'
import { isDemoBackend, repository } from '@/data/repository'
import { useBookingsStore } from '@/stores/bookings'
import { useCustomersStore } from '@/stores/customers'
import { useSettingsStore } from '@/stores/settings'
import { useAuthStore } from '@/stores/auth'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseTabs from '@/components/ui/BaseTabs.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import SpecialPeriodsPanel from '@/components/settings/SpecialPeriodsPanel.vue'
import PrayerPanel from '@/components/settings/PrayerPanel.vue'
import PlanPanel from '@/components/settings/PlanPanel.vue'
import { DURATIONS } from '@/data/businessTemplates'
import { useSubscriptionStore } from '@/stores/subscription'
import GuardPolicyForm from '@/components/guard/GuardPolicyForm.vue'
import { useRoute, useRouter } from 'vue-router'
import { t, tm } from '@/i18n'

/**
 * The configuration the availability engine reads. This screen used to render
 * it read-only, which made the product look like a demo of someone else's
 * data — an operator could not change their own opening hours.
 *
 * Edits go through the settings store so they persist and stay one source of
 * truth with everything importing from data/catalog.
 */
const bookings = useBookingsStore()
const customers = useCustomersStore()
const settings = useSettingsStore()
const sub = useSubscriptionStore()
const router = useRouter()

/**
 * Seats are what the plans are priced on. At the limit, adding someone (or
 * switching someone back on) offers the upgrade instead of a form that the
 * server would refuse after it was filled in.
 */
function withinSeats(action) {
  const active = resources.filter((r) => r.isActive).length
  if (sub.canAddStaff(active)) return action()
  toast(t('settings.seats.limit', { n: sub.plan.staff }), {
    description: t('settings.seats.hint'),
    action: { label: t('settings.seats.plans'), onClick: () => router.push('/app/settings?tab=plan') },
  })
}
const addStaff = () => withinSeats(() => (editingResource.value = settings.newResource()))
const toggleStaff = (r) =>
  r.isActive ? settings.toggleResource(r.id) : withinSeats(() => settings.toggleResource(r.id))
const auth = useAuthStore()

const WEEKDAYS = tm('settings.weekdays')

const TABS = [
  { value: 'business', icon: Building2 },
  { value: 'services', icon: Sparkles },
  { value: 'resources', icon: Users },
  { value: 'hours', icon: Clock },
  { value: 'guard', icon: ShieldCheck },
  { value: 'plan', icon: CreditCard },
  { value: 'account', icon: UserRound },
].map((x) => ({ ...x, ...tm(`settings.tabs.${x.value}`) }))
// Deep-linkable: the guard screen links straight to its policy.
const route = useRoute()
const tab = ref(TABS.some((t) => t.value === route.query.tab) ? route.query.tab : 'business')

onMounted(() => settings.load())

/* -------------------------------------------------------------- services */

const editing = ref(null)
const isNew = ref(false)

function editService(id) {
  const s = services.find((x) => x.id === id)
  if (!s) return
  isNew.value = false
  editing.value = {
    id: s.id,
    name: s.name,
    // Carried through, or saving a service used to erase its category.
    category: s.category ?? '',
    description: s.description,
    durationMin: s.durationMin,
    durationOptions: [...(s.durationOptions ?? [])],
    bufferMin: s.bufferMin,
    priceMinor: s.priceMinor,
    peakFrom: s.peakFrom ?? null,
    peakPriceMinor: s.peakPriceMinor ?? null,
    capacity: s.capacity ?? 1,
    sessions: (s.sessions ?? []).map((x) => ({ ...x })),
    resourceIds: [...s.resourceIds],
    iconKey: settings.iconKeyOf(s.id),
    isActive: s.isActive,
  }
}

function addService() {
  isNew.value = true
  editing.value = { ...settings.newService(), category: services[0]?.category ?? '' }
}

// BaseInput speaks strings; these adapt the numeric fields, and clamp on the
// way in so a blank or negative entry cannot reach the model.
function numberField(key, min) {
  return computed({
    get: () => String(editing.value?.[key] ?? ''),
    set: (v) => {
      if (editing.value) editing.value[key] = Math.max(min, Math.round(Number(v)) || min)
    },
  })
}

const durationInput = numberField('durationMin', 5)
const bufferInput = numberField('bufferMin', 0)

/** Price is entered in riyals; the model stores halalas everywhere. */
const priceMajor = computed({
  get: () => String((editing.value?.priceMinor ?? 0) / 100),
  set: (v) => {
    if (editing.value) editing.value.priceMinor = Math.max(0, Math.round(Number(v) * 100) || 0)
  },
})

/**
 * Lengths a customer may choose (a court for 60, 90 or 120). The default
 * length is always one of them; with one length there is nothing to choose.
 */
function toggleLength(d) {
  const list = new Set(editing.value.durationOptions ?? [])
  if (d === editing.value.durationMin) return
  list.has(d) ? list.delete(d) : list.add(d)
  editing.value.durationOptions = [...list].sort((a, b) => a - b)
}
/** A dearer price from an hour of the evening on; blank is no peak. */
const peakOn = computed({
  get: () => !!editing.value?.peakFrom,
  set: (on) => {
    if (!editing.value) return
    editing.value.peakFrom = on ? '17:00' : null
    editing.value.peakPriceMinor = on ? editing.value.priceMinor : null
  },
})
const peakMajor = computed({
  get: () => String((editing.value?.peakPriceMinor ?? 0) / 100),
  set: (v) => {
    if (editing.value) editing.value.peakPriceMinor = Math.max(0, Math.round(Number(v) * 100) || 0)
  },
})

/**
 * A class: several seats at set weekly times. Off is a one-to-one service
 * (capacity 1, no sessions).
 */
const groupOn = computed({
  get: () => (editing.value?.capacity ?? 1) > 1,
  set: (on) => {
    if (!editing.value) return
    editing.value.capacity = on ? 10 : 1
    editing.value.sessions = on
      ? [
          {
            weekday: 0,
            time: '18:00',
            resourceId: editing.value.resourceIds[0] ?? resources[0]?.id,
          },
        ]
      : []
  },
})
const capacityInput = numberField('capacity', 2)
function addSession() {
  const last = editing.value.sessions.at(-1)
  editing.value.sessions.push({
    weekday: last ? (last.weekday + 2) % 7 : 0,
    time: last?.time ?? '18:00',
    resourceId: last?.resourceId ?? editing.value.resourceIds[0] ?? resources[0]?.id,
  })
}

const canSaveService = computed(
  () =>
    !!editing.value &&
    editing.value.name.trim().length > 1 &&
    editing.value.durationMin > 0 &&
    editing.value.resourceIds.length > 0,
)

function commitService() {
  if (!editing.value || !canSaveService.value) return
  settings.saveService({
    ...editing.value,
    name: editing.value.name.trim(),
    category: editing.value.category?.trim() || null,
  })
  toast.success(isNew.value ? t('settings.services.added') : t('settings.services.saved'))
  editing.value = null
}

function toggleResourceOn(row, resourceId) {
  const i = row.resourceIds.indexOf(resourceId)
  if (i === -1) row.resourceIds.push(resourceId)
  else row.resourceIds.splice(i, 1)
}

/** Categories already in use, offered while typing a new one. */
const categories = computed(() => [...new Set(services.map((s) => s.category).filter(Boolean))])
/** The services list, the way the booking page groups it. */
const serviceGroups = computed(() =>
  [...new Set(services.map((s) => s.category || t('settings.services.uncategorised')))].map((c) => ({
    name: c,
    items: services.filter((s) => (s.category || t('settings.services.uncategorised')) === c),
  })),
)

/* -------------------------------------------------------------- business */

const profile = ref({ name: '', category: '', address: '' })
function startProfile() {
  profile.value = { name: business.name, category: business.category, address: business.address }
}
startProfile()
const profileDirty = computed(
  () =>
    profile.value.name !== business.name ||
    profile.value.category !== business.category ||
    profile.value.address !== business.address,
)
function commitProfile() {
  if (profile.value.name.trim().length < 2) return toast.error(t('settings.business.nameMissing'))
  settings.saveBusiness({
    name: profile.value.name.trim(),
    category: profile.value.category.trim(),
    address: profile.value.address.trim(),
  })
  toast.success(t('settings.business.saved'))
}
const slug = computed(() => auth.user?.orgSlug || business.slug)
const bookingUrl = computed(() => `${window.location.origin}/b/${slug.value}`)
const bookingUrlShort = computed(() => bookingUrl.value.replace(/^https?:[/][/]/, ''))
async function copyLink() {
  try {
    await navigator.clipboard.writeText(bookingUrl.value)
    toast.success(t('settings.business.copied'))
  } catch {
    toast.error(t('settings.business.copyFailed'))
  }
}

/* ----------------------------------------------------------------- hours */

const draftHours = ref([])
const hoursDirty = computed(
  () => JSON.stringify(draftHours.value) !== JSON.stringify(businessHours),
)

function startHours() {
  draftHours.value = businessHours.map((h) => ({ ...h }))
}
startHours()

function commitHours() {
  // A close before the open is a late night (16:00 to 02:00) and fine. The
  // same time twice is not a day at all, and would offer nothing, silently.
  const bad = draftHours.value.find((h) => !h.isClosed && h.close === h.open)
  if (bad) {
    toast.error(t('settings.closeEqualsOpen', { day: WEEKDAYS[bad.weekday] }))
    return
  }
  settings.saveHours(draftHours.value.map((h) => ({ ...h })))
  toast.success(t('settings.hours.saved'))
}

/* ------------------------------------------------------------- resources */

const editingResource = ref(null)

function commitResource() {
  if (!editingResource.value || editingResource.value.name.trim().length < 1) return
  settings.saveResource({
    ...editingResource.value,
    name: editingResource.value.name.trim(),
    role: editingResource.value.role?.trim() || null,
  })
  toast.success(t('settings.saved'))
  editingResource.value = null
}

/* ----------------------------------------------------------------- reset */

const confirmReset = ref(false)

async function resetData() {
  confirmReset.value = false
  await repository.reset()
  await settings.load(true)
  await bookings.load(true)
  await customers.load(true)
  startHours()
  startProfile()
  toast.success(t('settings.account.resetDone'))
}
</script>

<template>
  <div class="w-full p-4 lg:p-6 2xl:px-8">
    <header class="mb-5">
      <p class="text-fg-subtle text-sm">{{ t('settings.intro') }}</p>
    </header>

    <div class="mb-4 overflow-x-auto lg:hidden">
      <BaseTabs v-model="tab" :items="TABS" :label="t('settings.sectionsLabel')" size="sm" />
    </div>

    <div class="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:gap-8">
      <nav class="hidden lg:block" :aria-label="t('settings.sectionsLabel')">
        <ul class="sticky top-20 space-y-0.5">
          <li v-for="item in TABS" :key="item.value">
            <button
              type="button"
              class="flex w-full items-start gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-start transition-colors"
              :class="item.value === tab ? 'bg-surface-sunken' : 'hover:bg-surface-hover'"
              :aria-current="item.value === tab ? 'page' : undefined"
              @click="tab = item.value"
            >
              <component
                :is="item.icon"
                class="mt-0.5 h-4 w-4 shrink-0"
                :class="item.value === tab ? 'text-fg' : 'text-fg-subtle'"
                aria-hidden="true"
              />
              <span>
                <span class="text-fg block text-sm font-semibold">{{ item.label }}</span>
                <span class="text-fg-subtle block text-xs">{{ item.hint }}</span>
              </span>
            </button>
          </li>
        </ul>
      </nav>

      <div class="max-w-4xl min-w-0 space-y-5">
        <ErrorState v-if="settings.error" :message="settings.error" @retry="settings.load(true)" />

        <!-- ------------------------------------------------------- business -->
        <section v-else-if="tab === 'business'" class="space-y-5">
          <div class="surface overflow-hidden">
            <header class="border-border border-b px-4 py-3">
              <h2 class="text-fg text-sm font-bold">{{ t('settings.business.title') }}</h2>
              <p class="text-fg-subtle mt-0.5 text-xs">
                {{ t('settings.business.lede') }}
              </p>
            </header>
            <div class="grid gap-4 p-4 sm:grid-cols-2">
              <BaseInput
                v-model="profile.name"
                :label="t('settings.business.name')"
                required
                class="sm:col-span-2"
              />
              <BaseInput
                v-model="profile.category"
                :label="t('settings.business.category')"
                :placeholder="t('settings.business.categoryPh')"
              />
              <BaseInput
                v-model="profile.address"
                :label="t('settings.business.address')"
                :placeholder="t('settings.business.addressPh')"
              />
            </div>
            <footer
              class="border-border flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3"
            >
              <div class="flex items-center gap-2.5">
                <span
                  class="bg-ink dark:bg-surface-raised dark:ring-border font-display grid h-9 w-9 place-items-center rounded-[9px] text-sm font-bold text-white dark:ring-1"
                  aria-hidden="true"
                  >{{ initialOf(profile.name) }}</span
                >
                <span class="text-fg-subtle text-xs">{{ t('settings.business.markHint') }}</span>
              </div>
              <div class="flex gap-2">
                <BaseButton variant="ghost" :disabled="!profileDirty" @click="startProfile">{{
                  t('settings.undo')
                }}</BaseButton>
                <BaseButton variant="primary" :disabled="!profileDirty" @click="commitProfile">{{
                  t('settings.save')
                }}</BaseButton>
              </div>
            </footer>
          </div>

          <div class="surface p-4">
            <h2 class="text-fg mb-1 text-sm font-bold">{{ t('settings.business.linkTitle') }}</h2>
            <p class="text-fg-subtle mb-3 text-xs">
              {{ t('settings.business.linkLede') }}
            </p>
            <div
              class="border-border bg-surface-sunken flex items-center gap-2 rounded-[var(--radius-md)] border p-1.5 ps-3"
            >
              <span class="text-fg min-w-0 flex-1 truncate text-sm font-semibold" dir="ltr">{{
                bookingUrlShort
              }}</span>
              <button
                type="button"
                class="bg-surface text-fg hover:bg-surface-hover flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-semibold"
                @click="copyLink"
              >
                <Copy class="h-4 w-4" aria-hidden="true" /> {{ t('settings.business.copy') }}
              </button>
              <a
                :href="`/b/${slug}`"
                target="_blank"
                rel="noopener"
                class="bg-surface text-fg hover:bg-surface-hover flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-semibold"
              >
                <ExternalLink class="h-4 w-4" aria-hidden="true" /> {{ t('settings.business.open') }}
              </a>
            </div>
          </div>
        </section>

        <!-- ------------------------------------------------------- services -->
        <section v-else-if="tab === 'services'" class="surface overflow-hidden">
          <header class="border-border flex items-center justify-between border-b px-4 py-3">
            <div>
              <h2 class="text-fg text-sm font-bold">{{ t('settings.services.title') }}</h2>
              <p class="text-fg-subtle mt-0.5 text-xs">
                {{ t('settings.services.lede') }}
              </p>
            </div>
            <BaseButton size="sm" :icon="Plus" @click="addService">{{ t('settings.add') }}</BaseButton>
          </header>

          <div v-for="g in serviceGroups" :key="g.name">
            <p
              v-if="serviceGroups.length > 1"
              class="bg-surface-sunken text-fg-subtle border-border border-b px-4 py-1.5 text-xs font-semibold"
            >
              {{ g.name }}
            </p>
            <ul class="divide-border divide-y">
              <li
                v-for="s in g.items"
                :key="s.id"
                class="group hover:bg-surface-hover flex items-center gap-3 px-4 py-3 transition-colors"
              >
                <component
                  :is="s.icon"
                  class="text-fg-subtle h-5 w-5 shrink-0"
                  aria-hidden="true"
                />
                <!-- the row opens the service; the pencil says so -->
                <button
                  type="button"
                  class="flex min-w-0 flex-1 items-center gap-2 text-start"
                  data-edit-row
                  @click="editService(s.id)"
                >
                  <span class="min-w-0 flex-1">
                    <p
                      class="text-fg truncate text-sm font-semibold"
                      :class="!s.isActive && 'opacity-50'"
                    >
                      {{ s.name }}
                    </p>
                    <p class="text-fg-subtle text-xs">
                      {{ duration(s.durationMin) }} ·
                      {{ t('settings.services.buffer', { d: duration(s.bufferMin) }) }}
                      <span v-if="!s.isActive"> · {{ t('settings.services.off') }}</span>
                    </p>
                  </span>
                  <span class="sr-only">{{ t('settings.edit') }}</span>
                  <Pencil
                    class="text-fg-faint group-hover:text-fg h-3.5 w-3.5 shrink-0 transition-colors"
                    aria-hidden="true"
                  />
                </button>
                <span class="text-fg shrink-0 text-sm font-bold" data-numeric>
                  {{ money(s.priceMinor) }}
                </span>
                <BaseButton size="sm" variant="ghost" @click="settings.toggleService(s.id)">
                  {{ s.isActive ? t('settings.disable') : t('settings.enable') }}
                </BaseButton>
              </li>
            </ul>
          </div>
        </section>

        <!-- ---------------------------------------------------------- hours -->
        <div v-else-if="tab === 'hours'" class="space-y-5">
          <section class="surface overflow-hidden">
            <header class="border-border border-b px-4 py-3">
              <h2 class="text-fg text-sm font-bold">{{ t('settings.hours.title') }}</h2>
              <p class="text-fg-subtle mt-0.5 text-xs">
                {{ t('settings.hours.lede') }}
              </p>
            </header>

            <ul class="divide-border divide-y">
              <li
                v-for="h in draftHours"
                :key="h.weekday"
                class="flex flex-wrap items-center gap-3 px-4 py-2.5"
              >
                <span class="text-fg w-20 shrink-0 text-sm">{{ WEEKDAYS[h.weekday] }}</span>

                <label class="text-fg-muted flex items-center gap-2 text-xs">
                  <input v-model="h.isClosed" type="checkbox" class="accent-primary h-4 w-4" />
                  {{ t('settings.closed') }}
                </label>

                <!-- The pair stays one unit: a row that wraps between a time and its
               dash reads as two broken halves, not as a range. -->
                <div v-if="!h.isClosed" class="ms-auto flex items-center gap-2">
                  <input
                    v-model="h.open"
                    type="time"
                    :aria-label="t('settings.openAria', { day: WEEKDAYS[h.weekday] })"
                    class="border-border bg-surface text-fg focus:border-primary h-9 min-w-0 rounded-[var(--radius-md)] border px-2 text-sm"
                    dir="ltr"
                  />
                  <span class="text-fg-subtle">–</span>
                  <input
                    v-model="h.close"
                    type="time"
                    :aria-label="t('settings.closeAria', { day: WEEKDAYS[h.weekday] })"
                    class="border-border bg-surface text-fg focus:border-primary h-9 min-w-0 rounded-[var(--radius-md)] border px-2 text-sm"
                    dir="ltr"
                  />
                </div>
                <p
                  v-if="!h.isClosed && h.close < h.open"
                  class="text-fg-subtle basis-full text-end text-xs"
                  data-overnight
                >
                  {{ t('settings.hours.overnight') }}
                </p>
              </li>
            </ul>

            <footer class="border-border flex items-center justify-end gap-2 border-t px-4 py-3">
              <BaseButton variant="ghost" :disabled="!hoursDirty" @click="startHours">{{
                t('settings.undo')
              }}</BaseButton>
              <BaseButton variant="primary" :disabled="!hoursDirty" @click="commitHours">
                {{ t('settings.hours.save') }}
              </BaseButton>
            </footer>
          </section>
          <PrayerPanel />
          <SpecialPeriodsPanel />
        </div>

        <!-- ------------------------------------------------------ resources -->
        <section v-else-if="tab === 'resources'" class="surface overflow-hidden">
          <header class="border-border flex items-center justify-between border-b px-4 py-3">
            <div>
              <h2 class="text-fg text-sm font-bold">{{ t('settings.team.title') }}</h2>
              <p class="text-fg-subtle mt-0.5 text-xs">
                {{ t('settings.team.lede') }}
              </p>
            </div>
            <BaseButton size="sm" :icon="Plus" @click="addStaff"> {{ t('settings.add') }} </BaseButton>
          </header>
          <ul class="divide-border divide-y">
            <li
              v-for="r in resources"
              :key="r.id"
              class="group hover:bg-surface-hover flex items-center gap-3 px-4 py-2.5 transition-colors"
            >
              <span
                class="bg-surface-sunken text-fg grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold"
                :class="!r.isActive && 'opacity-50'"
                aria-hidden="true"
                >{{ initialOf(r.name) }}</span
              >
              <button
                type="button"
                class="flex min-w-0 flex-1 items-center gap-2 text-start"
                :class="!r.isActive && 'opacity-50'"
                data-edit-row
                @click="editingResource = { role: '', ...r }"
              >
                <span class="min-w-0 flex-1">
                  <span class="text-fg block text-sm font-semibold">{{ r.name }}</span>
                  <span class="text-fg-subtle block text-xs"
                    >{{ r.kind === 'place' ? t('settings.team.place') : r.role || t('settings.team.noRole')
                    }}<template v-if="!r.isActive"> · {{ t('settings.team.off') }}</template></span
                  >
                </span>
                <span class="sr-only">{{ t('settings.edit') }}</span>
                <Pencil
                  class="text-fg-faint group-hover:text-fg h-3.5 w-3.5 shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </button>
              <BaseButton size="sm" variant="ghost" @click="toggleStaff(r)">
                {{ r.isActive ? t('settings.disable') : t('settings.enable') }}
              </BaseButton>
            </li>
          </ul>
        </section>

        <!-- ---------------------------------------------------------- guard -->
        <GuardPolicyForm v-else-if="tab === 'guard'" />
        <PlanPanel v-else-if="tab === 'plan'" />

        <!-- -------------------------------------------------------- account -->
        <section v-else class="surface p-4">
          <h2 class="text-fg text-sm font-bold">{{ t('settings.account.title') }}</h2>
          <p class="text-fg-muted mt-1 text-sm">{{ auth.user?.email ?? t('settings.account.signedOut') }}</p>
          <!-- Only on the demo backend. Against a real database this button would
           not reset a browser, it would wipe a business. -->
          <div v-if="isDemoBackend" class="border-border mt-4 border-t pt-4">
            <p class="text-fg-subtle mb-2 text-xs">
              {{ t('settings.account.localBefore') }}
              <strong>{{ t('settings.account.localStrong') }}</strong
              >{{ t('settings.account.localAfter') }}
            </p>
            <BaseButton :icon="RotateCcw" @click="confirmReset = true">{{
              t('settings.account.reset')
            }}</BaseButton>
            <ConfirmDialog
              :open="confirmReset"
              :title="t('settings.account.resetTitle')"
              :message="t('settings.account.resetMessage')"
              :confirm-label="t('settings.account.resetConfirm')"
              @confirm="resetData"
              @cancel="confirmReset = false"
            />
          </div>
          <p v-else class="border-border text-fg-subtle mt-4 border-t pt-4 text-xs">
            {{ t('settings.account.server') }}
          </p>
        </section>
      </div>
    </div>

    <!-- --------------------------------------------------- service modal -->
    <BaseModal
      :open="editing !== null"
      :title="isNew ? t('settings.services.newTitle') : t('settings.services.editTitle')"
      size="md"
      :close-on-backdrop="false"
      @close="editing = null"
    >
      <div v-if="editing" class="space-y-4">
        <BaseInput v-model="editing.name" :label="t('settings.services.name')" required />
        <div>
          <BaseInput
            v-model="editing.category"
            :label="t('settings.services.category')"
            list="service-categories"
            :placeholder="t('settings.services.categoryPh')"
            :hint="t('settings.services.categoryHint')"
          />
          <datalist id="service-categories">
            <option v-for="c in categories" :key="c" :value="c" />
          </datalist>
        </div>
        <BaseInput v-model="editing.description" :label="t('settings.services.description')" type="textarea" :rows="2" />

        <div class="grid gap-4 sm:grid-cols-3">
          <BaseInput v-model="durationInput" :label="t('settings.services.duration')" type="number" required />
          <BaseInput
            v-model="bufferInput"
            :label="t('settings.services.bufferLabel')"
            type="number"
            :hint="t('settings.services.bufferHint')"
          />
          <BaseInput v-model="priceMajor" :label="t('settings.services.price')" type="number" />
        </div>

        <!-- lengths the customer chooses, and the evening price -->
        <fieldset>
          <legend class="text-fg-muted mb-1.5 text-[13px] font-semibold">{{ t('settings.services.lengths') }}</legend>
          <div class="flex flex-wrap gap-2" data-length-options>
            <button
              v-for="d in DURATIONS"
              :key="d"
              type="button"
              role="checkbox"
              :aria-checked="d === editing.durationMin || editing.durationOptions?.includes(d)"
              :disabled="d === editing.durationMin"
              class="rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
              :class="
                d === editing.durationMin || editing.durationOptions?.includes(d)
                  ? 'border-fg bg-fg text-canvas'
                  : 'border-border text-fg-muted hover:bg-surface-hover'
              "
              @click="toggleLength(d)"
            >
              {{ duration(d) }}
            </button>
          </div>
          <p class="text-fg-subtle mt-1.5 text-xs">
            {{ t('settings.services.lengthsHint') }}
          </p>
        </fieldset>

        <!-- a class: seats and weekly times -->
        <div class="border-border rounded-[var(--radius-md)] border p-3" data-group>
          <label class="flex items-center gap-2 text-sm font-semibold">
            <input v-model="groupOn" type="checkbox" class="accent-primary h-4 w-4" />
            {{ t('settings.services.group') }}
          </label>
          <p class="text-fg-subtle mt-1 text-xs">
            {{ t('settings.services.groupHint') }}
          </p>
          <div v-if="groupOn" class="mt-3 space-y-3">
            <BaseInput v-model="capacityInput" :label="t('settings.services.capacity')" type="number" />
            <p class="text-fg-muted text-[13px] font-semibold">{{ t('settings.services.weekly') }}</p>
            <ul class="space-y-2">
              <li
                v-for="(x, i) in editing.sessions"
                :key="i"
                class="flex flex-wrap items-center gap-2"
              >
                <select
                  v-model.number="x.weekday"
                  class="border-border bg-surface text-fg h-9 rounded-[var(--radius-md)] border px-2 text-sm"
                  :aria-label="t('settings.services.sessionDay', { n: i + 1 })"
                >
                  <option v-for="(d, w) in WEEKDAYS" :key="w" :value="w">{{ d }}</option>
                </select>
                <input
                  v-model="x.time"
                  type="time"
                  class="border-border bg-surface text-fg h-9 rounded-[var(--radius-md)] border px-2 text-sm"
                  dir="ltr"
                  :aria-label="t('settings.services.sessionTime', { n: i + 1 })"
                />
                <select
                  v-model="x.resourceId"
                  class="border-border bg-surface text-fg h-9 min-w-0 flex-1 rounded-[var(--radius-md)] border px-2 text-sm"
                  :aria-label="t('settings.services.sessionWho', { n: i + 1 })"
                >
                  <option
                    v-for="r in resources.filter((r) => editing.resourceIds.includes(r.id))"
                    :key="r.id"
                    :value="r.id"
                  >
                    {{ r.name }}
                  </option>
                </select>
                <button
                  type="button"
                  class="text-fg-subtle hover:text-danger-700 px-1 text-sm"
                  :aria-label="t('settings.services.sessionRemove', { n: i + 1 })"
                  @click="editing.sessions.splice(i, 1)"
                >
                  ✕
                </button>
              </li>
            </ul>
            <BaseButton size="sm" variant="ghost" :icon="Plus" @click="addSession"
              >{{ t('settings.services.addSession') }}</BaseButton
            >
          </div>
        </div>

        <div class="border-border rounded-[var(--radius-md)] border p-3">
          <label class="flex items-center gap-2 text-sm font-semibold">
            <input v-model="peakOn" type="checkbox" class="accent-primary h-4 w-4" />
            {{ t('settings.services.peak') }}
          </label>
          <div v-if="peakOn" class="mt-3 grid gap-3 sm:grid-cols-2">
            <label class="block">
              <span class="text-fg-muted mb-1.5 block text-[13px] font-semibold">{{ t('settings.services.peakFrom') }}</span>
              <input
                v-model="editing.peakFrom"
                type="time"
                class="border-border bg-surface text-fg h-10 w-full rounded-[var(--radius-md)] border px-2 text-sm"
                dir="ltr"
                :aria-label="t('settings.services.peakStart')"
              />
            </label>
            <BaseInput v-model="peakMajor" :label="t('settings.services.peakPrice')" type="number" />
          </div>
          <p v-if="peakOn" class="text-fg-subtle mt-2 text-xs">
            {{ t('settings.services.peakHint') }}
          </p>
        </div>

        <BaseSelect
          v-model="editing.iconKey"
          :label="t('settings.services.icon')"
          :options="SERVICE_ICON_KEYS.map((k) => ({ value: k, label: SERVICE_ICON_LABELS[k] }))"
        />
        <p class="text-fg-subtle -mt-2 flex items-center gap-2 text-xs">
          <component :is="iconFor(editing.iconKey)" class="text-primary-fg h-4 w-4" />
          {{ t('settings.services.preview') }}
        </p>

        <fieldset>
          <legend class="text-fg-muted mb-1.5 text-[13px] font-semibold">
            {{ t('settings.services.who') }}
            <span class="text-danger-700" aria-hidden="true">*</span>
          </legend>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="r in resources"
              :key="r.id"
              class="border-border hover:border-primary-line inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm"
              :class="editing.resourceIds.includes(r.id) && 'border-primary bg-primary-soft'"
            >
              <input
                type="checkbox"
                class="accent-primary h-4 w-4"
                :checked="editing.resourceIds.includes(r.id)"
                @change="toggleResourceOn(editing, r.id)"
              />
              {{ r.name }}
            </label>
          </div>
          <p v-if="editing.resourceIds.length === 0" class="text-danger-700 mt-1.5 text-xs">
            {{ t('settings.services.whoMissing') }}
          </p>
        </fieldset>
      </div>

      <template #footer>
        <BaseButton variant="ghost" @click="editing = null">{{ t('settings.cancel') }}</BaseButton>
        <BaseButton variant="primary" :disabled="!canSaveService" @click="commitService">
          {{ t('settings.save') }}
        </BaseButton>
      </template>
    </BaseModal>

    <!-- -------------------------------------------------- resource modal -->
    <BaseModal
      :open="editingResource !== null"
      :title="t('settings.team.modalTitle')"
      :close-on-backdrop="false"
      @close="editingResource = null"
    >
      <div v-if="editingResource" class="space-y-4">
        <fieldset>
          <legend class="text-fg-muted mb-1.5 text-[13px] font-semibold">{{ t('settings.team.kind') }}</legend>
          <div class="flex gap-2" role="radiogroup" :aria-label="t('settings.team.kind')">
            <button
              v-for="k in [
                { value: 'person', label: t('settings.team.person') },
                { value: 'place', label: t('settings.team.placeKind') },
              ]"
              :key="k.value"
              type="button"
              role="radio"
              :aria-checked="(editingResource.kind ?? 'person') === k.value"
              class="rounded-[var(--radius-md)] border px-3 py-2 text-sm font-semibold"
              :class="
                (editingResource.kind ?? 'person') === k.value
                  ? 'border-fg bg-fg text-canvas'
                  : 'border-border text-fg-muted hover:bg-surface-hover'
              "
              @click="editingResource.kind = k.value"
            >
              {{ k.label }}
            </button>
          </div>
        </fieldset>
        <BaseInput
          v-model="editingResource.name"
          :label="t('settings.name')"
          :placeholder="editingResource.kind === 'place' ? t('settings.team.placePh') : ''"
          required
        />
        <BaseInput
          v-if="editingResource.kind !== 'place'"
          v-model="editingResource.role"
          :label="t('settings.team.role')"
          :placeholder="t('settings.team.rolePh')"
          :hint="t('settings.team.roleHint')"
        />
        <fieldset v-if="editingResource.kind !== 'place'">
          <legend class="text-fg-muted mb-1.5 text-[13px] font-semibold">{{ t('settings.team.gender') }}</legend>
          <div class="flex gap-2" role="radiogroup" :aria-label="t('settings.team.gender')">
            <button
              v-for="g in [
                { value: 'female', label: t('settings.team.female') },
                { value: 'male', label: t('settings.team.male') },
                { value: null, label: t('settings.team.hidden') },
              ]"
              :key="String(g.value)"
              type="button"
              role="radio"
              :aria-checked="(editingResource.gender ?? null) === g.value"
              class="rounded-[var(--radius-md)] border px-3 py-2 text-sm font-semibold"
              :class="
                (editingResource.gender ?? null) === g.value
                  ? 'border-fg bg-fg text-canvas'
                  : 'border-border text-fg-muted hover:bg-surface-hover'
              "
              @click="editingResource.gender = g.value"
            >
              {{ g.label }}
            </button>
          </div>
          <p class="text-fg-subtle mt-1.5 text-xs">
            {{ t('settings.team.genderHint') }}
          </p>
        </fieldset>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="editingResource = null">{{ t('settings.cancel') }}</BaseButton>
        <BaseButton
          variant="primary"
          :disabled="!editingResource?.name.trim()"
          @click="commitResource"
        >
          {{ t('settings.save') }}
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
