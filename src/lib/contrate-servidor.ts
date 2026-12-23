// Listas de /contrate e /contrate/{categoria} lidas no servidor, para os links
// sairem no HTML. Mesmas consultas de src/views/Contrate.tsx: o resultado vira o
// `initialData` delas.
import { clientePublico } from '@/lib/supabase/publico'
import { getServices } from '@/lib/supabase/queries'
import type { Professional } from '@/types/professional'
import type { ServiceCompany } from '@/views/Contrate'

async function profissionaisPublicados(): Promise<Professional[]> {
  const { data } = await clientePublico()
    .from('gostoso_professionals')
    .select('*')
    .eq('is_published', true)
    .order('rating_avg', { ascending: false })
    .order('created_at', { ascending: false })
  return (data ?? []) as Professional[]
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
