import { describe, expect, it } from 'vitest'
import config from '../../next.config'
import { visivelNoIdioma } from './blog/traducoes'
import { negocioAposentado, postAposentado } from './enderecos-aposentados'

const DE_PARA = [
  ['/blog/reveillon-sao-miguel-do-gostoso-2026', '/blog/reveillon-sao-miguel-do-gostoso-2027-festas-e-ingressos'],
  ['/en/blog/new-years-eve-sao-miguel-do-gostoso-2026', '/en/blog/new-years-eve-sao-miguel-do-gostoso-2027-parties-and-tickets'],
  ['/es/blog/nochevieja-sao-miguel-do-gostoso-2026', '/es/blog/nochevieja-sao-miguel-do-gostoso-2027-fiestas-y-entradas'],
  ['/negocio/o-jardim-do-serido', '/negocio/serido-praia'],
  ['/en/negocio/o-jardim-do-serido', '/en/negocio/serido-praia'],
  ['/es/negocio/o-jardim-do-serido', '/es/negocio/serido-praia'],
]

describe('enderecos aposentados', () => {
  it('cada endereco antigo responde 301 para o novo, no mesmo idioma', async () => {
    const redirects = await config.redirects!()
    for (const [de, para] of DE_PARA) {
      const regra = redirects.find((r) => r.source === de)
      expect(regra, de).toMatchObject({ destination: para, statusCode: 301 })
    }
  })

  it('o post de 2026 nao aparece em lista nenhuma, o de 2027 aparece', () => {
    for (const lang of ['pt', 'en', 'es'] as const) {
      expect(visivelNoIdioma('reveillon-sao-miguel-do-gostoso-2026', lang)).toBe(false)
      expect(visivelNoIdioma('new-years-eve-sao-miguel-do-gostoso-2026', lang)).toBe(false)
      expect(visivelNoIdioma('nochevieja-sao-miguel-do-gostoso-2026', lang)).toBe(false)
    }
    expect(visivelNoIdioma('reveillon-sao-miguel-do-gostoso-2027-festas-e-ingressos', 'pt')).toBe(true)
  })

  it('reconhece o slug aposentado sem pegar o que fica', () => {
    expect(postAposentado('reveillon-sao-miguel-do-gostoso-2026')).toBe(true)
    expect(postAposentado('reveillon-sao-miguel-do-gostoso-2027-festas-e-ingressos')).toBe(false)
    expect(negocioAposentado('o-jardim-do-serido')).toBe(true)
    expect(negocioAposentado('serido-praia')).toBe(false)
  })

  it('os enderecos /en e /es do cadastro levam para /cadastre', async () => {
    const redirects = await config.redirects!()
    expect(redirects.find((r) => r.source === '/:lang(en|es)/cadastre')).toMatchObject({
      destination: '/cadastre',
      statusCode: 301,
    })
    expect(redirects.find((r) => r.source === '/:lang(en|es)/cadastre/:path*')).toMatchObject({
      destination: '/cadastre/:path*',
      statusCode: 301,
    })
  })
})
