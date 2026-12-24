import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import grupos from '@/data/blog-traducoes.json'
import { slugsSuspeitosDeNaoPt, type GrupoTraducao } from '../../../scripts/blog-traducoes.mjs'
import { alternatesDoPost, soEmPortugues, visivelNoIdioma } from './traducoes'

/* Regra de 23/12/2026: post escrito so em portugues (fora de src/data/blog-traducoes.json) aparece so em portugues:
   lista, pagina, sitemap e hreflang. Estes testes cobrem as quatro pontas com um slug de exemplo: o "com criancas",
   usado aqui ate 23/12, ganhou en e es em 24/12 e entrou em grupo. */

const SO_PT = 'um-post-escrito-so-em-portugues'
const DE_GRUPO = { pt: 'praias-sao-miguel-do-gostoso', es: 'playas-sao-miguel-do-gostoso', en: 'beaches-sao-miguel-do-gostoso' }
const RAIZ = path.resolve(import.meta.dirname, '../../..')
const ler = (rel: string) => readFileSync(path.join(RAIZ, rel), 'utf8')

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
  permanentRedirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`)
  },
}))
vi.mock('@/lib/supabase/build-queries', () => ({
  getBlogSlugsForBuild: async () => [SO_PT, DE_GRUPO.pt, DE_GRUPO.es, DE_GRUPO.en],
  getBlogPostForPage: async (slug: string) => ({
    slug,
    title: 'Titulo',
    excerpt: 'Resumo',
    cover_url: null,
    published_at: null,
    created_at: null,
    tags: [],
    author: 'Vive Gostoso',
    faq_jsonld: null,
  }),
}))
vi.mock('@/views/BlogPost', () => ({ default: () => null }))

describe('o dado: o post so em portugues nao esta em grupo', () => {
  it('o slug de exemplo fica fora de blog-traducoes.json e o grupo das praias continua inteiro', () => {
    const todos = (grupos as Array<Record<string, string>>).flatMap((g) => [g.pt, g.es, g.en])
    expect(todos).not.toContain(SO_PT)
    expect(soEmPortugues(SO_PT)).toBe(true)
    expect(todos).toEqual(expect.arrayContaining(Object.values(DE_GRUPO)))
  })
})

describe('lista', () => {
  it('post so em portugues entra na lista em pt e sai nas de en e es; o de grupo segue no proprio idioma', () => {
    const slugs = [SO_PT, DE_GRUPO.pt, DE_GRUPO.es, DE_GRUPO.en]
    expect(slugs.filter((s) => visivelNoIdioma(s, 'pt'))).toEqual([SO_PT, DE_GRUPO.pt])
    expect(slugs.filter((s) => visivelNoIdioma(s, 'en'))).toEqual([DE_GRUPO.en])
    expect(slugs.filter((s) => visivelNoIdioma(s, 'es'))).toEqual([DE_GRUPO.es])
  })

  it('toda tela que lista post do banco passa pelo filtro de idioma', () => {
    for (const arq of [
      'src/views/Blog.tsx',
      'src/views/Home.tsx',
      'src/components/blog/RelatedPosts.tsx',
      'src/lib/blog/post-publicado.ts',
    ]) {
      expect(ler(arq), arq).toContain('visivelNoIdioma(')
    }
  })
})

describe('pagina do post', () => {
  const props = (lang: string, slug: string) => ({ params: Promise.resolve({ lang, slug }) })
  let pagina: typeof import('../../../app/[lang]/blog/[slug]/page')
  beforeEach(async () => {
    pagina = await import('../../../app/[lang]/blog/[slug]/page')
  })

  it('/en e /es do post so em portugues redirecionam para a pagina em pt', async () => {
    await expect(pagina.default(props('en', SO_PT))).rejects.toThrow(`REDIRECT:/blog/${SO_PT}`)
    await expect(pagina.default(props('es', SO_PT))).rejects.toThrow(`REDIRECT:/blog/${SO_PT}`)
  })

  it('em pt a pagina abre, sem redirect nem 404', async () => {
    await expect(pagina.default(props('pt', SO_PT))).resolves.toBeTruthy()
  })

  it('post de grupo no idioma errado continua indo para o slug do idioma pedido', async () => {
    await expect(pagina.default(props('en', DE_GRUPO.pt))).rejects.toThrow(`REDIRECT:/en/blog/${DE_GRUPO.en}`)
  })

  it('so o pt gera pagina estatica do post so em portugues', async () => {
    const params = await pagina.generateStaticParams()
    expect(params.filter((p) => p.slug === SO_PT)).toEqual([{ lang: 'pt', slug: SO_PT }])
    expect(params.filter((p) => p.slug === DE_GRUPO.en)).toEqual([{ lang: 'en', slug: DE_GRUPO.en }])
  })

  it('o canonical e o hreflang do post so em portugues apontam so para pt', async () => {
    for (const lang of ['pt', 'en', 'es']) {
      const meta = await pagina.generateMetadata(props(lang, SO_PT))
      expect(meta.alternates?.canonical).toBe(`https://www.vivegostoso.com.br/blog/${SO_PT}`)
      expect(Object.keys(meta.alternates?.languages ?? {}).sort()).toEqual(['pt-BR', 'x-default'])
    }
    expect(Object.keys(alternatesDoPost(DE_GRUPO.pt)).sort()).toEqual(['en', 'es', 'pt-BR', 'x-default'])
  })
})

describe('script checar:blog (slug sem grupo com cara de ingles ou espanhol)', () => {
  const g = grupos as GrupoTraducao[]
  it('avisa de slug em ingles ou espanhol fora de grupo (controle positivo)', () => {
    expect(slugsSuspeitosDeNaoPt(['the-best-beaches-in-gostoso', 'donde-comer-en-gostoso'], g)).toHaveLength(2)
  })
  it('nao avisa de slug em portugues sem grupo nem de slug que ja esta em grupo (controle negativo)', () => {
    expect(slugsSuspeitosDeNaoPt([SO_PT, 'um-segundo-post-so-em-portugues', DE_GRUPO.en], g)).toEqual([])
  })
})
