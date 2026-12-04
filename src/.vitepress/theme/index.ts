import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { theme as openapiTheme, useTheme as useOpenapiTheme } from 'vitepress-openapi/client'
import 'vitepress-openapi/dist/style.css'
import { inBrowser, type Theme } from 'vitepress'
import CopyPage from './components/CopyPage.vue'
import ExplainBlock from './components/ExplainBlock.vue'
import Mermaid from './components/Mermaid.vue'
import './custom.css'

/** Sends a playground "username:application-password" value as HTTP Basic auth. */
function signBasicAuth(nativeFetch: typeof fetch): typeof fetch {
  return (input, init) => {
    const headers = new Headers(init?.headers)
    const value = headers.get('Authorization')

    if (!value || /^(Basic|Bearer)\s/i.test(value) || !value.includes(':')) {
      return nativeFetch(input, init)
    }

    const bytes = new TextEncoder().encode(value)

    headers.set('Authorization', `Basic ${btoa(String.fromCharCode(...bytes))}`)

    return nativeFetch(input, { ...init, headers })
  }
}

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => [h(CopyPage)],
    })
  },
  enhanceApp({ app, router, siteData }) {
    useOpenapiTheme({ server: { allowCustomServer: true } })
    openapiTheme.enhanceApp({ app, router, siteData })
    app.component('ExplainBlock', ExplainBlock)
    app.component('Mermaid', Mermaid)

    if (inBrowser) {
      window.fetch = signBasicAuth(window.fetch.bind(window))

      // Search navigates with router.go, which emits no hashchange; hook blocks open on it.
      router.onAfterRouteChange = () => {
        window.dispatchEvent(new HashChangeEvent('hashchange'))
      }
    }
  },
} satisfies Theme
