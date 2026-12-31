// src/lib/supabase/queries.ts
// Server-side Supabase queries for Next.js SSG/ISR pages
// KAN-463: as leituras publicas usam o cliente anonimo com cache de dados
// (clientePublico), e nao mais o cliente com cookies: o resultado e o mesmo que o
// visitante anonimo ja via, e deixa de ir ao banco a cada visita.
import { clientePublico } from '@/lib/supabase/publico'
import { redirect } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'
import { indexarParametros, type Parametro } from '@/lib/parametros'
import type { Business, GostosoEvent, FundEntry, ServiceListing, JobListing, BlogPost } from '@/types/database'
import { negocioAposentado } from '@/lib/enderecos-aposentados'
import { PUBLIC_BUSINESS_COLUMNS_WITH_CATEGORY } from '@/lib/supabase/business-columns'
import { filtroDeIdioma, type IdiomaBlog } from '@/lib/blog/traducoes'

// ─── Businesses ──────────────────────────────────────────────────────────────

export async function getBusinessesByVerb(verb: string): Promise<Business[]> {
  const supabase = clientePublico()

  const { data: cats, error: catError } = await supabase
    .from('gostoso_categories')
    .select('id')
    .eq('verb', verb.toLowerCase())

  if (catError) { console.error('[getBusinessesByVerb] categories', catError.message); return [] }

  const catIds = ((cats ?? []) as { id: string }[]).map(c => c.id)
  if (!catIds.length) return []

  /* COM a categoria: esta consulta alimenta o `initialData` de useBusinesses,
     que nao refaz a busca no cliente. Sem o join, `b.category` chegava vazio e
     o chip de categoria do card nunca aparecia em /come, /fique e /passeie, nem
     a linha de categoria da capa tipografica. */
  const { data, error } = await supabase
    .from('gostoso_businesses')
    .select(PUBLIC_BUSINESS_COLUMNS_WITH_CATEGORY)
    .eq('active', true)
    .eq('is_published', true)
    .in('category_id', catIds)
    .order('is_featured', { ascending: false })
    .order('display_order', { ascending: true })

  if (error) { console.error('[getBusinessesByVerb] businesses', error.message); return [] }
  return ((data ?? []) as unknown as Business[]).filter(b => !negocioAposentado(b.slug))
}

export async function getBusinessSlugs(limit = 50): Promise<string[]> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_businesses')
    .select('slug')
    .eq('active', true)
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .limit(limit)
  if (error) { console.error('[getBusinessSlugs]', error.message); return [] }
  return data?.map((b) => b.slug) ?? []
}

export async function getBusiness(slug: string): Promise<Business | null> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_businesses')
    .select(PUBLIC_BUSINESS_COLUMNS_WITH_CATEGORY)
    .eq('slug', slug)
    .eq('active', true)
    .eq('is_published', true)
    .maybeSingle()
  if (error) { console.error('[getBusiness]', error.message); return null }
  return data as Business | null
}

export async function getBusinessesForMap(): Promise<Array<Pick<Business, 'id' | 'name' | 'slug' | 'lat' | 'lng' | 'cover_url' | 'category_id' | 'is_featured' | 'active' | 'is_published' | 'opening_hours'> & { category: Business['category'] }>> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_businesses')
    .select('id, name, slug, lat, lng, cover_url, category_id, is_featured, active, is_published, opening_hours, category:gostoso_categories(*)')
    .eq('active', true)
    .eq('is_published', true)
    .not('lat', 'is', null)
    .not('lng', 'is', null)
  if (error) { console.error('[getBusinessesForMap]', error.message); return [] }
  return (data ?? []) as unknown as Array<Pick<Business, 'id' | 'name' | 'slug' | 'lat' | 'lng' | 'cover_url' | 'category_id' | 'is_featured' | 'active' | 'is_published' | 'opening_hours'> & { category: Business['category'] }>
}

// ─── Events ──────────────────────────────────────────────────────────────────

export async function getEventIds(limit = 100): Promise<string[]> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_events')
    .select('id')
    .eq('active', true)
    .limit(limit)
  if (error) { console.error('[getEventIds]', error.message); return [] }
  return data?.map((e) => e.id as string) ?? []
}

export async function getEvent(id: string): Promise<GostosoEvent | null> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_events')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) { console.error('[getEvent]', error.message); return null }
  return data as GostosoEvent | null
}

// ─── Blog ────────────────────────────────────────────────────────────────────

/** Todos os posts publicados no idioma (sem `limit`, nenhum corte), para o /blog
 *  linkar cada um no HTML. Sem `content`: o cartao nao usa, e com todos os posts
 *  ele pesaria na pagina. */
export async function getBlogPosts(lang: IdiomaBlog = 'pt', limit?: number): Promise<BlogPost[]> {
  const supabase = clientePublico()
  const filtro = filtroDeIdioma(lang)
  const base = supabase
    .from('gostoso_blog_posts')
    .select('id, title, slug, excerpt, cover_url, published_at, tags, author, is_published, created_at')
    .eq('is_published', true)
  const filtrada = filtro.operador === 'in'
    ? base.in('slug', filtro.slugs)
    : base.notIn('slug', filtro.slugs)
  const ordenada = filtrada.order('published_at', { ascending: false })
  const { data, error } = await (limit === undefined ? ordenada : ordenada.limit(limit))
  if (error) { console.error('[getBlogPosts]', error.message); return [] }
  return (data ?? []) as BlogPost[]
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()
  if (error) { console.error('[getBlogPost]', error.message); return null }
  return data as BlogPost | null
}

// ─── Fund entries ─────────────────────────────────────────────────────────────

export async function getFundEntries(): Promise<FundEntry[]> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_fund_entries')
    .select('*')
    .order('entry_date', { ascending: false })
  if (error) { console.error('[getFundEntries]', error.message); return [] }
  return (data ?? []) as FundEntry[]
}

// ─── Services & Jobs ─────────────────────────────────────────────────────────

export async function getServices(): Promise<ServiceListing[]> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_service_listings')
    .select('*')
    .eq('is_active', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) { console.error('[getServices]', error.message); return [] }
  return (data ?? []) as ServiceListing[]
}

export async function getJobs(): Promise<JobListing[]> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_job_listings')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
  if (error) { console.error('[getJobs]', error.message); return [] }
  return (data ?? []) as JobListing[]
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export async function requireAdmin(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data: profile, error } = await supabase
    .from('gostoso_profiles')
    .select('role')
    .eq('auth_user_id', userId)
    .maybeSingle()

  if (error) throw error
  if (profile?.role !== 'admin') {
    redirect('/cadastre/painel')
  }
}

/** Pagina da equipe que aprova vantagens: admin ou aprovador (gostoso_pode_aprovar, KAN-917). */
export async function requireAprovador(supabase: SupabaseClient): Promise<void> {
  const { data, error } = await supabase.rpc('gostoso_pode_aprovar')
  if (error) throw error
  if (data !== true) {
    redirect('/cadastre/painel')
  }
}

// ─── Parametros do produto ───────────────────────────────────────────────────

/** Preco e percentual, para o servidor entregar ja no HTML. Sem isto a pagina
 *  institucional sai sem numero e ele so aparece depois da hidratacao. */
export async function getParametrosProduto(): Promise<Record<string, number>> {
  const supabase = clientePublico()
  const { data, error } = await supabase
    .from('gostoso_parametros_produto')
    .select('chave, valor, unidade')
  if (error) { console.error('[getParametrosProduto]', error.message); return {} }
  return indexarParametros((data ?? []) as Parametro[])
}
