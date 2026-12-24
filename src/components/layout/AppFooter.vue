<script setup>
import AppLogo from '@/components/ui/AppLogo.vue'
import { t } from '@/i18n'

const year = new Date().getFullYear()

const COLUMNS = [
  {
    title: t('nav.footer.product'),
    links: [
      { label: t('nav.links.how'), href: '#how-it-works' },
      { label: t('nav.links.calculator'), href: '#calculator' },
      { label: t('nav.links.pricing'), href: '#pricing' },
      { label: t('nav.links.faq'), href: '#faq' },
    ],
  },
  {
    title: t('nav.footer.sectors'),
    links: [
      { label: t('nav.footer.clinics'), href: '#sectors' },
      { label: t('nav.footer.salons'), href: '#sectors' },
      { label: t('nav.footer.training'), href: '#sectors' },
      { label: t('nav.footer.restaurants'), href: '#sectors' },
    ],
  },
  {
    title: t('nav.footer.try'),
    links: [
      { label: t('nav.footer.bookingPage'), to: '/book' },
      { label: t('nav.footer.dashboard'), to: '/login' },
      { label: t('nav.footer.register'), to: '/register' },
    ],
  },
]
</script>

<template>
  <footer class="border-border bg-surface border-t">
    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <AppLogo compact class="mb-4" />
          <p class="text-fg-subtle max-w-xs text-sm leading-relaxed">
            {{ t('nav.footer.about') }}
          </p>
        </div>
        <nav v-for="c in COLUMNS" :key="c.title" :aria-label="c.title">
          <p class="text-fg mb-4 text-sm font-bold">{{ c.title }}</p>
          <ul class="space-y-1 text-sm">
            <li v-for="l in c.links" :key="l.label">
              <RouterLink
                v-if="l.to"
                :to="l.to"
                class="text-fg-subtle hover:text-fg inline-block py-1.5 transition-colors"
                >{{ l.label }}</RouterLink
              >
              <a
                v-else
                :href="l.href"
                class="text-fg-subtle hover:text-fg inline-block py-1.5 transition-colors"
                >{{ l.label }}</a
              >
            </li>
          </ul>
        </nav>
      </div>
      <div
        class="border-border text-fg-faint mt-12 flex flex-col items-center justify-between gap-3 border-t pt-6 text-[13px] sm:flex-row"
      >
        <p>{{ t('nav.footer.copyright', { year }) }}</p>
        <p>{{ t('nav.footer.made') }}</p>
      </div>
    </div>
  </footer>
</template>
