import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { textosCapaSemCarro } from './capa-sem-carro'
import { idiomaDoSlug, slugNoIdioma, urlDoPost, visivelNoIdioma } from './traducoes'

const ROTA = readFileSync(path.resolve(import.meta.dirname, '../../../app/api/og/[rota]/route.tsx'), 'utf8')

describe('capa do post "sem carro" (rota /api/og/blog-sem-carro)', () => {
  it('tem titulo e subtitulo nos tres idiomas, todos diferentes', () => {
    const titulos = new Set<string>()
    for (const lang of ['pt', 'es', 'en'] as const) {
      const { titulo, subtitulo } = textosCapaSemCarro(lang)
      expect(titulo).toContain('São Miguel do Gostoso')
      expect(subtitulo.length).toBeGreaterThan(10)
      titulos.add(titulo)
    }
    expect(titulos.size).toBe(3)
  })

  it('titulo em pt e o do post', () => {
    expect(textosCapaSemCarro('pt').titulo).toBe('São Miguel do Gostoso sem carro: como se locomover')
  })

  it('a rota aceita blog-sem-carro e continua com as tres anteriores', () => {
    const lista = ROTA.match(/const ROTAS = \[([^\]]*)\]/)?.[1] ?? ''
    for (const r of ['home', 'explore', 'blog-mares', 'blog-sem-carro']) expect(lista).toContain(`'${r}'`)
    expect(ROTA).toContain("rota === 'blog-sem-carro'")
  })

  it('o titulo cabe em duas linhas de 64 px na largura util (1056 px)', () => {
    // 64 px de fonte: largura media de um caractere perto de 0,5 em (32 px); duas linhas = ~66 caracteres.
    for (const lang of ['pt', 'es', 'en'] as const) expect(textosCapaSemCarro(lang).titulo.length).toBeLessThanOrEqual(66)
  })
})

describe('trio de slugs do post "sem carro" em blog-traducoes.json', () => {
  const SLUGS = {
    pt: 'sao-miguel-do-gostoso-sem-carro',
    es: 'sao-miguel-do-gostoso-sin-coche',
    en: 'sao-miguel-do-gostoso-without-a-car',
  } as const

  it('liga os tres slugs, de qualquer um para qualquer um', () => {
    for (const de of ['pt', 'es', 'en'] as const) {
      expect(idiomaDoSlug(SLUGS[de])).toBe(de)
      for (const para of ['pt', 'es', 'en'] as const) expect(slugNoIdioma(SLUGS[de], para)).toBe(SLUGS[para])
    }
  })

  it('a URL de cada idioma usa o slug do idioma (base do hreflang)', () => {
    expect(urlDoPost(SLUGS.pt, 'pt')).toBe('https://www.vivegostoso.com.br/blog/sao-miguel-do-gostoso-sem-carro')
    expect(urlDoPost(SLUGS.es, 'es')).toBe('https://www.vivegostoso.com.br/es/blog/sao-miguel-do-gostoso-sin-coche')
    expect(urlDoPost(SLUGS.en, 'en')).toBe('https://www.vivegostoso.com.br/en/blog/sao-miguel-do-gostoso-without-a-car')
  })

  it('o post de cada idioma so aparece no proprio idioma', () => {
    expect(visivelNoIdioma(SLUGS.es, 'pt')).toBe(false)
    expect(visivelNoIdioma(SLUGS.es, 'es')).toBe(true)
    expect(visivelNoIdioma(SLUGS.en, 'es')).toBe(false)
  })
})
