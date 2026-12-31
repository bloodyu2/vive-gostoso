import { describe, expect, it } from 'vitest'
import { comTabelasRolaveis } from './tabelas-rolaveis'

const caixa = '<div class="tabela-rolavel" tabindex="0">'

describe('comTabelasRolaveis', () => {
  it('poe a tabela comparativa dentro da caixa que rola', () => {
    const tabela = '<table class="comparison-table"><thead><tr><th>Festa</th><th>Ingresso</th></tr></thead></table>'
    expect(comTabelasRolaveis(`<p>a</p>${tabela}<p>b</p>`)).toBe(`<p>a</p>${caixa}${tabela}</div><p>b</p>`)
  })

  it('vale para tabela sem classe e para cada tabela do post', () => {
    const r = comTabelasRolaveis('<table><tr><td>1</td></tr></table>\n<table><tr><td>2</td></tr></table>')
    expect(r).toBe(`${caixa}<table><tr><td>1</td></tr></table></div>\n${caixa}<table><tr><td>2</td></tr></table></div>`)
  })

  it('nao mexe em html sem tabela', () => {
    const html = '<p>mesa, table e <tablet>x</tablet></p>'
    expect(comTabelasRolaveis(html)).toBe(html)
  })
})
