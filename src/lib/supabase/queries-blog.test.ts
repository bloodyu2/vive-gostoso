import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import grupos from '@/data/blog-traducoes.json'

const estado = vi.hoisted(() => ({ cliente: null as unknown as SupabaseClient }))

vi.mock('next/navigation', () => ({
  redirect: () => {
    throw new Error('redirect')
  },
}))
vi.mock('@/lib/supabase/publico', () => ({
  clientePublico: () => estado.cliente,
}))

import { getBlogPosts } from './queries'

type Chamada = {
  tabela?: string
  select?: string
  filtros: Array<[string, unknown]>
  in?: [string, string[]]
  notIn?: [string, string[]]
  ordem?: [string, unknown]
  limite?: number
  passos: string[]
}

function cliente(
  resultado: { data: unknown; error: { message: string } | null },
  chamada: Chamada,
): SupabaseClient {
  const consulta: Record<string, unknown> = {
    select: (s: string) => {
      chamada.select = s
      chamada.passos.push('select')
      return consulta
    },
    eq: (c: string, v: unknown) => {
      chamada.filtros.push([c, v])
      chamada.passos.push('eq')
      return consulta
    },
    in: (c: string, v: string[]) => {
      chamada.in = [c, v]
      chamada.passos.push('in')
      return consulta
    },
    notIn: (c: string, v: string[]) => {
      chamada.notIn = [c, v]
      chamada.passos.push('notIn')
      return consulta
    },
    order: (c: string, o: unknown) => {
      chamada.ordem = [c, o]
      chamada.passos.push('order')
      return consulta
    },
    limit: (n: number) => {
      chamada.limite = n
      chamada.passos.push('limit')
      return consulta
    },
    then: (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
      Promise.resolve(resultado).then(resolve, reject),
  }
  return {
    from: (t: string) => {
      chamada.tabela = t
      chamada.passos.push('from')
      return consulta
    },
  } as unknown as SupabaseClient
}

const GRUPOS = grupos as Array<{ pt: string; es: string; en: string }>
const EN = GRUPOS.map((g) => g.en)
const ES = GRUPOS.map((g) => g.es)
const PT = GRUPOS.map((g) => g.pt)

describe('getBlogPosts filtra o idioma antes do limite (KAN-1227)', () => {
  beforeEach(() => {
    estado.cliente = null as unknown as SupabaseClient
  })

  it('en consulta so os slugs do grupo em ingles, sem limite por padrao', async () => {
    const c: Chamada = { filtros: [], passos: [] }
    estado.cliente = cliente({ data: [{ slug: EN[0] }], error: null }, c)

    const posts = await getBlogPosts('en')

    expect(c.tabela).toBe('gostoso_blog_posts')
    expect(c.filtros).toEqual([['is_published', true]])
    expect(c.in).toEqual(['slug', EN])
    expect(c.notIn).toBeUndefined()
    expect(c.ordem?.[0]).toBe('published_at')
    expect(c.ordem?.[1]).toMatchObject({ ascending: false })
    expect(c.limite).toBeUndefined()
    expect(posts).toEqual([{ slug: EN[0] }])
  })

  it('es filtra os slugs do espanhol antes de aplicar o limite', async () => {
    const c: Chamada = { filtros: [], passos: [] }
    estado.cliente = cliente({ data: [], error: null }, c)

    await getBlogPosts('es', 10)

    expect(c.in).toEqual(['slug', ES])
    expect(c.limite).toBe(10)
    expect(c.passos.indexOf('in')).toBeLessThan(c.passos.indexOf('limit'))
  })

  it('pt exclui os slugs de en e es e mantem os posts so em portugues', async () => {
    const c: Chamada = { filtros: [], passos: [] }
    estado.cliente = cliente({ data: [], error: null }, c)

    await getBlogPosts('pt')

    expect(c.notIn?.[0]).toBe('slug')
    expect(c.notIn?.[1]).toEqual(expect.arrayContaining([...EN, ...ES]))
    for (const slug of PT) expect(c.notIn?.[1]).not.toContain(slug)
    expect(c.in).toBeUndefined()
  })

  it('erro do banco devolve lista vazia', async () => {
    const c: Chamada = { filtros: [], passos: [] }
    estado.cliente = cliente({ data: null, error: { message: 'permission denied' } }, c)

    expect(await getBlogPosts('en')).toEqual([])
  })
})
