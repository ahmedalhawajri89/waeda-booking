<script setup>
import { Check, Clock, Copy, MessageCircle } from 'lucide-vue-next'
import { t } from '@/i18n'

/**
 * Three steps, each with the small piece of screen that step happens on. The
 * pictures are the real shapes of the setup form, the shared link and the day
 * list, kept small so they read as evidence rather than decoration.
 */
</script>

<template>
  <section id="how-it-works" class="section bg-surface">
    <div class="section-inner">
      <header class="mb-12 max-w-2xl md:mb-16">
        <h2 v-reveal class="type-h1 text-fg mb-4">{{ t('home.how.title') }}</h2>
        <p v-reveal="60" class="type-lede">
          {{ t('home.how.lede') }}
        </p>
      </header>

      <ol class="grid gap-6 md:grid-cols-3">
        <!-- 1 -->
        <li v-reveal class="flex flex-col">
          <span class="text-fg-faint font-display mb-3 text-sm font-bold" data-numeric>01</span>
          <h3 class="type-h3 text-fg mb-2">{{ t('home.how.s1.title') }}</h3>
          <p class="text-fg-muted mb-6 text-[15px] leading-relaxed">
            {{ t('home.how.s1.body') }}
          </p>
          <div
            class="border-border bg-surface mt-auto space-y-2.5 rounded-[var(--radius-lg)] border p-4"
            aria-hidden="true"
          >
            <div class="flex items-center justify-between text-[13px]">
              <span class="text-fg font-semibold">{{ t('home.how.s1.svc1') }}</span>
              <span class="text-fg-subtle" data-numeric>{{ t('home.how.s1.svc1Meta') }}</span>
            </div>
            <div class="flex items-center justify-between text-[13px]">
              <span class="text-fg font-semibold">{{ t('home.how.s1.svc2') }}</span>
              <span class="text-fg-subtle" data-numeric>{{ t('home.how.s1.svc2Meta') }}</span>
            </div>
            <div
              class="border-border flex items-center justify-between border-t pt-2.5 text-[13px]"
            >
              <span class="text-fg-subtle">{{ t('home.how.s1.days') }}</span>
              <span class="text-fg font-semibold" dir="ltr" data-numeric>10:00 – 22:00</span>
            </div>
          </div>
        </li>

        <!-- 2 -->
        <li v-reveal="80" class="flex flex-col">
          <span class="text-fg-faint font-display mb-3 text-sm font-bold" data-numeric>02</span>
          <h3 class="type-h3 text-fg mb-2">{{ t('home.how.s2.title') }}</h3>
          <p class="text-fg-muted mb-6 text-[15px] leading-relaxed">
            {{ t('home.how.s2.body') }}
          </p>
          <div
            class="border-border bg-surface mt-auto rounded-[var(--radius-lg)] border p-4"
            aria-hidden="true"
          >
            <div
              class="border-border bg-surface-sunken mb-3 flex items-center justify-between rounded-[var(--radius-md)] border px-3 py-2"
            >
              <span class="text-fg text-[13px] font-semibold" dir="ltr">waeda.app/lamsa</span>
              <Copy class="text-fg-subtle h-4 w-4" aria-hidden="true" />
            </div>
            <div class="flex flex-wrap gap-1.5 text-[12px]">
              <span class="border-border text-fg-muted rounded-full border px-2.5 py-1"
                >{{ t('home.how.s2.instagram') }}</span
              >
              <span class="border-border text-fg-muted rounded-full border px-2.5 py-1"
                >{{ t('home.how.s2.whatsapp') }}</span
              >
              <span class="border-border text-fg-muted rounded-full border px-2.5 py-1"
                >{{ t('home.how.s2.maps') }}</span
              >
            </div>
          </div>
        </li>

        <!-- 3 -->
        <li v-reveal="160" class="flex flex-col">
          <span class="text-fg-faint font-display mb-3 text-sm font-bold" data-numeric>03</span>
          <h3 class="type-h3 text-fg mb-2">{{ t('home.how.s3.title') }}</h3>
          <p class="text-fg-muted mb-6 text-[15px] leading-relaxed">
            {{ t('home.how.s3.body') }}
          </p>
          <ul
            class="border-border bg-surface divide-border mt-auto divide-y rounded-[var(--radius-lg)] border text-[13px]"
            aria-hidden="true"
          >
            <li class="flex items-center justify-between px-4 py-2.5">
              <span class="text-fg font-semibold">10:00 · {{ t('home.how.s3.name1') }}</span>
              <span class="text-success-700 flex items-center gap-1 font-semibold"
                ><Check class="h-3.5 w-3.5" aria-hidden="true" /> {{ t('home.how.s3.confirmed') }}</span
              >
            </li>
            <li class="flex items-center justify-between px-4 py-2.5">
              <span class="text-fg font-semibold">11:00 · {{ t('home.how.s3.name2') }}</span>
              <span class="text-warning-700 flex items-center gap-1 font-semibold"
                ><Clock class="h-3.5 w-3.5" aria-hidden="true" /> {{ t('home.how.s3.noReply') }}</span
              >
            </li>
            <li class="flex items-center justify-between px-4 py-2.5">
              <span class="text-fg font-semibold">12:30 · {{ t('home.how.s3.name3') }}</span>
              <span class="text-fg-subtle flex items-center gap-1 font-semibold"
                ><MessageCircle class="h-3.5 w-3.5" aria-hidden="true" /> {{ t('home.how.s3.sent') }}</span
              >
            </li>
          </ul>
        </li>
      </ol>
    </div>
  </section>
</template>
