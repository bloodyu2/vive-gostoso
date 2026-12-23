/**
 * Logica pura das traducoes do blog para o sitemap (Node, sem TS).
 * Os grupos vem de src/data/blog-traducoes.json: cada grupo liga o mesmo
 * post em pt, es e en, cada um com seu slug.
 */

const IDIOMAS = [
  { code: 'pt', hreflang: 'pt-BR', prefix: '' },
  { code: 'en', hreflang: 'en', prefix: '/en' },
  { code: 'es', hreflang: 'es', prefix: '/es' },
]

/**
 * Post de grupo: devolve { loc, alternates } com a URL so do idioma do slug e o hreflang do grupo.
 * Post sem grupo foi escrito so em portugues (regra de 23/12/2026): devolve so a URL em pt, com
 * hreflang pt-BR e x-default, sem en nem es (essas URLs redirecionam para o pt).
 */
export function entradaSitemapDoPost(slug, grupos, baseUrl) {
  const grupo = grupos.find((g) => g.pt === slug || g.en === slug || g.es === slug)
  const url = (code) => `${baseUrl}${IDIOMAS.find((i) => i.code === code).prefix}/blog/${grupo ? grupo[code] : slug}`
  if (!grupo) {
    return {
      loc: url('pt'),
      alternates: [
        { hreflang: 'pt-BR', href: url('pt') },
        { hreflang: 'x-default', href: url('pt') },
      ],
    }
  }
  const idioma = IDIOMAS.find((i) => grupo[i.code] === slug).code
  return {
    loc: url(idioma),
    alternates: [
      ...IDIOMAS.map((i) => ({ hreflang: i.hreflang, href: url(i.code) })),
      { hreflang: 'x-default', href: url('pt') },
    ],
  }
}

// Palavras que aparecem em slug de post em ingles ou espanhol e nao em portugues.
const MARCAS_NAO_PT = new Set([
  'the', 'and', 'of', 'to', 'with', 'without', 'how', 'where', 'best', 'why', 'what', 'which', 'in', 'for', 'from', 'is', 'or',
  'donde', 'cuanto', 'mejor', 'sin', 'las', 'los', 'el', 'una', 'del', 'playas', 'mareas', 'nochevieja', 'traslado',
])

/**
 * Slugs sem grupo que parecem ser de post em ingles ou espanhol (esqueceram o grupo, como o Reveillon de 08/11/2026).
 * E uma suspeita por palavra do slug, nao uma prova: quem chama avisa, nao decide.
 */
export function slugsSuspeitosDeNaoPt(slugs, grupos) {
  const conhecidos = new Set(grupos.flatMap((g) => [g.pt, g.es, g.en]))
  return slugs.filter((s) => !conhecidos.has(s) && s.split('-').some((w) => MARCAS_NAO_PT.has(w)))
}
