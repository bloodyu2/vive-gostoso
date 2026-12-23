import { describe, expect, it } from 'vitest'
import {
  idiomaDoSlug,
  slugNoIdioma,
  visivelNoIdioma,
  urlDoPost,
  alternatesDoPost,
  inLanguageDoPost,
  soEmPortugues,
} from './traducoes'

const B = 'https://www.vivegostoso.com.br'
const PT = 'tabua-de-mares-sao-miguel-do-gostoso'
const ES = 'tabla-de-mareas-sao-miguel-do-gostoso'
const EN = 'tide-table-sao-miguel-do-gostoso'
/** Post escrito so em portugues: nao esta em nenhum grupo de src/data/blog-traducoes.json. */
const SOLTO = 'sao-miguel-do-gostoso-com-criancas'

describe('traducoes do blog', () => {
  it('idiomaDoSlug', () => {
    expect(idiomaDoSlug(PT)).toBe('pt')
    expect(idiomaDoSlug(ES)).toBe('es')
    expect(idiomaDoSlug(EN)).toBe('en')
    expect(idiomaDoSlug(SOLTO)).toBe('pt')
  })

  it('slugNoIdioma', () => {
    expect(slugNoIdioma(PT, 'en')).toBe(EN)
    expect(slugNoIdioma(EN, 'es')).toBe(ES)
    expect(slugNoIdioma(ES, 'pt')).toBe(PT)
    expect(slugNoIdioma(SOLTO, 'en')).toBe(SOLTO)
  })

  it('visivelNoIdioma', () => {
    expect(visivelNoIdioma(PT, 'pt')).toBe(true)
    expect(visivelNoIdioma(PT, 'en')).toBe(false)
    expect(visivelNoIdioma(EN, 'en')).toBe(true)
    expect(visivelNoIdioma(ES, 'pt')).toBe(false)
    // post sem grupo foi escrito so em portugues: aparece so em pt
    expect(visivelNoIdioma(SOLTO, 'pt')).toBe(true)
    expect(visivelNoIdioma(SOLTO, 'en')).toBe(false)
    expect(visivelNoIdioma(SOLTO, 'es')).toBe(false)
  })

  it('urlDoPost com prefixo', () => {
    expect(urlDoPost(PT, 'pt')).toBe(`${B}/blog/${PT}`)
    expect(urlDoPost(EN, 'en')).toBe(`${B}/en/blog/${EN}`)
    expect(urlDoPost(ES, 'es')).toBe(`${B}/es/blog/${ES}`)
  })

  it('alternatesDoPost de grupo aponta cada idioma pro seu slug', () => {
    const esperado = {
      'pt-BR': `${B}/blog/${PT}`,
      en: `${B}/en/blog/${EN}`,
      es: `${B}/es/blog/${ES}`,
      'x-default': `${B}/blog/${PT}`,
    }
    expect(alternatesDoPost(PT)).toEqual(esperado)
    expect(alternatesDoPost(EN)).toEqual(esperado)
    expect(alternatesDoPost(ES)).toEqual(esperado)
  })

  it('alternatesDoPost de post so em portugues traz so pt-BR e x-default, sem en nem es', () => {
    expect(alternatesDoPost(SOLTO)).toEqual({
      'pt-BR': `${B}/blog/${SOLTO}`,
      'x-default': `${B}/blog/${SOLTO}`,
    })
  })

  it('soEmPortugues: so o post fora de grupo', () => {
    expect(soEmPortugues(SOLTO)).toBe(true)
    for (const s of [PT, ES, EN]) expect(soEmPortugues(s)).toBe(false)
  })

  it('inLanguageDoPost', () => {
    expect(inLanguageDoPost(PT, 'pt')).toBe('pt-BR')
    expect(inLanguageDoPost(EN, 'en')).toBe('en')
    expect(inLanguageDoPost(ES, 'es')).toBe('es')
    // post so em portugues e pt-BR mesmo se alguem pedir o idioma errado
    expect(inLanguageDoPost(SOLTO, 'en')).toBe('pt-BR')
  })
})

describe('normalizarIdioma', () => {
  it('reduz variantes a pt/en/es', async () => {
    const { normalizarIdioma } = await import('./traducoes')
    expect(normalizarIdioma('pt-BR')).toBe('pt')
    expect(normalizarIdioma('en-US')).toBe('en')
    expect(normalizarIdioma('es')).toBe('es')
    expect(normalizarIdioma('fr')).toBe('pt')
    expect(normalizarIdioma(undefined)).toBe('pt')
  })
})
