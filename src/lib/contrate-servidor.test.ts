// Ressalva do Balaio Dev em 23/12/2026: o que o servidor le vai inteiro no HTML,
// entao a consulta de profissionais pede so o que o cartao mostra.
import { describe, expect, it, vi } from 'vitest'
import { dadosDoContrate } from './contrate-servidor'

const pedidos = new Map<string, string>()
vi.mock('@/lib/supabase/publico', () => ({
  clientePublico: () => ({
    from: (tabela: string) => {
      const consulta = {
        select: (colunas: string) => { pedidos.set(tabela, colunas); return consulta },
        eq: () => consulta,
        order: () => consulta,
        then: (ok: (r: { data: never[]; error: null }) => unknown) => ok({ data: [], error: null }),
      }
      return consulta
    },
  }),
}))
vi.mock('@/lib/supabase/queries', () => ({ getServices: async () => [] }))

describe('dados de /contrate lidos no servidor', () => {
  it('pede do profissional so as colunas do cartao', async () => {
    await dadosDoContrate()
    const colunas = pedidos.get('gostoso_professionals')!.split(',').map(c => c.trim()).sort()
    expect(colunas).toEqual(
      ['category', 'display_name', 'headline', 'id', 'rating_avg', 'review_count', 'slug', 'specialties', 'whatsapp'],
    )
  })
})
