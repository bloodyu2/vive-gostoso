/**
 * KAN-1256: o cabeçalho de desktop precisa de uns 1390 px (em espanhol). Ligado em 768 px,
 * cortava a conversa, o idioma e o cadastro, sem rolagem lateral que os alcançasse.
 * A medida de verdade é no navegador; aqui ficam as travas do que a corrige.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const fonte = readFileSync(new URL('./header.tsx', import.meta.url), 'utf8')
const desktop = fonte.slice(fonte.indexOf('{/* Desktop */}'), fonte.indexOf('{/* Mobile */}'))
const compacto = fonte.slice(fonte.indexOf('{/* Mobile */}'), fonte.indexOf('</header>'))

describe('cabeçalho nas larguras de tablet', () => {
  it('a linha de desktop não liga antes de 1024 px', () => {
    expect(desktop).toContain('className="hidden lg:flex ')
  })

  it('a linha compacta e a gaveta vão até onde o desktop começa', () => {
    expect(compacto).toContain('className="flex lg:hidden ')
    expect(fonte).toContain('className="lg:hidden fixed inset-0 ')
    expect(fonte).not.toMatch(/md:(hidden|flex) (fixed|items-center)/)
  })

  it('a troca de idioma fica à vista na linha compacta a partir de 768 px', () => {
    expect(compacto).toContain('<div className="hidden md:block">')
    expect(compacto).toContain('<LanguageSelector />')
  })
})
