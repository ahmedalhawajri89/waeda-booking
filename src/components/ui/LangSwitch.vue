<script setup>
import { Languages } from 'lucide-vue-next'
import { isAr, setLocale } from '@/i18n'

/** One button: it names the other language, in that language, and switches to it. */
const next = isAr ? 'en' : 'ar'
const label = isAr ? 'English' : 'العربية'
</script>

<template>
  <button
    type="button"
    :lang="next"
    :aria-label="isAr ? 'View in English' : 'اعرض بالعربية'"
    class="text-fg-muted hover:bg-surface-sunken hover:text-fg inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[var(--radius-md)] border border-transparent px-3 text-sm font-medium transition-colors duration-150 active:scale-95 sm:h-10"
    @click="setLocale(next)"
  >
    <Languages class="h-4 w-4" aria-hidden="true" />
    <span>{{ label }}</span>
  </button>
</template>
