#!/usr/bin/env node
/**
 * Compares the hooks Fluent Forms fires with the hooks these docs describe.
 *
 * Usage: node scripts/hook-coverage.mjs <plugin-folder> [plugin-folder ...] [--json report.json]
 * Pass Fluent Forms, and optionally Fluent Forms Pro and Fluent Forms PDF.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { withoutComments } from './lib/php.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const jsonAt = args.indexOf('--json')
const jsonPath = jsonAt >= 0 ? resolve(args[jsonAt + 1]) : ''
const given = args.filter((arg, index) => !arg.startsWith('--') && !(jsonAt >= 0 && index === jsonAt + 1))
const plugins = given.map((dir) => resolve(dir))
const missing = plugins.filter((dir) => !existsSync(dir))

if (!plugins.length || missing.length) {
  console.error(missing.length ? `Not found: ${missing.join(', ')}` : 'Pass the plugin folders to scan, such as wp-content/plugins/fluentform.')
  process.exit(1)
}

const SKIP_DIRS = new Set(['vendor', 'node_modules', 'dev', 'tests', 'test', 'build', 'dist', '.git'])
// WordPress's functions and the framework's wrappers ($app->doAction, wpFluentForm()->applyFilters).
const CALL = /\b(do_action(?:_ref_array|_deprecated)?|apply_filters(?:_ref_array|_deprecated)?|doAction|applyFilters)\s*\(\s*/g
// Every mention of those names, call or not: the independent count the scanner must match.
const MENTION = /\b(?:do_action|apply_filters)(?:_ref_array|_deprecated)?\b|\b(?:doAction|applyFilters)\b/g
const DEFINITION = /\bfunction\s+(?:do_action|apply_filters|doAction|applyFilters)\b/g

function phpFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP_DIRS.has(name) || name.startsWith('.')) {
      return []
    }

    const path = join(dir, name)

    if (statSync(path).isDirectory()) {
      return phpFiles(path)
    }

    return name.endsWith('.php') ? [path] : []
  })
}

/** The hook name a call's first argument names, with a variable part written as {dyn}. */
function hookName(src, start) {
  const literal = /^(['"])((?:\\.|(?!\1).)*)\1/
  let rest = src.slice(start)
  let name = ''

  for (let guard = 0; guard < 8; guard++) {
    const string = rest.match(literal)

    if (string) {
      name += string[2].replace(/\{?\$[a-zA-Z_][\w>\-[\]'"]*\}?/g, '{dyn}')
      rest = rest.slice(string[0].length)
    } else {
      const variable = rest.match(/^\$[a-zA-Z_][\w]*(?:->\w+|\[[^\]]*\])*|^[A-Za-z_\\]+::\w+(?:\([^)]*\))?|^\w+\([^)]*\)/)

      if (!variable) {
        break
      }

      name += '{dyn}'
      rest = rest.slice(variable[0].length)
    }

    const dot = rest.match(/^\s*\.\s*/)

    if (!dot) {
      break
    }

    rest = rest.slice(dot[0].length)
  }

  return name
}

function normalize(name) {
  return name
    .replace(/\{\$[^}]*\}/g, '{dyn}')
    .replace(/\$[a-zA-Z_]\w*(?:->\w+)*/g, '{dyn}')
    .replace(/\{dyn\}(\{dyn\})+/g, '{dyn}')
    .replace(/_$/, '_{dyn}')
}

const fired = new Map()
let callCount = 0

for (const plugin of plugins) {
  for (const file of phpFiles(plugin)) {
    const src = withoutComments(readFileSync(file, 'utf-8'))

    for (const match of src.matchAll(CALL)) {
      callCount += 1
      const name = normalize(hookName(src, match.index + match[0].length))

      if (!/fluentform/.test(name)) {
        continue
      }

      const line = src.slice(0, match.index).split('\n').length
      const site = `${basename(plugin)}/${relative(plugin, file)}:${line}`
      const entry = fired.get(name) || { kind: new Set(), deprecated: true, sites: [] }

      entry.kind.add(/action/i.test(match[1]) ? 'action' : 'filter')
      entry.deprecated = entry.deprecated && /_deprecated$/.test(match[1])
      entry.sites.push(site)
      fired.set(name, entry)
    }
  }
}

// WP-Cron fires these: names in a file that schedules events with wp_schedule_event().
const cronEvents = new Set()

for (const plugin of plugins) {
  for (const file of phpFiles(plugin)) {
    const src = withoutComments(readFileSync(file, 'utf-8'))

    if (!/\bwp_schedule_(?:single_)?event\s*\(/.test(src)) {
      continue
    }

    for (const [, name] of src.matchAll(/['"](fluentform[a-z0-9_]*)['"]/g)) {
      cronEvents.add(name)
    }
  }
}

const unmatched = []

for (const plugin of plugins) {
  for (const file of phpFiles(plugin)) {
    const src = withoutComments(readFileSync(file, 'utf-8'))
    const definitions = new Set([...src.matchAll(DEFINITION)].map((match) => match.index + match[0].lastIndexOf(' ') + 1))
    const calls = new Set([...src.matchAll(CALL)].map((match) => match.index))

    for (const match of src.matchAll(MENTION)) {
      if (!calls.has(match.index) && !definitions.has(match.index)) {
        unmatched.push(`${basename(plugin)}/${relative(plugin, file)}:${src.slice(0, match.index).split('\n').length}  ${match[0]}`)
      }
    }
  }
}

if (unmatched.length) {
  console.log(`Mentions the scanner did not read as a hook call (${unmatched.length}); check none is a real call:`)
  unmatched.forEach((line) => console.log(`  ${line}`))
}

const documented = new Map()

function markdownFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name.startsWith('.') || 'public' === name) {
      return []
    }

    const path = join(dir, name)

    return statSync(path).isDirectory() ? markdownFiles(path) : name.endsWith('.md') ? [path] : []
  })
}

for (const file of markdownFiles(join(root, 'src'))) {
  const src = readFileSync(file, 'utf-8')

  for (const match of src.matchAll(/<explain-block\s+title="([^"]+)"/g)) {
    const raw = match[1].replace(/^'([^']*)'\s*\.\s*(.+)$/, '$1{dyn}')
    const name = normalize(raw)
    const pages = documented.get(name) || []

    pages.push(relative(root, file))
    documented.set(name, pages)
  }
}

/** The fixed part of a dynamic name: `fluentform/payment_field_{dyn}_x` is `fluentform/payment_field`. */
function stem(name) {
  return name.split('{dyn}')[0].replace(/_$/, '')
}

const documentedStems = new Set([...documented.keys()].map(stem))
const firedStems = new Set([...fired.keys()].map(stem))
const isDocumented = (name) => documented.has(name) || (name.includes('{dyn}') && documentedStems.has(stem(name)))
const isFired = (name) => fired.has(name) || firedStems.has(stem(name)) || cronEvents.has(name)

const live = [...fired].filter(([, entry]) => !entry.deprecated)
const undocumented = live.filter(([name]) => !isDocumented(name)).map(([name, entry]) => ({
  hook: name,
  type: [...entry.kind].join('/'),
  firstCall: entry.sites[0],
  calls: entry.sites.length,
}))
const notFired = [...documented]
  .filter(([name]) => !isFired(name))
  .map(([hook, pages]) => ({ hook, pages }))
const deprecatedOnly = [...fired].filter(([, entry]) => entry.deprecated).length
const duplicates = [...documented].filter(([, pages]) => pages.length > 1).map(([hook, pages]) => ({ hook, pages }))

const report = {
  plugins: plugins.map((plugin) => basename(plugin)),
  hookCalls: callCount,
  liveHooks: live.length,
  documentedLive: live.length - undocumented.length,
  deprecatedOnly,
  undocumented,
  documentedButNotFired: notFired,
  documentedTwice: duplicates,
}

console.log(`Plugins: ${report.plugins.join(', ')}`)
console.log(`Hook calls scanned: ${callCount}`)
console.log(`Live hooks: ${live.length}, documented: ${report.documentedLive}, undocumented: ${undocumented.length}`)
console.log(`Documented but never fired: ${notFired.length}`)
notFired.forEach((entry) => console.log(`  - ${entry.hook}  (${entry.pages.join(', ')})`))
console.log(`Documented twice: ${duplicates.length}`)
duplicates.forEach((entry) => console.log(`  - ${entry.hook}  (${entry.pages.join(', ')})`))

if (jsonPath) {
  writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n')
  console.log(`Full report, with every undocumented hook and its first call: ${jsonPath}`)
} else {
  console.log('Pass --json <file> for the full list of undocumented hooks.')
}
