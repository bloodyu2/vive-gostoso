import { describe, expect, it, vi } from 'vitest'
import { getBlogPosts } from '@/lib/supabase/queries'

/* 23/12/2026: o /blog saia com 6 posts em portugues no HTML, de 22 publicados,
   porque a consulta parava nos 20 mais recentes dos tres idiomas juntos. */
vi.mock('@/lib/supabase/publico', () => {
  const linhas = Array.from({ length: 90 }, (_, i) => ({ id: String(i), slug: `post-${i}` }))
  const consulta = {
    select: () => consulta,
    eq: () => consulta,
    in: () => consulta,
    notIn: () => consulta,
    order: () => consulta,
    limit: (n: number) => Promise.resolve({ data: linhas.slice(0, n), error: null }),
    then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: linhas, error: null }).then(ok),
  }
  return { clientePublico: () => ({ from: () => consulta }) }
})

describe('lista do /blog', () => {
  it('leva todos os posts publicados para o HTML do servidor', async () => {
    expect(await getBlogPosts()).toHaveLength(90)
  })
})
