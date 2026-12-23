import { describe, expect, it } from 'vitest'
import { enderecoNoSitemap } from '../../scripts/sitemap-regras.mjs'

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
