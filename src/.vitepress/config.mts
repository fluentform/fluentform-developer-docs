import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import type { DefaultTheme } from 'vitepress'
import { sidebar } from './sidebar.mts'
import { cleanMarkdown, exportedPages, llmsIndex } from './markdown-export.mts'
import { RELEASE_7, withVersions } from './versions.mts'

const srcDir = fileURLToPath(new URL('..', import.meta.url))

/** Every Markdown file under the docs root, as a POSIX path relative to it. */
function markdownFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name.startsWith('.') || 'public' === name) {
      return []
    }

    const path = join(dir, name)

    if (statSync(path).isDirectory()) {
      return markdownFiles(path)
    }

    return name.endsWith('.md') ? [relative(srcDir, path).split(sep).join('/')] : []
  })
}

const sources = markdownFiles(srcDir)

/**
 * Keeps the trailing-slash URLs the VuePress site published: `hooks/actions/form.md` is still
 * served at `/hooks/actions/form/`, and a folder's README.md at the folder itself.
 */
const rewrites: Record<string, string> = Object.fromEntries(
  sources
    .filter((file) => !/(^|\/)index\.md$/.test(file))
    .map((file) => {
      if (/(^|\/)README\.md$/.test(file)) {
        return [file, file.replace(/README\.md$/, 'index.md')]
      }

      return [file, file.replace(/\.md$/, '/index.md')]
    })
    .filter(([file, target]) => !sources.includes(target) || file === target)
)

rewrites['upgrade-guide/release-7/index.md'] = `upgrade-guide/${RELEASE_7}/index.md`

/** A folder holding both README.md and index.md served index.md on the old site; keep that. */
const shadowed = sources.filter(
  (file) => /(^|\/)README\.md$/.test(file) && sources.includes(file.replace(/README\.md$/, 'index.md'))
)

/** Pages are served with a trailing slash; a sidebar link without one is never marked as the current page. */
function withTrailingSlashes(items: DefaultTheme.SidebarItem[]): DefaultTheme.SidebarItem[] {
  return items.map((item) => {
    const fixed = { ...item }

    if (fixed.link && /^\/[^#?]*[^/]$/.test(fixed.link)) {
      fixed.link += '/'
    }

    if (fixed.items) {
      fixed.items = withTrailingSlashes(fixed.items)
    }

    return fixed
  })
}

const sidebarGroups = Object.fromEntries(
  Object.entries(sidebar).map(([path, groups]) => [path, withTrailingSlashes(groups as DefaultTheme.SidebarItem[])])
)

/** Same rule as ExplainBlock's anchor, so a search hit opens the right hook. */
function hookAnchor(title: string): string {
  return title.replace(/[^a-zA-Z0-9_]/g, '_')
}

/** Hook titles live in a component attribute; index each one as a heading of its own. */
function withHookHeadings(src: string): string {
  return src
    .replace(/<explain-block\s+title="([^"]+)"[^>]*>/g, (_, title) => `\n### \`${title}\` {#${hookAnchor(title)}}\n`)
    .replace(/<\/explain-block>/g, '')
}

const pages = exportedPages(
  srcDir,
  sources.filter((file) => !shadowed.includes(file)),
  rewrites
)

/** Each page's Markdown, served next to it, for the Copy page button and llms.txt. */
function pageMarkdown(file: string): string {
  return cleanMarkdown(readFileSync(join(srcDir, file), 'utf-8'))
}

const base = process.env.BASE === '1' ? '/fluentform-developer-docs/' : '/'

const siteUrl = 'https://developers.fluentforms.com' + base.replace(/\/$/, '')

/** Every page's Markdown in one file, sorted by URL. */
function llmsFull(): string {
  return pages
    .filter((page) => '/' !== page.url)
    .sort((a, b) => a.url.localeCompare(b.url))
    .map((page) => `<!-- ${siteUrl}${page.url} -->\n\n${pageMarkdown(page.file)}`)
    .join('\n---\n\n')
}

export default defineConfig({
  title: 'Fluent Forms Developers',
  description: 'Resources and tutorials for Fluent Forms developers',
  lang: 'en-US',
  base,
  outDir: '.vuepress/dist',
  srcExclude: shadowed,
  rewrites,
  cleanUrls: false,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', href: `${base}favicon.png` }],
    ['link', { rel: 'manifest', href: `${base}manifest.json` }],
    ['meta', { name: 'theme-color', content: '#0976ff' }],
  ],

  sitemap: {
    hostname: 'https://developers.fluentforms.com',
  },

  markdown: {
    lineNumbers: true,
    config(md) {
      const render = md.render.bind(md)

      md.render = (src, env) => render(withVersions(src), env)

      const fence = md.renderer.rules.fence!

      md.renderer.rules.fence = (tokens, index, options, env, self) => {
        const token = tokens[index]

        if ('mermaid' === token.info.trim()) {
          return `<Mermaid content="${md.utils.escapeHtml(token.content)}" />`
        }

        return fence(tokens, index, options, env, self)
      }
    },
  },

  vite: {
    plugins: [
      {
        name: 'ff-docs-page-markdown',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const [rawPath, query] = (req.url || '').split('?')

            // Vite loads each page as /page.md?import; only a bare .md request is ours.
            if (undefined !== query) {
              return next()
            }

            const path = decodeURIComponent(rawPath).replace(base, '/')
            if ('/llms.txt' === path || '/llms-full.txt' === path) {
              res.setHeader('Content-Type', 'text/plain; charset=utf-8')
              res.end('/llms.txt' === path ? llmsIndex(pages, siteUrl) : llmsFull())

              return
            }

            const page = pages.find((entry) => entry.markdownUrl === path)

            if (!page) {
              return next()
            }

            res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
            res.end(pageMarkdown(page.file))
          })
        },
      },
    ],
  },

  buildEnd(siteConfig) {
    for (const page of pages) {
      const target = join(siteConfig.outDir, page.markdownUrl)

      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, pageMarkdown(page.file))
    }

    writeFileSync(join(siteConfig.outDir, 'llms.txt'), llmsIndex(pages, siteUrl))
    writeFileSync(join(siteConfig.outDir, 'llms-full.txt'), llmsFull())
  },

  themeConfig: {
    logo: {
      light: '/brand-images/fluentforms_primary_logo.png',
      dark: '/brand-images/fluentforms_secondary_logo.png',
      alt: 'Fluent Forms',
    },
    siteTitle: 'Dev Docs',

    nav: [
      { text: 'Get Started', link: '/getting-started/' },
      {
        text: 'Architecture',
        items: [
          { text: 'Database Schema', link: '/database/' },
          { text: 'Database Models', link: '/database/models/' },
          { text: 'Submission Lifecycle', link: '/submission-lifecycle/' },
        ],
      },
      {
        text: 'Developer Hooks',
        items: [
          { text: 'Action Hooks', link: '/hooks/actions/' },
          { text: 'Filter Hooks', link: '/hooks/filters/' },
          { text: 'JavaScript Events', link: '/hooks/javascript-events/' },
          { text: 'Global Functions', link: '/global-functions/' },
          { text: 'PHP API', link: '/php-api/' },
          { text: 'Helper Classes', link: '/helpers/' },
          { text: 'CLI', link: '/cli/' },
        ],
      },
      {
        text: 'Guides',
        activeMatch: '^/guides/',
        items: [
          { text: 'Overview', link: '/guides/' },
          {
            text: 'Extend Fluent Forms',
            items: [
              { text: 'Create a Custom Field', link: '/guides/custom-field/' },
              { text: 'Custom SmartCode', link: '/guides/custom-smartcode/' },
              { text: 'Integration Feed Fields', link: '/guides/integration-feed-fields/' },
            ],
          },
          {
            text: 'Extend the Admin (Vue 3)',
            items: [
              { text: 'Overview', link: '/guides/admin-ui/' },
              { text: 'Your Own Screen', link: '/guides/admin-ui/screens/' },
              { text: 'Settings Screens', link: '/guides/admin-ui/settings-screens/' },
              { text: 'Entry Page Slots', link: '/guides/admin-ui/entry-slots/' },
            ],
          },
          {
            text: 'Snippets',
            items: [
              { text: 'Code Snippets', link: '/guides/code-snippets/' },
              { text: 'Login Form', link: '/guides/login-form/' },
              { text: 'Validation Examples', link: '/guides/#validation' },
            ],
          },
          {
            text: 'Reference',
            items: [
              { text: 'The $form Object', link: '/guides/form-object/' },
              { text: 'Submission Data', link: '/guides/submission-data/' },
            ],
          },
        ],
      },
      {
        text: 'API',
        items: [
          { text: 'Extending REST API', link: '/api/extending-rest-api/' },
          { text: 'REST Authentication', link: '/api/authentication/' },
          { text: 'REST Reference', link: '/api/reference/' },
          { text: 'REST Endpoints', link: '/api/endpoints/' },
          { text: 'BaseFieldManager Class', link: '/api/classes/base-field-manager/' },
          { text: 'IntegrationManagerController', link: '/api/classes/integration-manager-controller/' },
          { text: 'BaseProcessor Class', link: '/api/classes/base-processor/' },
          { text: 'BasePaymentMethod Class', link: '/api/classes/base-payment-method/' },
          { text: 'PDFTemplateManager Class', link: '/api/classes/pdf-template-manager/' },
        ],
      },
      {
        text: 'Upgrade Guide',
        items: [
          { text: `v${RELEASE_7}`, link: `/upgrade-guide/${RELEASE_7}/` },
          { text: 'v6.2.0', link: '/upgrade-guide/6.2.0/' },
        ],
      },
      { text: 'Changelog', link: '/changelog/' },
      { text: 'Blog', link: 'https://fluentforms.com/blog/' },
    ],

    sidebar: sidebarGroups,

    search: {
      provider: 'local',
      options: {
        detailedView: true,
        _render(src, env, md) {
          return md.render(withHookHeadings(src), env)
        },
      },
    },

    outline: {
      level: [2, 3],
      label: 'On this page',
    },

    editLink: {
      pattern: 'https://github.com/fluentform/fluentform-developer-docs/edit/main/src/:path',
      text: 'Edit this page on GitHub',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/fluentform/fluentform-developer-docs' },
    ],

    footer: {
      message: 'Fluent Forms developer documentation',
      copyright: 'Copyright © WPManageNinja',
    },
  },
})
