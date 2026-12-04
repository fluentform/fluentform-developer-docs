<template>
  <div class="mermaid-diagram" v-html="svg" />
</template>

<script>
import { useData } from 'vitepress'

let counter = 0

export default {
  name: 'Mermaid',
  props: {
    content: { type: String, required: true },
  },
  setup() {
    const { isDark } = useData()

    return { isDark }
  },
  data() {
    return { svg: '' }
  },
  watch: {
    isDark() {
      this.draw()
    },
  },
  mounted() {
    this.draw()
  },
  methods: {
    async draw() {
      const { default: mermaid } = await import('mermaid')

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: this.isDark ? 'dark' : 'default',
        fontFamily: 'inherit',
      })

      counter += 1

      try {
        const { svg } = await mermaid.render(`ff-mermaid-${counter}`, this.content)

        this.svg = svg
      } catch (error) {
        this.svg = ''
        console.error('[docs] Mermaid diagram failed to render', error)
      }
    },
  },
}
</script>

<style>
.mermaid-diagram {
  display: flex;
  justify-content: center;
  margin: 16px 0;
  overflow-x: auto;
}

.mermaid-diagram svg {
  max-width: 100%;
  height: auto;
}
</style>
