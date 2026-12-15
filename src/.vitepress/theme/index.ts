import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { inBrowser, type Theme } from 'vitepress'
import CopyPage from './components/CopyPage.vue'
import ExplainBlock from './components/ExplainBlock.vue'
import Mermaid from './components/Mermaid.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => [h(CopyPage)],
    })
  },
  enhanceApp({ app, router, siteData }) {
    app.component('ExplainBlock', ExplainBlock)
    app.component('Mermaid', Mermaid)

    if (inBrowser) {
      // Search navigates with router.go, which emits no hashchange; hook blocks open on it.
      router.onAfterRouteChange = () => {
        window.dispatchEvent(new HashChangeEvent('hashchange'))
      }
    }
  },
} satisfies Theme
