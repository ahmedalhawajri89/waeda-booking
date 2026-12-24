<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, Search } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import AppLogo from '@/components/ui/AppLogo.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import LiveDay from '@/components/auth/LiveDay.vue'
import LangSwitch from '@/components/ui/LangSwitch.vue'
import { useAuthStore } from '@/stores/auth'
import { isDemoBackend } from '@/data/repository'
import { t } from '@/i18n'

/**
 * The way into the console, for the people who run a business.
 *
 * Customers never need an account, but some of them land here looking for
 * their booking anyway, so the page answers them too: one field for the
 * reference, straight to the manage page. The demo signs in with one button
 * instead of pre-filled fields, which read as someone else's account.
 */
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

// Coming back from a password reset, the address is already known.
const email = ref(typeof route.query.email === 'string' ? route.query.email : '')
const password = ref('')
const showPassword = ref(false)
const touched = ref(false)
const submitting = ref(false)

const emailError = () =>
  touched.value && !/^\S+@\S+\.\S+$/.test(email.value) ? t('auth.login.emailInvalid') : undefined
const passwordError = () =>
  touched.value && password.value.length < 6 ? t('auth.login.password6') : undefined

async function signIn() {
  submitting.value = true
  try {
    const user = await auth.signIn(email.value.trim(), password.value)
    toast.success(t('auth.login.hello', { name: user?.name ?? '' }).trim())
    await router.push(route.query.redirect || '/app')
  } catch (e) {
    // One message for "no such address" and "wrong password", deliberately:
    // telling them apart would show anyone which addresses have accounts.
    toast.error(
      e?.status === 422 || (e instanceof Error && /Invalid login|credentials/i.test(e.message))
        ? t('auth.login.badCredentials')
        : t('auth.login.failed'),
    )
  } finally {
    submitting.value = false
  }
}

function submit() {
  touched.value = true
  if (emailError() || passwordError()) return
  signIn()
}

function demo() {
  email.value = 'admin@waeda.app'
  password.value = 'demo1234'
  signIn()
}

// «شاهد لوحة التحكم» on the landing page: straight into the demo, rather than
// a login form to read before finding the demo button on it.
onMounted(() => {
  if (route.query.demo === '1') demo()
})

/* a customer looking for their booking */
const reference = ref('')
function findBooking() {
  const ref = reference.value.trim().toUpperCase()
  if (ref) router.push(`/booking/${encodeURIComponent(ref)}`)
}
</script>

<template>
  <div class="bg-surface grid min-h-screen grid-cols-1 lg:grid-cols-2">
    <!-- form -->
    <div class="flex flex-col px-4 py-6 sm:px-10">
      <div class="flex items-center justify-between gap-2">
        <AppLogo compact />
        <LangSwitch />
      </div>

      <main class="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
        <h1 class="font-display text-fg mb-2 text-2xl font-bold sm:text-3xl">
          {{ t('auth.login.title') }}
        </h1>
        <p class="text-fg-muted mb-8">{{ t('auth.login.sub') }}</p>

        <button
          v-if="isDemoBackend"
          type="button"
          class="border-border bg-surface-sunken text-fg hover:bg-surface-hover mb-6 flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-start"
          :disabled="submitting"
          @click="demo"
        >
          <span>
            <span class="block text-sm font-bold">{{ t('auth.login.demo') }}</span>
            <span class="text-fg-subtle block text-xs">{{ t('auth.login.demoSub') }}</span>
          </span>
          <ArrowLeft class="h-4 w-4 shrink-0 ltr:rotate-180" aria-hidden="true" />
        </button>

        <div v-if="isDemoBackend" class="text-fg-faint mb-6 flex items-center gap-3 text-xs">
          <span class="bg-border h-px flex-1" />{{ t('auth.login.orYours')
          }}<span class="bg-border h-px flex-1" />
        </div>

        <form class="space-y-4" novalidate @submit.prevent="submit">
          <BaseInput
            v-model="email"
            :label="t('auth.email')"
            type="email"
            autocomplete="email"
            :icon="Mail"
            ltr
            required
            :error="emailError()"
          />
          <div class="relative">
            <BaseInput
              v-model="password"
              :label="t('auth.password')"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              :icon="Lock"
              ltr
              required
              :error="passwordError()"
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
            <RouterLink
              :to="{ path: '/forgot-password', query: email.trim() ? { email: email.trim() } : {} }"
              class="text-fg-subtle hover:text-fg mt-2 inline-block text-xs font-semibold underline-offset-4 hover:underline"
              >{{ t('auth.login.forgot') }}</RouterLink
            >
          </div>
          <button
            type="submit"
            class="btn-brand flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] py-3 text-sm font-bold"
            :disabled="submitting"
          >
            <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" aria-hidden="true" />
            {{ t('auth.login.submit') }}
          </button>
        </form>

        <p class="text-fg-muted mt-6 text-center text-sm">
          {{ t('auth.login.noAccount') }}
          <RouterLink
            to="/register"
            class="text-fg font-semibold underline-offset-4 hover:underline"
          >
            {{ t('auth.login.openFree') }}
          </RouterLink>
        </p>

        <!-- for customers who came here looking for their booking -->
        <div class="border-border mt-10 border-t pt-6">
          <p class="text-fg mb-1 text-sm font-bold">{{ t('auth.login.customerTitle') }}</p>
          <p class="text-fg-subtle mb-3 text-xs">{{ t('auth.login.customerSub') }}</p>
          <form class="flex gap-2" @submit.prevent="findBooking">
            <input
              v-model="reference"
              class="border-border bg-surface text-fg focus:border-fg min-w-0 flex-1 rounded-[var(--radius-md)] border px-3 py-2.5 text-sm"
              placeholder="BK-2026-0000"
              :aria-label="t('auth.login.reference')"
              dir="ltr"
            />
            <button
              type="submit"
              class="border-border bg-surface text-fg hover:bg-surface-hover flex shrink-0 items-center gap-1.5 rounded-[var(--radius-md)] border px-4 text-sm font-semibold"
            >
              <Search class="h-4 w-4" aria-hidden="true" /> {{ t('auth.login.find') }}
            </button>
          </form>
        </div>
      </main>
    </div>

    <!-- what is waiting on the other side -->
    <aside
      class="bg-canvas border-border hidden flex-col justify-center border-s px-12 lg:flex"
      aria-hidden="true"
    >
      <div class="mx-auto w-full max-w-md">
        <LiveDay />
        <p class="font-display text-fg mt-8 text-xl leading-relaxed font-bold">
          {{ t('auth.login.asideLine') }}<br />
          <span class="text-fg-muted font-medium">{{ t('auth.login.asideSub') }}</span>
        </p>
      </div>
    </aside>
  </div>
</template>
