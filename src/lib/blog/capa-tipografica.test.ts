import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { CAPAS, CAPAS_TRADUZIDAS, capaTipografica, ehChaveCapaTipografica, palavrasDaCapa } from './capa-tipografica'

const RAIZ = path.resolve(import.meta.dirname, '../../..')
const ROTA = readFileSync(path.join(RAIZ, 'app/api/og/[rota]/route.tsx'), 'utf8')
const CONFIG = readFileSync(path.join(RAIZ, 'next.config.ts'), 'utf8')

const TODAS = [CAPAS, CAPAS_TRADUZIDAS.en, CAPAS_TRADUZIDAS.es].flatMap((m) => Object.values(m))

describe('capas tipograficas dos posts de dezembro de 2026', () => {
  it('em en e es a capa traz o titulo no idioma do post; sem idioma continua em portugues', () => {
    expect(capaTipografica('blog-com-criancas', false, 'en').titulo).toBe('São Miguel do Gostoso with kids: beaches, weather and getting there')
    expect(capaTipografica('blog-com-criancas', false, 'es').titulo).toBe('São Miguel do Gostoso con niños: playas, clima y acceso')
    expect(capaTipografica('blog-bate-volta', false, 'en').titulo).toBe('Day trips from São Miguel do Gostoso')
    expect(capaTipografica('blog-bate-volta', false, 'es').titulo).toBe('Excursiones desde São Miguel do Gostoso')
    expect(capaTipografica('blog-bate-volta', true, 'en').titulo).toBe('Day trips from São Miguel do Gostoso: Galinhos, Tourinhos and Touros')
    expect(capaTipografica('blog-bate-volta', true, 'es').titulo).toBe('Excursiones de un día desde São Miguel do Gostoso: Galinhos, Tourinhos y Touros')
    expect(capaTipografica('blog-com-criancas', false).titulo).toBe(capaTipografica('blog-com-criancas', false, 'pt').titulo)
  })

  it('conhece so as duas chaves dos posts e recusa as outras', () => {
    expect(ehChaveCapaTipografica('blog-com-criancas')).toBe(true)
    expect(ehChaveCapaTipografica('blog-bate-volta')).toBe(true)
    for (const r of ['home', 'blog-mares', 'blog-sem-carro', 'toString', '__proto__']) expect(ehChaveCapaTipografica(r)).toBe(false)
  })

  it('o titulo de com-criancas e o do post, palavra por palavra', () => {
    expect(capaTipografica('blog-com-criancas', false).titulo).toBe('São Miguel do Gostoso com crianças: praias, clima e acesso')
  })

  it('bate-volta: a capa usa o titulo curto do Blog; a versao completa e o titulo inteiro do post', () => {
    expect(capaTipografica('blog-bate-volta', false).titulo).toBe('Bate-volta de São Miguel do Gostoso')
    expect(capaTipografica('blog-bate-volta', true).titulo).toBe('Bate-volta de São Miguel do Gostoso: Galinhos, Tourinhos e Touros')
    // post sem versao completa ignora o pedido
    expect(capaTipografica('blog-com-criancas', true).titulo).toBe(CAPAS['blog-com-criancas'].padrao.titulo)
  })

  it('bate-volta curto fica em uma linha so (decisao do Blog de 22/12); as demais capas seguem em 64 px', () => {
    expect(capaTipografica('blog-bate-volta', false).linhas).toEqual(['Bate-volta de São Miguel do Gostoso'])
    expect(capaTipografica('blog-bate-volta', false).tamanho).toBeLessThan(64)
    expect(capaTipografica('blog-bate-volta', true).tamanho).toBeUndefined()
    expect(capaTipografica('blog-com-criancas', false).tamanho).toBeUndefined()
  })

  it('o destaque e uma palavra do titulo e aparece uma vez so', () => {
    for (const c of TODAS) {
      for (const v of [c.padrao, c.completa].filter((x) => x !== undefined)) {
        const marcadas = palavrasDaCapa(v).flat(2).filter((p) => p.destaque)
        expect(marcadas).toHaveLength(1)
        expect(v.titulo).toContain(v.destaque)
        expect(v.destaque).not.toContain(' ')
      }
    }
  })

  it('as linhas desenhadas refazem o titulo (nada some, a quebra so cai entre palavras)', () => {
    for (const c of TODAS) {
      for (const v of [c.padrao, c.completa].filter((x) => x !== undefined)) {
        expect(v.linhas.join(' ')).toBe(v.titulo)
        const refeito = palavrasDaCapa(v).map((linha) => linha.map((partes) => partes.map((p) => p.texto).join('')).join(' ')).join(' ')
        expect(refeito).toBe(v.titulo)
        expect(v.linhas.length).toBeLessThanOrEqual(3)
      }
    }
  })

  it('o alt e uma linha, cita o titulo da capa e nao promete segurança nem atividade infantil', () => {
    for (const c of TODAS) {
      for (const v of [c.padrao, c.completa].filter((x) => x !== undefined)) {
        expect(v.alt).not.toContain('\n')
        expect(v.alt).toContain(v.titulo)
        expect(v.alt.toLowerCase()).not.toMatch(/segur|brincad|atividade|parquinho|safe|secur|activit|playground|actividad|juego/)
        expect(v.alt).not.toMatch(/[—–]/)
      }
    }
  })

  it('a rota passa o idioma pedido para a capa tipografica', () => {
    expect(ROTA).toContain("capaTipograficaDePost(rota, busca.get('versao') === 'completa', lang)")
  })

  it('a rota liga as duas chaves, le a versao completa e nao usa branco puro, emoji nem travessao', () => {
    expect(ROTA).toContain('ehChaveCapaTipografica(rota)')
    expect(ROTA).toContain("'versao') === 'completa'")
    // card 16:10 com object-cover corta 96 px de cada lado: margem lateral precisa ser maior que isso
    expect(ROTA).toContain("padding: '80px 112px'")
    const trecho = ROTA.slice(ROTA.indexOf('const TEAL_ESCURO'))
    expect(trecho).toContain("'#085E5E'")
    expect(trecho).not.toMatch(/#fff(fff)?\b/i)
    expect(trecho).not.toMatch(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u)
    expect(trecho).not.toMatch(/[—–]/)
  })

  it('fontes e logo entram no pacote da rota de imagem (sem isso quebra so em producao)', () => {
    expect(CONFIG).toContain("'/api/og/[rota]'")
    expect(CONFIG).toContain('src/assets/fonts/blog/*.ttf')
    expect(CONFIG).toContain('public/brand/wordmark-horizontal.png')
  })
})
