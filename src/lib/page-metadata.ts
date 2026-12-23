import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import pt from '@/locales/pt.json'
import en from '@/locales/en.json'
import es from '@/locales/es.json'

const BASE_URL = 'https://www.vivegostoso.com.br'
const OG_IMAGE = `${BASE_URL}/og-image.png`
const SITE_NAME = 'Vive Gostoso'

const DICIONARIOS = { pt, en, es } as const

export type Locale = keyof typeof DICIONARIOS
export type RotaPublica = keyof typeof pt.meta

/** Caminho da rota sem prefixo de idioma. A home é o único caso de caminho
 *  vazio, e é o que evita a barra dupla no canonical. */
const CAMINHOS: Record<RotaPublica, string> = {
  home: '',
  come: '/come',
  fique: '/fique',
  passeie: '/passeie',
  explore: '/explore',
  participe: '/participe',
  conheca: '/conheca',
  contrate: '/contrate',
  apoie: '/apoie',
  blog: '/blog',
  sobre: '/sobre',
  transparencia: '/transparencia',
  mares: '/explore/mares',
  mapa: '/explore/mapa',
  contatos: '/contatos',
  transfer: '/transfer',
}

const PREFIXO: Record<Locale, string> = { pt: '', en: '/en', es: '/es' }
const OG_LOCALE: Record<Locale, string> = { pt: 'pt_BR', en: 'en_US', es: 'es_ES' }

/** Rotas com imagem de compartilhamento propria (app/api/og/[rota]). As
 *  outras usam a imagem geral do site. */
export const ROTAS_COM_OG = ['home', 'explore'] as const

export function imagemOg(rota: RotaPublica, lang: Locale): string {
  return (ROTAS_COM_OG as readonly string[]).includes(rota) ? `${BASE_URL}/api/og/${rota}?lang=${lang}` : OG_IMAGE
}

export function urlDaRota(rota: RotaPublica, lang: Locale): string {
  return `${BASE_URL}${PREFIXO[lang]}${CAMINHOS[rota]}`
}

/** KAN-226. Arquivo sem rota propria, como /apple-touch-icon-precomposed.png,
 *  cai em app/[lang] com o nome do arquivo no lugar do idioma. O layout ja
 *  responde 404, mas o generateMetadata da pagina roda junto com ele. */
export function isLocale(lang: string): lang is Locale {
  return Object.hasOwn(DICIONARIOS, lang)
}

export function buildPageMetadata(rota: RotaPublica, lang: string): Metadata {
  if (!isLocale(lang)) notFound()
  const textos = DICIONARIOS[lang].meta[rota]
  const url = urlDaRota(rota, lang)
  const imagem = imagemOg(rota, lang)

  return {
    /* `absolute` e nao string simples: app/layout.tsx define
       title.template = '%s | Vive Gostoso', e sem o absolute o Next reanexa a
       marca em todo titulo daqui. Isso desfaria a decisao de tirar a marca do
       fim (os 13 titulos ja cabem em 60 caracteres justamente por nao te-la) e
       jogaria seis deles de volta para acima do limite. As outras rotas do site,
       que nao usam este helper, continuam herdando o template. */
    title: { absolute: textos.title },
    description: textos.description,
    alternates: {
      canonical: url,
      languages: {
        'pt-BR': urlDaRota(rota, 'pt'),
        en: urlDaRota(rota, 'en'),
        es: urlDaRota(rota, 'es'),
        'x-default': urlDaRota(rota, 'pt'),
      },
    },
    openGraph: {
      title: textos.title,
      description: textos.description,
      url,
      siteName: SITE_NAME,
      locale: OG_LOCALE[lang],
      type: 'website',
      images: [{ url: imagem, width: 1200, height: 630, alt: textos.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: textos.title,
      description: textos.description,
      images: [imagem],
    },
  }
}
