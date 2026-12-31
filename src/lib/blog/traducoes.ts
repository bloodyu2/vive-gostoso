import grupos from '@/data/blog-traducoes.json'
import { postAposentado } from '@/lib/enderecos-aposentados'

export type IdiomaBlog = 'pt' | 'es' | 'en'
type Grupo = Record<IdiomaBlog, string>

const BASE_URL = 'https://www.vivegostoso.com.br'
const GRUPOS = grupos as Grupo[]

function grupoDoSlug(slug: string): Grupo | undefined {
  return GRUPOS.find((g) => g.pt === slug || g.es === slug || g.en === slug)
}

/** Post sem grupo de traducao foi escrito so em portugues (regra de 23/12/2026). */
export function soEmPortugues(slug: string): boolean {
  return grupoDoSlug(slug) === undefined
}

/** Idioma do slug dentro do seu grupo; post sem grupo e sempre 'pt'. */
export function idiomaDoSlug(slug: string): IdiomaBlog {
  const g = grupoDoSlug(slug)
  if (!g) return 'pt'
  return (['pt', 'es', 'en'] as const).find((l) => g[l] === slug) ?? 'pt'
}

/** Slug do mesmo post no idioma pedido; post sem grupo devolve o proprio slug. */
export function slugNoIdioma(slug: string, lang: IdiomaBlog): string {
  return grupoDoSlug(slug)?.[lang] ?? slug
}

/** Post de grupo so aparece no idioma do seu slug; post sem grupo foi escrito so em portugues e so aparece em pt.
 *  Post aposentado (301 para o sucessor) nao aparece em lista nenhuma. */
export function visivelNoIdioma(slug: string, lang: IdiomaBlog): boolean {
  if (postAposentado(slug)) return false
  return idiomaDoSlug(slug) === lang
}

export type FiltroDeIdioma = { operador: 'in' | 'not-in'; slugs: string[] }

/** Filtro de slug para a consulta do banco: en/es sao os slugs do grupo; pt e
 *  tudo que nao e de outro idioma (inclui os posts escritos so em portugues). */
export function filtroDeIdioma(lang: IdiomaBlog): FiltroDeIdioma {
  if (lang === 'pt') {
    return { operador: 'not-in', slugs: GRUPOS.flatMap((g) => [g.es, g.en]) }
  }
  return { operador: 'in', slugs: GRUPOS.map((g) => g[lang]) }
}

export function urlDoPost(slug: string, lang: IdiomaBlog): string {
  const prefixo = lang === 'pt' ? '' : `/${lang}`
  return `${BASE_URL}${prefixo}/blog/${slug}`
}

/** hreflang do post: grupo traz os tres idiomas; post so em portugues traz so pt-BR e x-default (sem en nem es). */
export function alternatesDoPost(slug: string): Partial<Record<'pt-BR' | 'en' | 'es' | 'x-default', string>> {
  const pt = urlDoPost(slugNoIdioma(slug, 'pt'), 'pt')
  if (soEmPortugues(slug)) return { 'pt-BR': pt, 'x-default': pt }
  return {
    'pt-BR': pt,
    en: urlDoPost(slugNoIdioma(slug, 'en'), 'en'),
    es: urlDoPost(slugNoIdioma(slug, 'es'), 'es'),
    'x-default': pt,
  }
}

export function inLanguageDoPost(slug: string): 'pt-BR' | 'en' | 'es' {
  const idioma = idiomaDoSlug(slug)
  return idioma === 'pt' ? 'pt-BR' : idioma
}

/** Normaliza i18n.language (ex.: 'pt-BR', 'en-US') para pt/en/es. */
export function normalizarIdioma(language: string | undefined): IdiomaBlog {
  const base = (language ?? 'pt').slice(0, 2).toLowerCase()
  return base === 'en' || base === 'es' ? base : 'pt'
}
