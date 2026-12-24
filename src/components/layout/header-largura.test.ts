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
  it('a linha de desktop não liga antes de 1280 px', () => {
    expect(desktop).toContain('className="hidden xl:flex ')
  })

  it('a linha compacta e a gaveta vão até onde o desktop começa', () => {
    expect(compacto).toContain('className="flex xl:hidden ')
    expect(fonte).toContain('className="xl:hidden fixed inset-0 ')
    expect(fonte).not.toMatch(/(md|lg):(hidden|flex) (fixed|items-center)/)
  })

  it('a troca de idioma fica à vista na linha compacta a partir de 768 px', () => {
    expect(compacto).toContain('<div className="hidden md:block">')
    expect(compacto).toContain('<LanguageSelector />')
  })

  it('entre 1280 e 1439 px o desktop encolhe o que estourava', () => {
    // rótulo e atalho da busca, mais o link "Negócios" (mesmo destino do botão de cadastro)
    expect(desktop.match(/hidden min-\[1440px\]:inline/g)).toHaveLength(2)
    expect(desktop).toContain('href="/cadastre" className="hidden min-[1440px]:flex ')
  })
})
