/**
 * As capas de compartilhamento moram em /api/og. Com `Disallow: /api/` sozinho o Google
 * não as buscava. A regra mais longa que casa com o endereço vence (RFC 9309), então
 * `Allow: /api/og` libera só as capas.
 */
import { describe, expect, it } from 'vitest'
import robots from '../../app/robots'

const [regra] = [robots().rules].flat()
const lista = (v: string | string[] | undefined) => [v ?? []].flat()

function liberado(caminho: string): boolean {
  const maior = (padroes: string[]) =>
    Math.max(-1, ...padroes.filter((p) => caminho.startsWith(p)).map((p) => p.length))
  return maior(lista(regra.allow)) >= maior(lista(regra.disallow))
}

describe('robots.txt', () => {
  it('libera as capas de compartilhamento', () => {
    expect(liberado('/api/og/home?lang=pt')).toBe(true)
    expect(liberado('/api/og/blog-bate-volta?lang=en')).toBe(true)
  })

  it('mantém o resto de /api/ e a área logada fora do rastreio', () => {
    expect(liberado('/api/csp-report')).toBe(false)
    expect(liberado('/api/guia')).toBe(false)
    expect(liberado('/api/revalidar')).toBe(false)
    expect(liberado('/cadastre/painel')).toBe(false)
  })

  it('deixa o resto do site aberto', () => {
    expect(liberado('/')).toBe(true)
    expect(liberado('/en/blog')).toBe(true)
  })
})
