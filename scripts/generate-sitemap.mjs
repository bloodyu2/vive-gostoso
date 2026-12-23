/**
 * generate-sitemap.mjs
 * Runs before every build (prebuild) to produce public/sitemap.xml.
 * Fetches live slugs/IDs from Supabase so the sitemap always reflects the
 * current database state.
 *
 * Re-run on every deploy to pick up new published blog posts and businesses.
 */

import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { paginasEstaticas } from './paginas-sitemap.mjs'
import { entradaSitemapDoPost } from './blog-traducoes.mjs'
import { dataDeAtualizacao, enderecoNoSitemap } from './sitemap-regras.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const BASE_URL = 'https://www.vivegostoso.com.br'

// Paginas fixas: scripts/paginas-sitemap.mjs.
const STATIC_PAGES = paginasEstaticas(ROOT)

// Locale config: [lang-code, hreflang-value, url-prefix]
const LOCALES = [
  { code: 'pt', hreflang: 'pt-BR', prefix: '' },
  { code: 'en', hreflang: 'en',    prefix: '/en' },
  { code: 'es', hreflang: 'es',    prefix: '/es' },
]

// Categorias do Contrate (/contrate/<categoria>): lidas de src/locales/pt.json
// em vez de repetidas a mao aqui, pra nao ter uma terceira lista desincronizada
// da fonte real (PROFESSIONAL_CATEGORIES em src/types/professional.ts, que
// gerou as chaves de contrate.categorias nos 3 locales). "outro" fica de fora:
// e um catch-all, nao uma categoria que vale a pena indexar separadamente.
const CONTRATE_CATEGORIAS = Object.keys(
  JSON.parse(readFileSync(resolve(ROOT, 'src/locales/pt.json'), 'utf-8')).contrate.categorias
).filter(c => c !== 'outro')

// Grupos de traducao do blog (mesmo post em pt/es/en com slugs diferentes).
const BLOG_TRADUCOES = JSON.parse(
  readFileSync(resolve(ROOT, 'src/data/blog-traducoes.json'), 'utf-8')
)

// ---------------------------------------------------------------------------
// Supabase credentials — read from .env (VITE_ prefixed keys)
// ---------------------------------------------------------------------------
function readEnv() {
  const candidates = ['.env.local', '.env']
  const env = {}
  for (const name of candidates) {
    try {
      const lines = readFileSync(resolve(ROOT, name), 'utf-8').split('\n')
      for (const line of lines) {
        const m = line.match(/^([^#=\s]+)\s*=\s*(.*)$/)
        if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '').trim()
      }
      break // stop at first file found
    } catch {
      // try next
    }
  }
  return env
}

const localEnv = readEnv()
const SUPABASE_URL =
  localEnv.VITE_SUPABASE_URL ||
  localEnv.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  ''
const SUPABASE_KEY =
  localEnv.VITE_SUPABASE_ANON_KEY ||
  localEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ''

const SUPABASE_AVAILABLE = !!(SUPABASE_URL && SUPABASE_KEY)
if (!SUPABASE_AVAILABLE) {
  console.warn(
    '⚠ Missing VITE_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL or ANON_KEY\n' +
    '  DB-backed slugs (businesses, posts, events) will be omitted from sitemap.\n' +
    '  Set these env vars in Vercel project → Settings → Environment Variables.'
  )
}

// ---------------------------------------------------------------------------
// Fetch helpers
// ---------------------------------------------------------------------------
async function fetchRows(table, selectCols, filter = '') {
  const url =
    `${SUPABASE_URL}/rest/v1/${table}` +
    `?select=${selectCols}${filter}&limit=2000`

  const res = await fetch(url, {
    headers: {
      apikey:        SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Accept:        'application/json',
    },
  })
  if (!res.ok) {
    throw new Error(`Supabase ${table}: ${res.status} ${await res.text()}`)
  }
  return res.json()
}

// ---------------------------------------------------------------------------
// XML helpers
// ---------------------------------------------------------------------------
function hreflangLinks(path) {
  const alts = LOCALES.map(({ hreflang, prefix }) => {
    const href = `${BASE_URL}${prefix}${path === '/' && prefix ? '' : path}`
    return `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`
  })
  // x-default points to PT (no prefix)
  alts.push(
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}${path}"/>`
  )
  return alts.join('\n')
}

function urlEntry({ loc, freq, priority, lastmod }) {
  const lastmodTag = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
  return `  <url>
    <loc>${loc}</loc>
${hreflangLinks(loc.replace(BASE_URL, '').replace(/^\/en|^\/es/, '') || '/')}${lastmodTag}
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`
}

/** <url> unico de post traduzido: so a URL do idioma, hreflang do grupo. */
function urlEntradaTraduzida({ loc, alternates }, freq, priority, lastmod = '') {
  const lastmodTag = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
  const links = alternates
    .map(({ hreflang, href }) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`)
    .join('\n')
  return `  <url>
    <loc>${loc}</loc>
${links}${lastmodTag}
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`
}

/**
 * Emit one <url> block per locale variant of `path`.
 * Google requires each localized URL to appear in the sitemap,
 * each containing the full set of hreflang annotations.
 */
function urlGroup(path, freq, priority, lastmod = '') {
  return LOCALES.map(({ prefix }) => {
    const localizedPath = `${prefix}${path === '/' && prefix ? '' : path}`
    const loc = `${BASE_URL}${localizedPath}`
    return urlEntry({ loc, freq, priority, lastmod })
  }).join('\n')
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  console.log('Generating sitemap...')

  let businesses = [], posts = [], events = []

  if (SUPABASE_AVAILABLE) {
    // 1. Businesses
    businesses = (await fetchRows('gostoso_businesses', 'slug,updated_at'))
      .filter(b => enderecoNoSitemap('negocio', b.slug))
    console.log(`  → ${businesses.length} businesses`)

    // 2. Published blog posts
    posts = await fetchRows(
      'gostoso_blog_posts',
      'slug,published_at',
      '&is_published=eq.true'
    )
    posts = posts.filter(p => enderecoNoSitemap('blog', p.slug))
    console.log(`  → ${posts.length} blog posts`)

    // 3. Active events (keyed by UUID, no slug)
    events = await fetchRows(
      'gostoso_events',
      'id,created_at',
      '&active=eq.true'
    )
    console.log(`  → ${events.length} events`)
  } else {
    console.log('  → Skipping DB queries (Supabase env vars not set)')
  }

  const today = new Date().toISOString().slice(0, 10)
  const sections = []

  // Static pages
  sections.push('  <!-- ===== Static pages ===== -->')
  for (const { path, freq, priority } of STATIC_PAGES) {
    sections.push(urlGroup(path, freq, priority))
  }

  // Contrate category pages
  sections.push('\n  <!-- ===== Contrate category pages ===== -->')
  for (const categoria of CONTRATE_CATEGORIAS) {
    sections.push(urlGroup(`/contrate/${categoria}`, 'weekly', '0.6'))
  }

  // Business pages
  sections.push('\n  <!-- ===== Business pages ===== -->')
  for (const b of businesses) {
    if (!b.slug) continue
    sections.push(urlGroup(`/negocio/${b.slug}`, 'weekly', '0.8', dataDeAtualizacao(b.updated_at, today)))
  }

  // Blog posts
  if (posts.length) {
    sections.push('\n  <!-- ===== Blog posts ===== -->')
    for (const p of posts) {
      if (!p.slug) continue
      // O post nao tem data de atualizacao no banco: vale a de publicacao.
      const date = dataDeAtualizacao(p.published_at, today)
      const traduzida = entradaSitemapDoPost(p.slug, BLOG_TRADUCOES, BASE_URL)
      sections.push(
        traduzida
          ? urlEntradaTraduzida(traduzida, 'monthly', '0.6', date)
          : urlGroup(`/blog/${p.slug}`, 'monthly', '0.6', date)
      )
    }
  }

  // Events
  if (events.length) {
    sections.push('\n  <!-- ===== Events ===== -->')
    for (const e of events) {
      if (!e.id) continue
      // Data do registro, nunca a do evento (starts_at pode ser no futuro).
      const date = dataDeAtualizacao(e.created_at, today)
      sections.push(urlGroup(`/evento/${e.id}`, 'weekly', '0.7', date))
    }
  }

  const totalUrls =
    STATIC_PAGES.length * 3 +
    CONTRATE_CATEGORIAS.length * 3 +
    businesses.filter(b => b.slug).length * 3 +
    posts
      .filter(p => p.slug)
      .reduce((n, p) => n + (entradaSitemapDoPost(p.slug, BLOG_TRADUCOES, BASE_URL) ? 1 : 3), 0) +
    events.filter(e => e.id).length * 3

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated ${today} — ${totalUrls} URLs (${totalUrls / 3 | 0} pages × 3 locales) -->
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">

${sections.join('\n')}

</urlset>
`

  const outPath = resolve(ROOT, 'public', 'sitemap.xml')
  writeFileSync(outPath, xml, 'utf-8')
  console.log(
    `Sitemap written → public/sitemap.xml  ` +
    `(${totalUrls} URLs | ${CONTRATE_CATEGORIAS.length} contrate categories | ` +
    `${businesses.length} businesses | ${posts.length} posts | ${events.length} events)`
  )
}

main().catch(err => {
  console.error('Sitemap generation failed:', err.message)
  process.exit(1)
})
