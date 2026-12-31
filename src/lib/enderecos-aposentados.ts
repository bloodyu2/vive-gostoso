// Posts e fichas de negocio que sairam do ar com 301 para um sucessor. O par
// de enderecos fica em src/data/enderecos-aposentados.json, lido tambem pelo
// next.config.ts (redirects) e pelo scripts/sitemap-regras.mjs. A linha no
// banco continua la: aqui so se decide o que o site mostra e linka.
import enderecos from '@/data/enderecos-aposentados.json'

function slugsDe(secao: 'blog' | 'negocio'): Set<string> {
  const formato = new RegExp(`^(?:/(?:en|es))?/${secao}/([^/]+)$`)
  return new Set(enderecos.flatMap(({ de }) => formato.exec(de)?.[1] ?? []))
}

const POSTS = slugsDe('blog')
const NEGOCIOS = slugsDe('negocio')

export function postAposentado(slug: string): boolean {
  return POSTS.has(slug)
}

export function negocioAposentado(slug: string): boolean {
  return NEGOCIOS.has(slug)
}
