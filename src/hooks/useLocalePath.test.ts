import { describe, expect, it } from 'vitest'
import { caminhoNoIdioma } from './useLocalePath'

describe('caminhoNoIdioma', () => {
  it('a area de cadastro nao ganha prefixo de idioma', () => {
    for (const idioma of ['pt', 'en', 'es'] as const) {
      expect(caminhoNoIdioma('/cadastre', idioma)).toBe('/cadastre')
      expect(caminhoNoIdioma('/cadastre/profissional?categoria=eletrica', idioma)).toBe('/cadastre/profissional?categoria=eletrica')
      expect(caminhoNoIdioma('/cadastre/claim/x', idioma)).toBe('/cadastre/claim/x')
    }
  })

  it('o resto continua com prefixo', () => {
    expect(caminhoNoIdioma('/come', 'en')).toBe('/en/come')
    expect(caminhoNoIdioma('/', 'es')).toBe('/es')
    expect(caminhoNoIdioma('/en/come', 'en')).toBe('/en/come')
    expect(caminhoNoIdioma('/come', 'pt')).toBe('/come')
    expect(caminhoNoIdioma('/cadastrex', 'en')).toBe('/en/cadastrex')
  })
})
