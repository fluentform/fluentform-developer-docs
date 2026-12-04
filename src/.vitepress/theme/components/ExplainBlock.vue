<template>
  <div class="hook_explain" :class="{ 'is-important': isImportant, 'is-common': isCommon, 'is-classic': classic }">
    <h3 :id="titleId" class="explain_header" @click="isOpen = !isOpen">
      <a class="header-anchor" :href="'#' + titleId" :aria-label="'Permalink to ' + title" @click.stop>&#8203;</a>
      <span class="hook-title">{{ title }}</span>
      <span v-if="isImportant" class="hook-badge important">Important</span>
      <span v-if="isCommon" class="hook-badge common">Common</span>
      <span v-if="classic" class="hook-badge classic" :title="`Not run by the admin from ${adminVersion}`">Before {{ adminVersion }}</span>
      <span class="hook_dir" :class="{ open: isOpen }" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M6.47 8.97a.75.75 0 0 1 1.06 0L12 13.44l4.47-4.47a.75.75 0 1 1 1.06 1.06l-5 5a.75.75 0 0 1-1.06 0l-5-5a.75.75 0 0 1 0-1.06Z" fill="currentColor" />
        </svg>
      </span>
    </h3>
    <div v-show="isOpen" class="hook_body">
      <slot />
    </div>
  </div>
</template>

<script>
import { RELEASE_7 } from '../../versions.mts'

const IMPORTANT_HOOKS = [
  'fluentform/submission_inserted',
  'fluentform/before_insert_submission',
  'fluentform/before_form_actions_processing',
  'fluentform/notify_on_form_submit',
  'fluentform/submission_confirmation',
  'fluentform/insert_response_data',
  'fluentform/filter_insert_data',
]

const COMMON_HOOKS = [
  'fluentform/form_element_start',
  'fluentform/form_element_end',
  'fluentform/after_form_render',
  'fluentform/email_template_footer_credit',
  'fluentform/email_template_header_image',
  'fluentform/email_template_colors',
]

/** The anchor id for a hook title; search results link to it, so it must not change. */
export function hookAnchor(title) {
  return String(title).replace(/[^a-zA-Z0-9_]/g, '_')
}

export default {
  name: 'ExplainBlock',
  props: {
    title: { type: String, required: true },
    important: { type: Boolean, default: false },
    common: { type: Boolean, default: false },
    classic: { type: Boolean, default: false },
  },
  data() {
    return { isOpen: false, adminVersion: RELEASE_7 }
  },
  computed: {
    titleId() {
      return hookAnchor(this.title)
    },
    isImportant() {
      return this.important || IMPORTANT_HOOKS.includes(this.title)
    },
    isCommon() {
      return this.common || COMMON_HOOKS.includes(this.title)
    },
  },
  mounted() {
    this.openIfTargeted()
    window.addEventListener('hashchange', this.openIfTargeted)
  },
  beforeUnmount() {
    window.removeEventListener('hashchange', this.openIfTargeted)
  },
  methods: {
    openIfTargeted() {
      if (decodeURIComponent(window.location.hash) === '#' + this.titleId) {
        this.isOpen = true
      }
    },
  },
}
</script>

<style>
.hook_explain {
  margin: 0 0 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  overflow: hidden;
}

.vp-doc .hook_explain .explain_header {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 10px 44px 10px 15px;
  border: 0;
  background: var(--vp-c-bg-soft);
  cursor: pointer;
  font-size: 17px;
  font-weight: 500;
  line-height: 1.5;
  word-break: break-word;
}

.vp-doc .hook_explain .explain_header .header-anchor {
  top: auto;
}

.hook_explain .hook_body {
  padding: 1.2em 1.6em 0.4em;
  border-top: 1px solid var(--vp-c-divider);
}

.hook_explain .hook_dir {
  position: absolute;
  right: 14px;
  top: 50%;
  display: flex;
  transform: translateY(-50%) rotate(-90deg);
  transition: transform 0.2s;
  color: var(--vp-c-text-2);
}

.hook_explain .hook_dir.open {
  transform: translateY(-50%);
}

.hook_explain .hook_dir svg {
  width: 20px;
  height: 20px;
}

.hook_explain.is-important {
  border-left: 3px solid var(--vp-c-brand-1);
}

.hook_explain.is-important .explain_header {
  background: var(--vp-c-brand-soft);
}

.hook_explain.is-common {
  border-left: 3px solid var(--vp-c-green-1);
}

.hook_explain.is-common .explain_header {
  background: var(--vp-c-green-soft);
}

.hook_explain.is-classic {
  border-left: 3px solid var(--vp-c-warning-1);
}

.hook-badge {
  display: inline-block;
  padding: 0 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  color: #fff;
}

.hook-badge.important {
  background: #0976ff;
}

.hook-badge.common {
  background: #2e7d32;
}

.hook-badge.classic {
  background: #b45309;
}
</style>
