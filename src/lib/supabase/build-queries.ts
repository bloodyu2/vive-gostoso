// src/lib/supabase/build-queries.ts
// Supabase client for build-time use (generateStaticParams + page rendering).
// Does NOT use cookies() — safe to call during next build AND at ISR render time.
import { createClient } from '@supabase/supabase-js'
import type { Business, GostosoEvent, BlogPost } from '@/types/database'
import type { Professional } from '@/types/professional'
import { PUBLIC_BUSINESS_COLUMNS_WITH_CATEGORY } from './business-columns'
import { fetchDaVitrine } from './publico'

/* KAN-463: as mesmas leituras rodam a cada visita (o HTML e dinamico pelo nonce
   de CSP), entao a resposta fica no cache de dados do Next, com a tag da vitrine. */
function getBuildClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: fetchDaVitrine() } }
  )
}

export async function getBusinessSlugsForBuild(limit = 200): Promise<string[]> {
  try {
    const client = getBuildClient()
    const { data, error } = await client
      .from('gostoso_businesses')
      .select('slug')
      .eq('active', true)
      .eq('is_published', true)
      .order('is_featured', { ascending: false })
      .limit(limit)
    if (error) { console.error('[build] getBusinessSlugs:', error.message); return [] }
    return (data ?? []).map((b: { slug: string }) => b.slug)
  } catch (e) {
    console.error('[build] getBusinessSlugs exception:', e)
    return []
  }
}

export async function getBlogSlugsForBuild(): Promise<string[]> {
  try {
    const client = getBuildClient()
    const { data, error } = await client
      .from('gostoso_blog_posts')
      .select('slug')
      .eq('is_published', true)
      .order('published_at', { ascending: false })
    if (error) { console.error('[build] getBlogSlugs:', error.message); return [] }
    return (data ?? []).map((p: { slug: string }) => p.slug)
  } catch (e) {
    console.error('[build] getBlogSlugs exception:', e)
    return []
  }
}

export async function getEventIdsForBuild(): Promise<string[]> {
  try {
    const client = getBuildClient()
    const { data, error } = await client
      .from('gostoso_events')
      .select('id')
      .eq('active', true)
      .order('starts_at', { ascending: false })
    if (error) { console.error('[build] getEventIds:', error.message); return [] }
    return (data ?? []).map((e: { id: string }) => e.id)
  } catch (e) {
    console.error('[build] getEventIds exception:', e)
    return []
  }
}

// ─── Page-level data fetching (no cookies, safe for SSG/ISR) ─────────────────

export async function getBusinessForPage(slug: string): Promise<Business | null> {
  try {
    const client = getBuildClient()
    const { data, error } = await client
      .from('gostoso_businesses')
      .select(PUBLIC_BUSINESS_COLUMNS_WITH_CATEGORY)
      .eq('slug', slug)
      .eq('active', true)
      .eq('is_published', true)
      .maybeSingle()
    if (error) { console.error('[build] getBusiness:', error.message); return null }
    return data as Business | null
  } catch (e) {
    console.error('[build] getBusiness exception:', e)
    return null
  }
}

export async function getProfessionalForPage(slug: string): Promise<Professional | null> {
  try {
    const client = getBuildClient()
    const { data, error } = await client
      .from('gostoso_professionals')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle()
    if (error) { console.error('[build] getProfessional:', error.message); return null }
    return data as Professional | null
  } catch (e) {
    console.error('[build] getProfessional exception:', e)
    return null
  }
}

export async function getBlogPostForPage(slug: string): Promise<BlogPost | null> {
  try {
    const client = getBuildClient()
    const { data, error } = await client
      .from('gostoso_blog_posts')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle()
    if (error) { console.error('[build] getBlogPost:', error.message); return null }
    return data as BlogPost | null
  } catch (e) {
    console.error('[build] getBlogPost exception:', e)
    return null
  }
}

/* KAN-1149: a coluna e uuid. Um id como "null" na URL nao chega ao banco: vira 404 direto. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function getEventForPage(id: string): Promise<GostosoEvent | null> {
  if (!UUID.test(id)) return null
  try {
    const client = getBuildClient()
    const { data, error } = await client
      .from('gostoso_events')
      .select('*')
      .eq('id', id)
      .maybeSingle()
    if (error) { console.error('[build] getEvent:', error.message); return null }
    return data as GostosoEvent | null
  } catch (e) {
    console.error('[build] getEvent exception:', e)
    return null
  }
}
