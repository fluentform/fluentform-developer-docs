<template>
  <div class="copy-page">
    <button type="button" class="copy-page-btn" :class="{ done: 'copied' === state }" @click="copy">
      <svg v-if="'copied' !== state" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="9" y="9" width="13" height="13" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      <span>{{ label }}</span>
    </button>
    <a class="copy-page-btn" :href="markdownHref" target="_blank" rel="noopener">View as Markdown</a>
  </div>
</template>

<script>
import { useRoute, withBase } from 'vitepress'

export default {
  name: 'CopyPage',
  setup() {
    return { route: useRoute() }
  },
  data() {
    return { state: '' }
  },
  computed: {
    markdownHref() {
      const path = this.route.path.replace(/index\.html$/, '').replace(/\.html$/, '/')
      const markdown = '/' === path ? '/index.md' : path.replace(/\/$/, '') + '.md'

      return withBase(markdown)
    },
    label() {
      return { copied: 'Copied!', failed: 'Copy failed' }[this.state] || 'Copy page'
    },
  },
  methods: {
    async pageText() {
      try {
        const response = await fetch(this.markdownHref)

        if (response.ok) {
          return await response.text()
        }
      } catch (error) {
        // Offline or blocked: fall back to the rendered text below.
      }

      const doc = document.querySelector('.vp-doc')

      return doc ? doc.innerText : ''
    },
    async copy() {
      try {
        await navigator.clipboard.writeText(await this.pageText())
        this.state = 'copied'
      } catch (error) {
        this.state = 'failed'
      }

      setTimeout(() => {
        this.state = ''
      }, 2000)
    },
  },
}
</script>

<style scoped>
.copy-page {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 12px;
}

.copy-page-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}

.copy-page-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.copy-page-btn.done {
  border-color: var(--vp-c-green-1);
  color: var(--vp-c-green-1);
}

.copy-page-btn svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
