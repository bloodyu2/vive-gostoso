import type { Metadata } from 'next'
import { buildPageMetadata, urlDaRota, type Locale } from '@/lib/page-metadata'
import { clientePublico } from '@/lib/supabase/publico'
import { itemListSchema, localizedUrl } from '@/lib/seo'
import Contrate, { type ServiceCompany } from '@/views/Contrate'
import { getServices } from '@/lib/supabase/queries'
import type { Professional } from '@/types/professional'
import { safeJsonLd } from '@/lib/json-ld'

export const revalidate = 1800

export async function generateMetadata(
  { params }: { params: Promise<{ lang: string }> }
): Promise<Metadata> {
  const { lang } = await params
  return buildPageMetadata('contrate', lang as Locale)
}

/* Mesmas consultas de src/views/Contrate.tsx: o que o servidor entrega vira o
   `initialData` delas. */
async function getPublishedProfessionals(): Promise<Professional[]> {
  const supabase = clientePublico()
  const { data } = await supabase
    .from('gostoso_professionals')
    .select('*')
    .eq('is_published', true)
    .order('rating_avg', { ascending: false })
    .order('created_at', { ascending: false })
  return (data ?? []) as Professional[]
}

async function getServiceCompanies(): Promise<ServiceCompany[]> {
  const supabase = clientePublico()
  const { data } = await supabase
    .from('gostoso_businesses')
    .select('id, name, slug, description, whatsapp, business_type, category:gostoso_categories(name)')
    .eq('business_type', 'service_company')
    .eq('is_published', true)
    .order('display_order', { ascending: true })
  return (data ?? []) as unknown as ServiceCompany[]
}

export default async function ContratePage(
  { params }: { params: Promise<{ lang: string }> }
) {
  const { lang } = await params
  const locale = lang as Locale
  const [professionals, companies, services] = await Promise.all([
    getPublishedProfessionals(),
    getServiceCompanies(),
    getServices(),
  ])
  const jsonLd = itemListSchema({
    name: 'Profissionais e prestadores de servico em Sao Miguel do Gostoso',
    description: 'Profissionais autonomos e empresas de servico disponiveis para contratar em Sao Miguel do Gostoso, RN.',
    url: urlDaRota('contrate', locale),
    items: professionals.map(p => ({
      name: p.display_name,
      url: localizedUrl(`/contrate/profissional/${p.slug}`, locale),
    })),
  })
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <Contrate profissionais={professionals} empresas={companies} servicos={services} />
    </>
  )
}
