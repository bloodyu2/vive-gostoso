// @vitest-environment node
import { createElement } from 'react'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { useTranslation } from 'react-i18next'
import { I18nPorIdioma } from '@/components/i18n/i18n-por-idioma'
import '@/i18n'

function TituloDoIndice() {
  const { t } = useTranslation()
  return createElement('p', null, t('blog.neste_artigo'))
}

const html = (lang: string) =>
  renderToString(createElement(I18nPorIdioma, { lang, children: createElement(TituloDoIndice) }))

describe('titulo do indice do artigo no idioma do post (KAN-1254)', () => {
  it('en sai "In this article" na renderizacao do servidor', () => {
    expect(html('en')).toContain('In this article')
  })

  it('es sai "En este artículo" na renderizacao do servidor', () => {
    expect(html('es')).toContain('En este artículo')
  })

  it('pt continua "Neste artigo"', () => {
    expect(html('pt')).toContain('Neste artigo')
  })

  it('BlogPost passa o titulo traduzido para o TableOfContents', () => {
    const fonte = readFileSync(path.resolve(import.meta.dirname, 'BlogPost.tsx'), 'utf8')
    expect(fonte).toMatch(/<TableOfContents[^>]*heading=\{t\('blog\.neste_artigo'\)\}/)
  })
})
