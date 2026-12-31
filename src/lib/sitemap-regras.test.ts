import { describe, expect, it } from 'vitest'
import { dataDeAtualizacao, enderecoNoSitemap } from '../../scripts/sitemap-regras.mjs'

describe('regras do sitemap', () => {
  it('endereco aposentado fica fora, o sucessor fica dentro', () => {
    expect(enderecoNoSitemap('blog', 'reveillon-sao-miguel-do-gostoso-2026')).toBe(false)
    expect(enderecoNoSitemap('blog', 'new-years-eve-sao-miguel-do-gostoso-2026')).toBe(false)
    expect(enderecoNoSitemap('blog', 'nochevieja-sao-miguel-do-gostoso-2026')).toBe(false)
    expect(enderecoNoSitemap('blog', 'reveillon-sao-miguel-do-gostoso-2027-festas-e-ingressos')).toBe(true)
    expect(enderecoNoSitemap('negocio', 'o-jardim-do-serido')).toBe(false)
    expect(enderecoNoSitemap('negocio', 'serido-praia')).toBe(true)
  })
})

describe('lastmod', () => {
  it('sai da data do registro, sem hora', () => {
    expect(dataDeAtualizacao('2026-12-01T18:22:11.5+00:00', '2026-12-23')).toBe('2026-12-01')
    expect(dataDeAtualizacao('2026-12-23T00:00:00Z', '2026-12-23')).toBe('2026-12-23')
  })

  it('sem data conhecida ou com data no futuro, fica sem lastmod', () => {
    expect(dataDeAtualizacao(null, '2026-12-23')).toBe('')
    expect(dataDeAtualizacao(undefined, '2026-12-23')).toBe('')
    expect(dataDeAtualizacao('2027-01-01T03:00:00+00:00', '2026-12-23')).toBe('')
  })
})
