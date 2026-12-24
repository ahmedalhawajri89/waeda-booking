<script setup>
import { Plus } from 'lucide-vue-next'
import SectionHeading from './SectionHeading.vue'
import { MESSAGE_PACK, TRIAL_DAYS } from '@/data/plans'
import { t, tm } from '@/i18n'

/**
 * Native <details>/<summary>, not a hand-rolled accordion.
 *
 * The browser already gives us the button semantics, the expanded state, and
 * — the part that actually matters — in-page find. Ctrl+F for a term inside a
 * collapsed answer opens it; a div with aria-expanded cannot do that, and an
 * FAQ is exactly the content people search rather than read.
 *
 * `name` makes them mutually exclusive without a line of JS. Where it is
 * unsupported the panels simply all open independently, which is a fine
 * fallback.
 */
const PARAMS = { n: MESSAGE_PACK.messages, price: MESSAGE_PACK.priceMinor / 100, days: TRIAL_DAYS }
const FAQ = tm('home.faq.items').map((item, i) => ({
  q: item.q,
  // From the plans themselves, so the answer cannot drift from the prices.
  a: t(`home.faq.items.${i}.a`, PARAMS),
}))
</script>

<template>
  <section id="faq" class="section bg-surface">
    <div class="section-inner grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
      <SectionHeading
        :title="t('home.faq.title')"
        :lede="t('home.faq.lede')"
        align="start"
        sticky
      />

      <div
        v-reveal
        class="border-border bg-surface divide-border divide-y rounded-[var(--radius-xl)] border"
      >
        <details v-for="item in FAQ" :key="item.q" name="faq" class="group">
          <summary
            class="hover:bg-surface-sunken flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors"
          >
            <span class="text-fg text-[15px] font-bold">{{ item.q }}</span>
            <Plus
              class="text-primary-fg h-4 w-4 shrink-0 transition-transform duration-300 group-open:rotate-45"
              aria-hidden="true"
            />
          </summary>
          <p class="text-fg-muted px-5 pb-4 text-[15px] leading-relaxed">{{ item.a }}</p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Safari still paints its own disclosure triangle without this. */
summary::-webkit-details-marker {
  display: none;
}
</style>
