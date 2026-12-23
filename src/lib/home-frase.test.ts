import { describe, expect, it } from 'vitest'
import pt from '@/locales/pt.json'

describe('frase da home', () => {
  it('o subtitulo leva "O que fazer em São Miguel do Gostoso" (SEO, 23/12/2026)', () => {
    expect(pt.home.hero_sub).toContain('O que fazer em São Miguel do Gostoso')
  })
})
