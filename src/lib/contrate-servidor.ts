// Listas de /contrate e /contrate/{categoria} lidas no servidor, para os links
// sairem no HTML. Mesmos filtros de src/views/Contrate.tsx: o resultado vira o
// `initialData` delas. Do profissional, so as colunas do cartao.
import { clientePublico } from '@/lib/supabase/publico'
import { getServices } from '@/lib/supabase/queries'
import type { ProfissionalDoCartao, ServiceCompany } from '@/views/Contrate'

async function profissionaisPublicados(): Promise<ProfissionalDoCartao[]> {
  const { data } = await clientePublico()
    .from('gostoso_professionals')
    .select('id, slug, display_name, headline, category, specialties, rating_avg, review_count, whatsapp')
    .eq('is_published', true)
    .order('rating_avg', { ascending: false })
    .order('created_at', { ascending: false })
  return (data ?? []) as ProfissionalDoCartao[]
}

async function empresasDeServico(): Promise<ServiceCompany[]> {
  const { data } = await clientePublico()
    .from('gostoso_businesses')
    .select('id, name, slug, description, whatsapp, business_type, category:gostoso_categories(name)')
    .eq('business_type', 'service_company')
    .eq('is_published', true)
    .order('display_order', { ascending: true })
  return (data ?? []) as unknown as ServiceCompany[]
}

export async function dadosDoContrate() {
  const [profissionais, empresas, servicos] = await Promise.all([
    profissionaisPublicados(),
    empresasDeServico(),
    getServices(),
  ])
  return { profissionais, empresas, servicos }
}
