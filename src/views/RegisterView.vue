<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarDays,
  Check,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Plus,
  Scissors,
  Stethoscope,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import AppLogo from '@/components/ui/AppLogo.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import PagePreview from '@/components/auth/PagePreview.vue'
import LangSwitch from '@/components/ui/LangSwitch.vue'
import { useAuthStore } from '@/stores/auth'
import { DURATIONS, HOURS_PRESETS, SECTORS, sectorByKey } from '@/data/businessTemplates'
import { initialOf } from '@/data/business'
import { SLUG_PATTERN, slugify } from '@/lib/slug'
import { duration } from '@/lib/format'
import { t, tm } from '@/i18n'

/**
 * Opening a business, in three steps, with the booking page building itself
 * beside the form.
 *
 *   1 · your account     who is opening it
 *   2 · your business    what it is called, what kind of place, where, its link
 *   3 · your page        what it sells, who works there, when it is open
 *
 * Every step starts filled in from the kind of business chosen, so the fast
 * path is "next, next, create". The preview is the reason to keep going: by
 * step 3 the owner is looking at their own booking page, not a form.
 */
const auth = useAuthStore()

const SECTOR_ICONS = {
  Stethoscope,
  Scissors,
  GraduationCap,
  Briefcase,
  UtensilsCrossed,
  CalendarDays,
}

const step = ref(1)
const touched = ref(false)
const submitting = ref(false)
const done = ref(null)

/* ------------------------------------------------------------- 1 · you */
const account = reactive({ fullName: '', email: '', password: '' })
const showPassword = ref(false)

const strength = computed(() => {
  const p = account.password
  let score = 0
  if (p.length >= 8) score++
  if (/[0-9]/.test(p) && /[^0-9]/.test(p)) score++
  if (p.length >= 12 || /[^A-Za-z0-9]/.test(p)) score++
  return score
})
const STRENGTH = tm('auth.register.strength')

// Empty and wrong are told apart: "write your email" and "write it like this"
// are different things to fix.
const accountErrors = computed(() => ({
  fullName: !account.fullName.trim()
    ? t('auth.register.errors.nameEmpty')
    : account.fullName.trim().length < 2
      ? t('auth.register.errors.nameShort')
      : undefined,
  email: !account.email.trim()
    ? t('auth.register.errors.emailEmpty')
    : !/^\S+@\S+\.\S+$/.test(account.email)
      ? t('auth.register.errors.emailShape')
      : undefined,
  password: !account.password
    ? t('auth.register.errors.passwordEmpty')
    : account.password.length < 8
      ? t('auth.password8')
      : undefined,
}))

/* -------------------------------------------------------- 2 · business */
const biz = reactive({ name: '', sector: 'clinic', address: '', slug: '' })
const slugEdited = ref(false)
const slugState = ref('idle') // idle · checking · available · taken · invalid

watch(
  () => biz.name,
  (name) => {
    if (!slugEdited.value) biz.slug = slugify(name)
  },
)

let slugTimer
watch(
  () => biz.slug,
  (slug) => {
    clearTimeout(slugTimer)
    if (!slug) return (slugState.value = 'idle')
    if (!SLUG_PATTERN.test(slug)) return (slugState.value = 'invalid')
    slugState.value = 'checking'
    slugTimer = setTimeout(async () => {
      try {
        const ok = await auth.slugAvailable(slug)
        if (biz.slug === slug) slugState.value = ok ? 'available' : 'taken'
      } catch {
        slugState.value = 'idle'
      }
    }, 400)
  },
)

function onSlugInput(e) {
  slugEdited.value = true
  biz.slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
}

const sector = computed(() => sectorByKey(biz.sector))

const bizErrors = computed(() => ({
  name: biz.name.trim().length < 2 ? t('auth.register.errors.bizName') : undefined,
  slug:
    slugState.value === 'taken'
      ? t('auth.register.errors.slugTaken')
      : slugState.value === 'invalid' || !biz.slug
        ? t('auth.register.errors.slugRule')
        : undefined,
}))

/* ------------------------------------------------------------ 3 · page */
const services = ref([])
const staff = ref([])
const newStaff = ref('')
const hoursKey = ref('sat-thu')

/** Each kind of business starts from its own services. */
watch(
  () => biz.sector,
  (key) => {
    const sec = sectorByKey(key)
    services.value = sec.services.map((s) => ({ ...s, keep: true }))
    // A club books courts: start with two, and its late hours.
    if (sec.resourceKind === 'place') {
      staff.value = [
        { name: t('auth.register.court', { n: 1 }) },
        { name: t('auth.register.court', { n: 2 }) },
      ]
      hoursKey.value = sec.hoursKey ?? hoursKey.value
    } else if (staff.value.every((m) => /^(ملعب|Court) \d+$/.test(m.name))) {
      staff.value = []
    }
  },
  { immediate: true },
)
const isPlaces = computed(() => sector.value.resourceKind === 'place')

// The owner is the first person on the team unless they say otherwise.
watch(step, (s) => {
  if (s === 3 && staff.value.length === 0 && account.fullName.trim() && !isPlaces.value)
    staff.value = [{ name: account.fullName.trim(), role: '' }]
})

function addService() {
  services.value.push({
    name: '',
    category: services.value[0]?.category ?? t('auth.register.servicesFallback'),
    durationMin: 30,
    price: 100,
    iconKey: 'Sparkles',
    keep: true,
  })
}

function addStaff() {
  const name = newStaff.value.trim()
  if (name.length < 2) return
  staff.value.push({ name, role: '' })
  newStaff.value = ''
}

const kept = computed(() => services.value.filter((s) => s.keep && s.name.trim().length >= 2))
const pageErrors = computed(() => ({
  services: kept.value.length === 0 ? t('auth.register.errors.services') : undefined,
  staff: staff.value.length === 0 ? t('auth.register.errors.staff') : undefined,
}))

/* ------------------------------------------------------------- flow */
const STEPS = tm('auth.register.steps')
const errorsOf = (s) => [accountErrors, bizErrors, pageErrors][s - 1].value
const stepValid = (s) =>
  !Object.values(errorsOf(s)).some(Boolean) && (s !== 2 || slugState.value === 'available')

/**
 * After a refused step, focus goes to the first field that says why — so the
 * message is in view and a screen reader reads it — instead of the browser's
 * own English bubble, which `novalidate` turns off.
 */
async function showFirstError() {
  await nextTick()
  const field = document.querySelector('main [aria-invalid="true"]')
  field?.focus({ preventScroll: true })
  field?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function next() {
  touched.value = true
  if (!stepValid(step.value)) return showFirstError()
  touched.value = false
  step.value++
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function back() {
  step.value--
  touched.value = false
}
const err = (key) => (touched.value ? errorsOf(step.value)[key] : undefined)

async function create() {
  touched.value = true
  if (!stepValid(3)) return showFirstError()
  submitting.value = true
  try {
    await auth.signUpBusiness({
      fullName: account.fullName.trim(),
      email: account.email.trim(),
      password: account.password,
      business: {
        name: biz.name.trim(),
        slug: biz.slug,
        category: sector.value.category,
        address: biz.address.trim() || null,
      },
      staff: staff.value.map((m) =>
        isPlaces.value
          ? { name: m.name, kind: 'place' }
          : { name: m.name, role: m.role || sector.value.staffRole },
      ),
      services: kept.value.map((s) => ({
        name: s.name.trim(),
        category: s.category,
        durationMin: s.durationMin,
        priceMinor: Math.round(Number(s.price) * 100),
        iconKey: s.iconKey,
        ...(s.durationOptions ? { durationOptions: s.durationOptions } : {}),
        ...(s.peakFrom
          ? { peakFrom: s.peakFrom, peakPriceMinor: Math.round(Number(s.peakPrice) * 100) }
          : {}),
        ...(s.capacity > 1 ? { capacity: s.capacity, sessions: s.sessions ?? [] } : {}),
      })),
      hours: HOURS_PRESETS.find((h) => h.key === hoursKey.value).hours,
    })
    done.value = { slug: biz.slug, url: `${window.location.origin}/b/${biz.slug}` }
    window.scrollTo({ top: 0 })
  } catch (e) {
    const fields = Object.keys(e?.body?.errors ?? {})
    if (fields.some((f) => f.startsWith('email'))) {
      step.value = 1
      toast.error(t('auth.register.emailTaken'))
    } else if (fields.some((f) => f.startsWith('business.slug'))) {
      step.value = 2
      slugState.value = 'taken'
      toast.error(t('auth.register.slugJustTaken'))
    } else {
      toast.error(t('auth.register.createFailed'))
    }
  } finally {
    submitting.value = false
  }
}

/* ------------------------------------------------------------- done */
async function copyLink() {
  try {
    await navigator.clipboard.writeText(done.value.url)
    toast.success(t('auth.register.linkCopied'))
  } catch {
    toast.error(t('auth.register.copyFailed'))
  }
}
const shareUrl = computed(() =>
  done.value
    ? `https://wa.me/?text=${encodeURIComponent(t('auth.register.shareMessage', { name: biz.name, url: done.value.url }))}`
    : '#',
)
// A full load, so the console starts from the new business rather than
// whatever the stores held before it existed.
const openConsole = () => window.location.assign('/app')

/* ------------------------------------------------------------- preview */
const preview = computed(() => ({
  name: biz.name.trim() || t('auth.register.previewName'),
  initial: initialOf(biz.name.trim() || t('auth.register.previewInitial')),
  category: sector.value.category,
  address: biz.address.trim(),
  services: kept.value.length ? kept.value : services.value.filter((s) => s.keep),
  staff: staff.value.length
    ? staff.value
    : [{ name: account.fullName.trim() || sector.value.staffPlaceholder }],
}))
const price = (p) =>
  Number(p) > 0 ? t('auth.register.price', { n: Number(p) }) : t('auth.register.free')
</script>

<template>
  <div class="bg-canvas min-h-screen">
    <header class="border-border bg-surface border-b">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <AppLogo compact />
        <div class="flex items-center gap-2">
          <LangSwitch />
          <p v-if="!done" class="text-fg-subtle text-sm">
            {{ t('auth.register.haveAccount') }}
            <RouterLink
              to="/login"
              class="text-fg font-semibold underline-offset-4 hover:underline"
              >{{ t('auth.register.signIn') }}</RouterLink
            >
          </p>
        </div>
      </div>
    </header>

    <!-- ===================================================== done -->
    <main v-if="done" class="mx-auto max-w-lg px-4 py-12 text-center sm:py-16">
      <span
        class="bg-success-600 animate-pop-in mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full text-white"
      >
        <Check class="h-8 w-8" stroke-width="3" aria-hidden="true" />
      </span>
      <h1 class="font-display text-fg mb-2 text-2xl font-bold">
        {{ t('auth.register.doneTitle', { name: biz.name }) }}
      </h1>
      <p class="text-fg-muted mb-3">{{ t('auth.register.doneBody') }}</p>
      <p
        class="bg-primary-soft text-primary-fg mx-auto mb-8 inline-block rounded-full px-3 py-1 text-xs font-semibold"
        data-trial
      >
        {{ t('auth.register.trial') }}
      </p>

      <div
        class="border-border bg-surface mb-4 flex items-center gap-2 rounded-[var(--radius-lg)] border p-2 ps-4"
      >
        <span class="text-fg min-w-0 flex-1 truncate text-start font-semibold" dir="ltr">{{
          done.url.replace(/^https?:\/\//, '')
        }}</span>
        <button
          type="button"
          class="bg-surface-sunken text-fg hover:bg-surface-hover flex shrink-0 items-center gap-1.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-semibold"
          @click="copyLink"
        >
          <Copy class="h-4 w-4" aria-hidden="true" /> {{ t('auth.register.copy') }}
        </button>
      </div>
      <div class="mb-6 grid grid-cols-2 gap-2">
        <a
          :href="`/b/${done.slug}`"
          target="_blank"
          rel="noopener"
          class="border-border bg-surface text-fg hover:bg-surface-hover flex items-center justify-center gap-2 rounded-[var(--radius-md)] border py-3 text-sm font-bold"
        >
          <ExternalLink class="h-4 w-4" aria-hidden="true" /> {{ t('auth.register.openPage') }}
        </a>
        <a
          :href="shareUrl"
          target="_blank"
          rel="noopener"
          class="border-border bg-surface text-fg hover:bg-surface-hover flex items-center justify-center gap-2 rounded-[var(--radius-md)] border py-3 text-sm font-bold"
        >
          <MessageCircle class="h-4 w-4" aria-hidden="true" />
          {{ t('auth.register.shareWhatsapp') }}
        </a>
      </div>
      <button
        type="button"
        class="btn-brand flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] py-3.5 text-base font-bold"
        @click="openConsole"
      >
        {{ t('auth.register.openConsole') }}
        <ArrowLeft class="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
      </button>
    </main>

    <!-- ===================================================== steps -->
    <main
      v-else
      class="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_20rem] lg:gap-16 lg:py-12"
    >
      <div class="min-w-0">
        <!-- stepper -->
        <ol class="mb-8 flex items-center gap-3" :aria-label="t('auth.register.stepsLabel')">
          <li v-for="(s, i) in STEPS" :key="s" class="flex flex-1 items-center gap-2.5">
            <span
              class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors"
              :class="
                step > i + 1
                  ? 'bg-fg text-fg-inverse'
                  : step === i + 1
                    ? 'border-fg text-fg border-2'
                    : 'border-border-strong text-fg-faint border'
              "
              :aria-current="step === i + 1 ? 'step' : undefined"
            >
              <Check v-if="step > i + 1" class="h-3.5 w-3.5" />
              <template v-else>{{ i + 1 }}</template>
            </span>
            <span
              class="text-sm font-semibold"
              :class="step >= i + 1 ? 'text-fg' : 'text-fg-faint'"
              >{{ s }}</span
            >
            <span v-if="i < STEPS.length - 1" class="bg-border h-px flex-1" aria-hidden="true" />
          </li>
        </ol>

        <!-- 1 · account -->
        <section v-if="step === 1" aria-labelledby="s1">
          <h1 id="s1" class="font-display text-fg mb-2 text-2xl font-bold sm:text-3xl">
            {{ t('auth.register.s1Title') }}
          </h1>
          <p class="text-fg-muted mb-8">{{ t('auth.register.s1Sub') }}</p>
          <form class="max-w-md space-y-4" novalidate @submit.prevent="next">
            <BaseInput
              v-model="account.fullName"
              :label="t('auth.register.yourName')"
              :icon="User"
              autocomplete="name"
              required
              :error="err('fullName')"
            />
            <BaseInput
              v-model="account.email"
              :label="t('auth.email')"
              type="email"
              autocomplete="email"
              :icon="Mail"
              ltr
              required
              :error="err('email')"
              :hint="t('auth.register.emailHint')"
            />
            <div class="relative">
              <BaseInput
                v-model="account.password"
                :label="t('auth.password')"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                :icon="Lock"
                ltr
                required
                :error="err('password')"
              />
              <button
                type="button"
                class="text-fg-subtle hover:text-fg absolute end-3 top-[2.15rem] p-1"
                :aria-label="showPassword ? t('auth.hidePassword') : t('auth.showPassword')"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="h-4 w-4" />
                <Eye v-else class="h-4 w-4" />
              </button>
              <div v-if="account.password" class="mt-2 flex items-center gap-2" aria-live="polite">
                <div class="flex flex-1 gap-1">
                  <span
                    v-for="i in 3"
                    :key="i"
                    class="h-1 flex-1 rounded-full transition-colors"
                    :class="
                      strength >= i
                        ? strength === 1
                          ? 'bg-warning-600'
                          : 'bg-success-600'
                        : 'bg-border'
                    "
                  />
                </div>
                <span class="text-fg-subtle text-xs">{{ STRENGTH[strength] }}</span>
              </div>
            </div>
            <button
              type="submit"
              class="btn-brand flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] py-3 text-sm font-bold"
            >
              {{ t('auth.register.next1') }}
              <ArrowLeft class="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
            </button>
          </form>
        </section>

        <!-- 2 · business -->
        <section v-else-if="step === 2" aria-labelledby="s2">
          <h1 id="s2" class="font-display text-fg mb-2 text-2xl font-bold sm:text-3xl">
            {{ t('auth.register.s2Title') }}
          </h1>
          <p class="text-fg-muted mb-8">{{ t('auth.register.s2Sub') }}</p>
          <form class="space-y-6" novalidate @submit.prevent="next">
            <BaseInput
              v-model="biz.name"
              class="max-w-md"
              :label="t('auth.register.bizName')"
              required
              :placeholder="t('auth.register.bizNamePlaceholder')"
              :error="err('name')"
            />

            <div>
              <p class="text-fg-muted mb-2 text-[13px] font-semibold">
                {{ t('auth.register.sector') }}
              </p>
              <div
                role="radiogroup"
                :aria-label="t('auth.register.sector')"
                class="grid grid-cols-2 gap-2 sm:grid-cols-3"
              >
                <button
                  v-for="s in SECTORS"
                  :key="s.key"
                  type="button"
                  role="radio"
                  :aria-checked="biz.sector === s.key"
                  class="flex items-center gap-2.5 rounded-[var(--radius-md)] border p-3 text-start text-sm font-semibold transition-colors"
                  :class="
                    biz.sector === s.key
                      ? 'border-fg bg-surface ring-fg ring-1'
                      : 'border-border bg-surface text-fg-muted hover:border-fg-faint'
                  "
                  @click="biz.sector = s.key"
                >
                  <component
                    :is="SECTOR_ICONS[s.icon]"
                    class="h-5 w-5 shrink-0"
                    :class="biz.sector === s.key ? 'text-primary-fg' : 'text-fg-subtle'"
                    aria-hidden="true"
                  />
                  <span class="text-fg">{{ s.label }}</span>
                </button>
              </div>
            </div>

            <BaseInput
              v-model="biz.address"
              class="max-w-md"
              :label="t('auth.register.address')"
              :icon="MapPin"
              :placeholder="t('auth.register.addressPlaceholder')"
              :hint="t('auth.register.addressHint')"
            />

            <div class="max-w-md">
              <label for="slug" class="text-fg-muted mb-1.5 block text-[13px] font-semibold">{{
                t('auth.register.slug')
              }}</label>
              <div
                class="bg-surface focus-within:border-fg focus-within:outline-ring flex items-center overflow-hidden rounded-[var(--radius-md)] border transition-colors focus-within:outline-2 focus-within:outline-offset-2"
                :class="err('slug') ? 'border-danger-600' : 'border-border'"
                dir="ltr"
              >
                <span
                  class="bg-surface-sunken text-fg-subtle border-border border-e px-3 py-2.5 text-sm"
                  >waeda.app/b/</span
                >
                <input
                  id="slug"
                  :value="biz.slug"
                  class="text-fg min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm font-semibold outline-none"
                  autocomplete="off"
                  spellcheck="false"
                  aria-describedby="slug-state"
                  :aria-invalid="err('slug') ? true : undefined"
                  @input="onSlugInput"
                />
                <span class="px-3" aria-hidden="true">
                  <Loader2
                    v-if="slugState === 'checking'"
                    class="text-fg-subtle h-4 w-4 animate-spin"
                  />
                  <Check v-else-if="slugState === 'available'" class="text-success-700 h-4 w-4" />
                  <X v-else-if="slugState === 'taken'" class="text-danger-700 h-4 w-4" />
                </span>
              </div>
              <p
                id="slug-state"
                class="mt-1.5 text-xs"
                :class="err('slug') ? 'text-danger-700' : 'text-fg-subtle'"
                aria-live="polite"
              >
                {{
                  err('slug') ??
                  (slugState === 'available'
                    ? t('auth.register.slugOk')
                    : slugState === 'taken'
                      ? t('auth.register.slugTaken')
                      : t('auth.register.slugHint'))
                }}
              </p>
            </div>

            <div class="flex max-w-md gap-2">
              <button
                type="button"
                class="border-border bg-surface text-fg hover:bg-surface-hover flex items-center gap-1.5 rounded-[var(--radius-md)] border px-4 py-3 text-sm font-semibold"
                @click="back"
              >
                <ArrowRight class="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
                {{ t('auth.register.prev') }}
              </button>
              <button
                type="submit"
                class="btn-brand flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] py-3 text-sm font-bold"
              >
                {{ t('auth.register.next2') }}
                <ArrowLeft class="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>

        <!-- 3 · page -->
        <section v-else aria-labelledby="s3">
          <h1 id="s3" class="font-display text-fg mb-2 text-2xl font-bold sm:text-3xl">
            {{ t('auth.register.s3Title') }}
          </h1>
          <p class="text-fg-muted mb-8">
            {{ t('auth.register.s3Sub', { sector: sector.label }) }}
          </p>

          <!-- services -->
          <div class="mb-8">
            <p class="text-fg mb-3 font-bold">{{ t('auth.register.services') }}</p>
            <ul
              class="border-border bg-surface divide-border divide-y rounded-[var(--radius-lg)] border"
            >
              <li
                v-for="(s, i) in services"
                :key="i"
                class="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 p-3 sm:grid-cols-[auto_1fr_8rem_7rem]"
                :class="!s.keep && 'opacity-50'"
              >
                <input
                  v-model="s.keep"
                  type="checkbox"
                  class="accent-fg h-4 w-4"
                  :aria-label="
                    t('auth.register.showService', {
                      name: s.name || t('auth.register.serviceWord'),
                    })
                  "
                />
                <input
                  v-model="s.name"
                  class="text-fg border-border focus:border-fg min-w-0 rounded-[var(--radius-sm)] border bg-transparent px-2.5 py-2 text-sm font-semibold"
                  :placeholder="t('auth.register.serviceName')"
                  :aria-label="t('auth.register.serviceName')"
                />
                <select
                  v-model.number="s.durationMin"
                  class="border-border bg-surface text-fg col-start-2 rounded-[var(--radius-sm)] border px-2 py-2 text-sm sm:col-start-auto"
                  :aria-label="t('auth.register.duration')"
                >
                  <option v-for="d in DURATIONS" :key="d" :value="d">{{ duration(d) }}</option>
                </select>
                <label
                  class="border-border focus-within:border-fg focus-within:outline-ring col-start-2 flex items-center rounded-[var(--radius-sm)] border focus-within:outline-2 focus-within:outline-offset-2 sm:col-start-auto"
                >
                  <input
                    v-model.number="s.price"
                    type="text"
                    inputmode="numeric"
                    class="text-fg w-full min-w-0 bg-transparent px-2.5 py-2 text-sm outline-none"
                    :aria-label="t('auth.register.priceLabel')"
                    dir="ltr"
                  />
                  <span class="text-fg-subtle pe-2.5 text-xs">{{
                    t('auth.register.currency')
                  }}</span>
                </label>
              </li>
            </ul>
            <button
              type="button"
              class="text-fg hover:text-primary-fg mt-2 flex items-center gap-1.5 text-sm font-semibold"
              @click="addService"
            >
              <Plus class="h-4 w-4" aria-hidden="true" /> {{ t('auth.register.addService') }}
            </button>
            <p v-if="err('services')" class="text-danger-700 mt-1 text-sm">{{ err('services') }}</p>
          </div>

          <!-- staff -->
          <div class="mb-8">
            <p class="text-fg mb-1 font-bold">{{ sector.staffTitle ?? t('auth.register.team') }}</p>
            <p class="text-fg-subtle mb-3 text-sm">
              {{ sector.staffHint ?? t('auth.register.teamHint') }}
            </p>
            <div class="mb-2 flex flex-wrap gap-2">
              <span
                v-for="(m, i) in staff"
                :key="i"
                class="border-border bg-surface text-fg flex items-center gap-2 rounded-full border py-1 ps-1 pe-2 text-sm font-medium"
              >
                <span
                  class="bg-surface-sunken grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold"
                  aria-hidden="true"
                  >{{ isPlaces ? m.name.replace(/\D/g, '') || '•' : initialOf(m.name) }}</span
                >
                {{ m.name }}
                <button
                  type="button"
                  class="text-fg-faint hover:text-fg"
                  :aria-label="t('auth.register.remove', { name: m.name })"
                  @click="staff.splice(i, 1)"
                >
                  <X class="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
            </div>
            <form class="flex max-w-md gap-2" novalidate @submit.prevent="addStaff">
              <input
                v-model="newStaff"
                class="border-border bg-surface text-fg focus:border-fg min-w-0 flex-1 rounded-[var(--radius-md)] border px-3 py-2.5 text-sm"
                :placeholder="t('auth.register.example', { name: sector.staffPlaceholder })"
                :aria-label="t('auth.register.staffName', { role: sector.staffRole })"
              />
              <button
                type="submit"
                class="border-border bg-surface text-fg hover:bg-surface-hover shrink-0 rounded-[var(--radius-md)] border px-4 text-sm font-semibold"
              >
                {{ t('auth.register.add') }}
              </button>
            </form>
            <p v-if="err('staff')" class="text-danger-700 mt-1 text-sm">{{ err('staff') }}</p>
          </div>

          <!-- hours -->
          <div class="mb-8">
            <p class="text-fg mb-3 font-bold">{{ t('auth.register.hours') }}</p>
            <div
              role="radiogroup"
              :aria-label="t('auth.register.hours')"
              class="grid gap-2 sm:grid-cols-3"
            >
              <button
                v-for="h in HOURS_PRESETS"
                :key="h.key"
                type="button"
                role="radio"
                :aria-checked="hoursKey === h.key"
                class="rounded-[var(--radius-md)] border p-3 text-start transition-colors"
                :class="
                  hoursKey === h.key
                    ? 'border-fg bg-surface ring-fg ring-1'
                    : 'border-border bg-surface hover:border-fg-faint'
                "
                @click="hoursKey = h.key"
              >
                <span class="text-fg block text-sm font-bold">{{ h.label }}</span>
                <span class="text-fg-subtle block text-xs">{{ h.detail }}</span>
              </button>
            </div>
          </div>

          <div class="flex max-w-md gap-2">
            <button
              type="button"
              class="border-border bg-surface text-fg hover:bg-surface-hover flex items-center gap-1.5 rounded-[var(--radius-md)] border px-4 py-3 text-sm font-semibold"
              @click="back"
            >
              <ArrowRight class="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
              {{ t('auth.register.prev') }}
            </button>
            <button
              type="button"
              class="btn-brand flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] py-3 text-sm font-bold"
              :disabled="submitting"
              @click="create"
            >
              <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" aria-hidden="true" />
              {{ submitting ? t('auth.register.creating') : t('auth.register.create') }}
            </button>
          </div>
        </section>
      </div>

      <!-- the page, building itself -->
      <aside class="hidden lg:block" :aria-label="t('auth.register.preview')">
        <div class="sticky top-8">
          <PagePreview :preview="preview" :is-places="isPlaces" :slug="biz.slug" />
        </div>
      </aside>
    </main>
  </div>
</template>

<style scoped>
.row-enter-active,
.row-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.row-enter-from,
.row-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
