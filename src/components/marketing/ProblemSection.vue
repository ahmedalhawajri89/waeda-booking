<script setup>
import { Check, X } from 'lucide-vue-next'
import { t, tm } from '@/i18n'

/**
 * The problem, told the way an owner lives it, beside what changes. A table
 * rather than cards: each row is one moment of the working day, read across.
 */
const ROWS = tm('home.problem.rows')
</script>

<template>
  <section id="problem" class="section bg-surface">
    <div class="section-inner">
      <header class="mb-12 max-w-2xl md:mb-16">
        <h2 v-reveal class="type-h1 text-fg mb-4">{{ t('home.problem.title') }}</h2>
        <p v-reveal="60" class="type-lede">
          {{ t('home.problem.lede') }}
        </p>
      </header>

      <div
        v-reveal
        class="border-border bg-surface overflow-hidden rounded-[var(--radius-xl)] border"
      >
        <div
          class="border-border text-fg-subtle hidden grid-cols-[13rem_1fr_1fr] border-b text-[13px] font-semibold md:grid"
        >
          <span class="px-6 py-3.5" />
          <span class="border-border border-s px-6 py-3.5">{{ t('home.problem.today') }}</span>
          <span class="border-border text-fg border-s px-6 py-3.5">{{
            t('home.problem.withWaeda')
          }}</span>
        </div>

        <div
          v-for="r in ROWS"
          :key="r.moment"
          class="border-border grid border-b last:border-b-0 md:grid-cols-[13rem_1fr_1fr]"
        >
          <p class="text-fg px-6 pt-5 pb-2 text-[15px] font-bold md:py-5">{{ r.moment }}</p>
          <p
            class="border-border text-fg-subtle flex gap-3 px-6 py-2 text-[15px] leading-relaxed md:border-s md:py-5"
          >
            <X class="text-fg-faint mt-1 h-4 w-4 shrink-0" :aria-label="t('home.problem.today')" />
            {{ r.before }}
          </p>
          <p
            class="border-border text-fg flex gap-3 px-6 pt-2 pb-5 text-[15px] leading-relaxed md:border-s md:py-5"
          >
            <Check class="text-primary-fg mt-1 h-4 w-4 shrink-0" :aria-label="t('home.problem.withWaeda')" />
            {{ r.after }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
