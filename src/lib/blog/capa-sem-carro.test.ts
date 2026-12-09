import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { textosCapaSemCarro } from './capa-sem-carro'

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
