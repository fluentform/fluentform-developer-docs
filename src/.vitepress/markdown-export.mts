import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { RELEASE_7, withVersions } from './versions.mts'

export interface ExportedPage {
  /** Source file, relative to the docs root. */
  file: string
  /** Where the page is served, such as `/hooks/actions/form/`. */
  url: string
  /** Where its Markdown is served, such as `/hooks/actions/form.md`. */
  markdownUrl: string
  title: string
  description: string
}

/** The page URL a served file maps to: `hooks/actions/form/index.md` is `/hooks/actions/form/`. */
export function pageUrl(servedFile: string): string {
  return '/' + servedFile.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html')
}

/** `/hooks/actions/form/` is `/hooks/actions/form.md`; the home page is `/index.md`. */
export function markdownUrl(url: string): string {
  return '/' === url ? '/index.md' : url.replace(/\/$/, '') + '.md'
}

function frontmatter(src: string): Record<string, string> {
  const block = src.match(/^---\n([\s\S]*?)\n---\n/)

  if (!block) {
    return {}
  }

  return Object.fromEntries(
    block[1]
      .split('\n')
      .map((line) => line.match(/^([a-zA-Z]+):\s*(.*)$/))
      .filter(Boolean)
      .map((match) => [match![1], match![2].replace(/^['"]|['"]$/g, '')])
  )
}

/** The page as plain Markdown: no frontmatter, Vue components or theme syntax. */
export function cleanMarkdown(src: string): string {
  return withVersions(src)
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/<explain-block\s+title="([^"]+)"([^>]*)>/g, (_, title, attrs) =>
      /\bclassic\b/.test(attrs) ? `### \`${title}\` (before ${RELEASE_7})` : `### \`${title}\``
    )
    .replace(/<\/explain-block>/g, '')
    .replace(/<Badge\b[^>]*\btext="([^"]+)"[^>]*\/>/g, '`$1`')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n'
}

/**
 * Every page with its served URLs.
 *
 * @param srcDir the docs root
 * @param files source files, relative to it
 * @param rewrites source file => served file
 */
export function exportedPages(srcDir: string, files: string[], rewrites: Record<string, string>): ExportedPage[] {
  return files.map((file) => {
    const src = withVersions(readFileSync(join(srcDir, file), 'utf-8'))
    const meta = frontmatter(src)
    const heading = src.match(/^#\s+(.+)$/m)
    const url = pageUrl(rewrites[file] || file)

    return {
      file,
      url,
      markdownUrl: markdownUrl(url),
      title: meta.title || (heading ? heading[1].trim() : url),
      description: meta.description || '',
    }
  })
}

const SECTIONS: Array<[string, string]> = [
  ['getting-started', 'Getting Started'],
  ['hooks', 'Hooks'],
  ['guides', 'Guides'],
  ['php-api', 'PHP API'],
  ['api', 'APIs'],
  ['database', 'Database'],
  ['submission-lifecycle', 'Architecture'],
  ['global-functions', 'Global Functions'],
  ['helpers', 'Helper Classes'],
  ['cli', 'CLI'],
  ['upgrade-guide', 'Upgrade Guides'],
  ['changelog', 'Changelog'],
]

function sectionOf(page: ExportedPage): string {
  const first = page.url.split('/')[1] || ''
  const match = SECTIONS.find(([key]) => key === first)

  return match ? match[1] : 'Other'
}

/**
 * The llms.txt index: every page, grouped by section, linking to its Markdown.
 *
 * @param pages every exported page
 * @param siteUrl absolute site URL with the base, no trailing slash
 */
export function llmsIndex(pages: ExportedPage[], siteUrl: string): string {
  const order = [...SECTIONS.map(([, name]) => name), 'Other']
  const grouped = new Map<string, ExportedPage[]>()

  pages
    .filter((page) => '/' !== page.url)
    .sort((a, b) => a.url.localeCompare(b.url))
    .forEach((page) => {
      const section = sectionOf(page)

      grouped.set(section, [...(grouped.get(section) || []), page])
    })

  const lines = [
    '# Fluent Forms Developer Docs',
    '',
    '> How to extend Fluent Forms, the WordPress form builder: PHP action and filter hooks, the REST API, database models, extension classes for fields, integrations and payment methods, and Vue 3 screens for the admin.',
    '',
    `Every page is also available as Markdown. The full documentation in one file: ${siteUrl}/llms-full.txt`,
  ]

  order
    .filter((section) => grouped.has(section))
    .forEach((section) => {
      lines.push('', `## ${section}`, '')
      grouped.get(section)!.forEach((page) => {
        const note = page.description ? `: ${page.description}` : ''

        lines.push(`- [${page.title}](${siteUrl}${page.markdownUrl})${note}`)
      })
    })

  return lines.join('\n') + '\n'
}
