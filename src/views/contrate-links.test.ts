// @vitest-environment node
// SEO, 23/12/2026: o HTML do servidor de /contrate tem de trazer <a href> para
// cada categoria do sitemap e para cada item das listas, sem depender de clique.
import { createElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { I18nPorIdioma } from '@/components/i18n/i18n-por-idioma'
import { PROFESSIONAL_CATEGORIES } from '@/types/professional'
import Contrate from './Contrate'
import '@/i18n'

vi.mock('next/navigation', () => ({ usePathname: () => '/en/contrate', useRouter: () => ({}) }))
vi.mock('@/lib/supabase', () => ({ supabase: {} }))

const cliente = new QueryClient()
const html = renderToString(
  createElement(
    QueryClientProvider,
    { client: cliente },
    createElement(I18nPorIdioma, {
      lang: 'en',
      children: createElement(Contrate, {
        profissionais: [{
          id: 'p1', slug: 'fulana', display_name: 'Fulana', headline: 'x', category: 'eletrica',
          specialties: [], review_count: 0, rating_avg: 0, whatsapp: null,
        }] as never,
        empresas: [{
          id: 'e1', name: 'Empresa', slug: 'empresa', description: null, whatsapp: null,
          business_type: 'service_company', category: null,
        }],
        servicos: [],
      }),
    }),
  ),
)

describe('links de /contrate no HTML do servidor', () => {
  it('tem um link para cada categoria, no idioma da pagina', () => {
    for (const categoria of PROFESSIONAL_CATEGORIES) {
      expect(html, categoria).toContain(`href="/en/contrate/${categoria}"`)
    }
  })

  it('tem o link do profissional e o da empresa, mesmo com a aba fechada', () => {
    expect(html).toContain('href="/en/contrate/profissional/fulana"')
    expect(html).toContain('href="/en/negocio/empresa"')
  })

  it('nao linka o cadastro com prefixo de idioma', () => {
    expect(html).not.toContain('href="/en/cadastre')
    expect(html).toContain('href="/cadastre"')
  })
})

describe('listas de /contrate depois de carregar no navegador', () => {
  it('o que veio do servidor entra como velho, para a consulta rodar de novo', () => {
    for (const chave of [['professionals', 'all'], ['service-companies'], ['services', undefined]]) {
      const consulta = cliente.getQueryCache().find({ queryKey: chave, exact: true })
      expect(consulta?.state.data, String(chave[0])).toBeDefined()
      expect(consulta?.state.dataUpdatedAt, String(chave[0])).toBe(0)
    }
  })
})

// /contrate/{categoria} abre ja filtrada: o link tem de sair no HTML tambem la.
describe('links de /contrate/{categoria} no HTML do servidor', () => {
  const pessoa = (slug: string, category: string) => ({
    id: slug, slug, display_name: slug, headline: 'x', category,
    specialties: [], review_count: 0, rating_avg: 0, whatsapp: null,
  })
  const filtrada = renderToString(
    createElement(
      QueryClientProvider,
      { client: new QueryClient() },
      createElement(I18nPorIdioma, {
        lang: 'en',
        children: createElement(Contrate, {
          categoriaInicial: 'eletrica',
          profissionais: [pessoa('fulana', 'eletrica'), pessoa('beltrano', 'outro')] as never,
          empresas: [],
          servicos: [],
        }),
      }),
    ),
  )

  it('linka quem e da categoria e nao linka quem e de outra', () => {
    expect(filtrada).toContain('href="/en/contrate/profissional/fulana"')
    expect(filtrada).not.toContain('href="/en/contrate/profissional/beltrano"')
  })
})

