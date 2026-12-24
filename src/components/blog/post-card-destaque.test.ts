// KAN-1251: o cartao de destaque do blog nao pode esticar a capa com o texto.
// Teste de fonte (o projeto nao tem teste de componente): protege a regra que a
// medicao no navegador provou em 768, 900, 1023, 1024 e 1280 px.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const fonte = readFileSync(join(__dirname, 'PostCard.tsx'), 'utf8')

describe('PostCard destaque (KAN-1251)', () => {
  it('mantem a capa em 1200x630 em qualquer largura, sem esticar', () => {
    expect(fonte).toContain("destaque ? 'aspect-[1200/630]")
    expect(fonte).not.toMatch(/aspect-auto/)
    expect(fonte).not.toMatch(/min-h-72/)
  })

  it('so vira duas colunas de 1024 px em diante; abaixo disso capa em cima e texto embaixo', () => {
    expect(fonte).toContain("destaque && 'lg:grid lg:grid-cols-5'")
    expect(fonte).not.toMatch(/md:grid-cols-5|md:grid /)
  })

  it('a capa nao estica na altura do texto quando ha duas colunas', () => {
    expect(fonte).toContain('lg:self-start')
  })
})
