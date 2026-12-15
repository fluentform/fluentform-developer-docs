#!/usr/bin/env node
/**
 * Builds src/public/openapi/fluentform-v1.json from the Fluent Forms plugin's REST routes.
 * Only the routes in rest-allowlist.json are published; the rest serve the admin.
 *
 * Usage: node scripts/generate-openapi.mjs <fluentform-plugin-folder>
 * The folder may also come from $FLUENTFORM_PATH.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { withoutComments } from './lib/php.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pluginArg = process.argv[2] || process.env.FLUENTFORM_PATH

if (!pluginArg) {
  console.error('Pass the path to the Fluent Forms plugin folder, such as wp-content/plugins/fluentform.')
  process.exit(1)
}

const plugin = resolve(pluginArg)
const routesFile = join(plugin, 'app/Http/Routes/api.php')
const policiesDir = join(plugin, 'app/Http/Policies')
const output = join(root, 'src/public/openapi/fluentform-v1.json')
const allowlist = JSON.parse(readFileSync(join(root, 'scripts/rest-allowlist.json'), 'utf-8'))
const siteUrl = 'https://developers.fluentforms.com'

if (!existsSync(routesFile)) {
  console.error(`No routes file at ${routesFile}. Pass the Fluent Forms plugin folder.`)
  process.exit(1)
}

const VERBS = 'get|post|put|patch|delete'

function joinPath(...parts) {
  const path = parts
    .map((part) => part.replace(/^\/+|\/+$/g, ''))
    .filter(Boolean)
    .join('/')

  return '/' + path
}

/** Each route with its full path, verb, handler and policy, walking nested prefix groups. */
function parseRoutes(src) {
  const routes = []
  const stack = []
  const groupOpen = /\$router->(?:prefix\('([^']*)'\))?(?:->withPolicy\('([^']+)'\))?->group\(function \(\$router\) \{/y
  const route = new RegExp(`\\$router->(${VERBS})\\('([^']*)',\\s*'([^']+)'\\)(?:->withPolicy\\('([^']+)'\\))?`, 'y')
  let depth = 0

  for (let i = 0; i < src.length; i++) {
    groupOpen.lastIndex = i
    const group = groupOpen.exec(src)

    if (group) {
      stack.push({ prefix: group[1] || '', policy: group[2] || '', depth: depth + 1 })
      depth += 1
      i = groupOpen.lastIndex - 1
      continue
    }

    route.lastIndex = i
    const match = route.exec(src)

    if (match) {
      const prefix = joinPath(...stack.map((entry) => entry.prefix))
      const inherited = [...stack].reverse().find((entry) => entry.policy)

      routes.push({
        method: match[1],
        path: joinPath(prefix, match[2]),
        handler: match[3],
        policy: match[4] || (inherited ? inherited.policy : ''),
      })
      i = route.lastIndex - 1
      continue
    }

    if ('{' === src[i]) {
      depth += 1
    } else if ('}' === src[i]) {
      if (stack.length && stack[stack.length - 1].depth === depth) {
        stack.pop()
      }

      depth -= 1
    }
  }

  return routes
}

/** Policy name => method => the permissions it checks. */
function parsePolicies() {
  const policies = {}

  for (const file of readdirSync(policiesDir).filter((name) => name.endsWith('.php'))) {
    const src = withoutComments(readFileSync(join(policiesDir, file), 'utf-8'))
    const direct = {}
    const parts = src.split(/(?:public|protected|private)(?:\s+static)?\s+function\s+/).slice(1)

    for (const part of parts) {
      const name = part.match(/^(\w+)/)[1]
      const permissions = [...new Set(part.match(/'fluentform_[a-z_]+'/g) || [])].map((value) => value.slice(1, -1))

      if (/hasAnyFormPermission/.test(part)) {
        permissions.push('any Fluent Forms permission')
      }

      const calls = [...part.matchAll(/(?:\$this->|static::|self::)(\w+)\(/g)].map(([, callee]) => callee)

      direct[name] = { permissions, calls }
    }

    // A method that returns $this->otherCheck($request) checks what that method checks.
    const resolve = (name, seen = new Set()) => {
      if (!direct[name] || seen.has(name)) {
        return []
      }

      seen.add(name)

      return [...new Set([...direct[name].permissions, ...direct[name].calls.flatMap((callee) => resolve(callee, seen))])]
    }

    policies[file.replace(/\.php$/, '')] = Object.fromEntries(Object.keys(direct).map((name) => [name, resolve(name)]))
  }

  return policies
}

function permissionsFor(policies, policy, handler) {
  const methods = policies[policy] || {}
  const method = handler.split('@')[1]

  return methods[method] || methods.verifyRequest || []
}

function operation(route, entry, policies) {
  const [controller, method] = route.handler.split('@')
  const permissions = permissionsFor(policies, route.policy, route.handler)
  const params = [...route.path.matchAll(/\{(\w+)\}/g)].map(([, name]) => ({
    name,
    in: 'path',
    required: true,
    schema: /_id$/.test(name) ? { type: 'integer' } : { type: 'string' },
  }))
  const lines = [
    `Handled by \`${route.handler}\`.`,
    route.policy
      ? `Checked by \`${route.policy}\`${permissions.length ? `: ${permissions.map((p) => (p.startsWith('fluentform_') ? `\`${p}\`` : p)).join(', ')}` : ''}.`
      : 'No policy on this route.',
  ]

  if ('put' === route.method || 'delete' === route.method || 'patch' === route.method) {
    lines.push(`Hosts that block ${route.method.toUpperCase()} can send POST with \`X-HTTP-Method-Override: ${route.method.toUpperCase()}\`.`)
  }

  lines.push(`Parameters, responses and examples: [${entry.tag}](${siteUrl}${entry.docs}).`)

  return {
    tags: [entry.tag],
    operationId: `${controller.replace(/Controller$/, '')}_${method}`,
    summary: entry.summary,
    description: lines.join('\n\n'),
    parameters: params,
    responses: {
      200: { description: 'Success. The body depends on the endpoint.' },
      401: { description: 'Not logged in, or the REST nonce is missing or expired.' },
      403: { description: 'The user lacks the permission this endpoint checks.' },
      422: { description: 'Invalid input, or the form, entry or note was not found.' },
    },
    'x-policy': route.policy || null,
    'x-permissions': permissions,
  }
}

const source = withoutComments(readFileSync(routesFile, 'utf-8'))
const routes = parseRoutes(source)
const expected = (source.match(new RegExp(`\\$router->(${VERBS})\\(`, 'g')) || []).length

if (routes.length !== expected) {
  console.error(`Parsed ${routes.length} routes but the file has ${expected} route calls. Fix the parser before publishing.`)
  process.exit(1)
}

const policies = parsePolicies()
const paths = {}
const missing = []

for (const entry of allowlist) {
  const route = routes.find((candidate) => candidate.method === entry.method && candidate.path === entry.path)

  if (!route) {
    missing.push(`${entry.method.toUpperCase()} ${entry.path}`)
    continue
  }

  paths[route.path] = paths[route.path] || {}
  paths[route.path][route.method] = operation(route, entry, policies)
}

if (missing.length) {
  console.warn(`Not in this plugin version, left out: ${missing.join(', ')}`)
}

const header = readFileSync(join(plugin, 'fluentform.php'), 'utf-8')
const version = (header.match(/Version:\s*([0-9.]+)/) || [])[1] || '0.0.0'
const tagNames = [...new Set(Object.values(paths).flatMap((ops) => Object.values(ops).map((op) => op.tags[0])))]

const spec = {
  openapi: '3.0.3',
  info: {
    title: 'Fluent Forms REST API',
    version,
    description: `The supported endpoints of the \`fluentform/v1\` REST namespace. To sign requests, see [Authentication](${siteUrl}/api/authentication/).`,
  },
  servers: [
    {
      url: 'https://your-site.com/wp-json/fluentform/v1',
      description: 'Replace your-site.com with your WordPress site.',
    },
  ],
  security: [{ applicationPassword: [] }, { restNonce: [] }],
  components: {
    securitySchemes: {
      applicationPassword: {
        type: 'http',
        scheme: 'basic',
        description: 'A WordPress username and Application Password.',
      },
      restNonce: {
        type: 'apiKey',
        in: 'header',
        name: 'X-WP-Nonce',
        description: 'A `wp_rest` nonce, for requests made from a logged-in browser session.',
      },
    },
  },
  tags: tagNames.map((name) => ({ name })),
  paths,
}

mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, JSON.stringify(spec, null, 2) + '\n')
console.log(`Wrote ${allowlist.length - missing.length} of ${routes.length} routes on ${Object.keys(paths).length} paths (Fluent Forms ${version}) to ${output}`)
