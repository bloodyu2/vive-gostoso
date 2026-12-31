import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBusinessSlugsForBuild, getBusinessForPage } from '@/lib/supabase/build-queries'
import Negocio from '@/views/Negocio'
import { localBusinessSchema } from '@/lib/seo'
import { safeJsonLd } from '@/lib/json-ld'
import { descricaoDoNegocio, tituloDoNegocio } from '@/lib/negocio-metadata'

export const revalidate = 3600

type Props = {
  params: Promise<{ lang: string; slug: string }>
}

export async function generateStaticParams() {
  const slugs = await getBusinessSlugsForBuild(200)
  const langs = ['pt', 'en', 'es']
  return langs.flatMap((lang) => slugs.map((slug) => ({ lang, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lang } = await params
  const business = await getBusinessForPage(slug)
  if (!business) return { title: 'Negocio nao encontrado' }

  const baseUrl = 'https://www.vivegostoso.com.br'
  const canonical = `${baseUrl}/${lang === 'pt' ? '' : lang + '/'}negocio/${slug}`
  const title = tituloDoNegocio(business, lang)
  const description = descricaoDoNegocio(business, lang)
  const image = business.cover_url ?? `${baseUrl}/og-image.png`

  return {
    /* `absolute`: o titulo ja tem nome, categoria e cidade; a marca do template do layout sobraria. */
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: {
        'pt-BR': `${baseUrl}/negocio/${slug}`,
        'en': `${baseUrl}/en/negocio/${slug}`,
        'es': `${baseUrl}/es/negocio/${slug}`,
        'x-default': `${baseUrl}/negocio/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Vive Gostoso',
      locale: lang === 'pt' ? 'pt_BR' : lang === 'en' ? 'en_US' : 'es_ES',
      type: 'website',
      images: business.cover_url ? [{ url: business.cover_url, width: 1200, height: 630 }] : [{ url: `${baseUrl}/og-image.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export default async function NegocioPage({ params }: Props) {
  const { slug, lang } = await params
  const business = await getBusinessForPage(slug)
  if (!business) notFound()

  const baseUrl = 'https://www.vivegostoso.com.br'
  const jsonLd = localBusinessSchema({
    name: business.name,
    description: descricaoDoNegocio(business, lang),
    url: `${baseUrl}/${lang === 'pt' ? '' : lang + '/'}negocio/${slug}`,
    image: business.cover_url ?? undefined,
    telephone: business.phone ?? undefined,
    address: business.address ? {
      streetAddress: business.address,
      addressLocality: 'São Miguel do Gostoso',
      addressRegion: 'RN',
      addressCountry: 'BR',
    } : undefined,
    geo: business.lat && business.lng ? { latitude: business.lat, longitude: business.lng } : undefined,
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <Negocio initialBusiness={business} slug={slug} />
    </>
  )
}
