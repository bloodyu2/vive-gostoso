// src/views/Contrate.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useTranslation, Trans } from 'react-i18next'
import { useLocalePath } from '@/hooks/useLocalePath'
import { Building2, User, Briefcase, MessageCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useQuery } from '@tanstack/react-query'
import { useProfessionals } from '@/hooks/useProfessionals'
import { useServices } from '@/hooks/useServices'
import { useJobs } from '@/hooks/useJobs'
import { ServiceCard } from '@/components/contrate/service-card'
import { JobCard } from '@/components/contrate/job-card'
import { StarRating } from '@/components/reviews/star-rating'
import { ServiceForm } from '@/components/contrate/service-form'
import { JobForm } from '@/components/contrate/job-form'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { BlurFade } from '@/components/magicui/blur-fade'
import { MagicCard } from '@/components/magicui/magic-card'
import {
  GRUPOS_DE_CATEGORIA,
  type ProfessionalCategory,
} from '@/types/professional'
import type { Professional } from '@/types/professional'
import type { ServiceListing } from '@/types/database'

/** O que o cartao do profissional usa. O servidor le so isto, porque vai inteiro no HTML. */
export type ProfissionalDoCartao = Pick<Professional,
  'id' | 'slug' | 'display_name' | 'headline' | 'category' | 'specialties' | 'rating_avg' | 'review_count' | 'whatsapp'>

// ── Service companies ──────────────────────────────────────────────────────
export type ServiceCompany = {
  id: string
  name: string
  slug: string
  description: string | null
  whatsapp: string | null
  business_type: string
  category: { name: string } | null
}

function useServiceCompanies(initialData?: ServiceCompany[]) {
  return useQuery<ServiceCompany[]>({
    queryKey: ['service-companies'],
    initialData,
    initialDataUpdatedAt: 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('gostoso_businesses')
        .select('id, name, slug, description, whatsapp, business_type, category:gostoso_categories(name)')
        .eq('business_type', 'service_company')
        .eq('is_published', true)
        .order('display_order', { ascending: true })
      if (error) throw error
      return (data ?? []) as unknown as ServiceCompany[]
    },
  })
}

// ── Avatar helpers ─────────────────────────────────────────────────────────
function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()
}

const AVATAR_COLORS = [
  'bg-teal', 'bg-[#C2760C]', 'bg-[#4A5568]', 'bg-[#6B46C1]',
  'bg-[#C05621]', 'bg-[#276749]',
]

function avatarColor(id: string): string {
  const sum = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]
}

// ── Professional card ──────────────────────────────────────────────────────
function ProfessionalCard({ pro }: { pro: ProfissionalDoCartao }) {
  const { t } = useTranslation()
  const lp = useLocalePath()
  const waLink = pro.whatsapp
    ? buildWhatsAppLink(pro.whatsapp, { source: 'professional_card', name: pro.display_name })
    : null

  return (
    <MagicCard className="h-full bg-white dark:bg-card rounded-2xl border border-[#E8E4DF] dark:border-border-1 p-5 flex flex-col">
      <div className="flex items-start gap-3 mb-3">
        <div className={`w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center font-bold text-white text-sm ${avatarColor(pro.id)}`}>
          {initials(pro.display_name)}
        </div>
        <div className="flex-1 min-w-0">
          <Link href={lp(`/contrate/profissional/${pro.slug}`)} className="font-semibold text-[#1A1A1A] dark:text-white text-base hover:text-teal transition-colors">
            {pro.display_name}
          </Link>
          <p className="text-xs font-semibold text-teal leading-snug mt-0.5">{t(`contrate.categorias.${pro.category}`)}</p>
          <p className="text-xs text-fg-3-texto leading-snug mt-0.5">{pro.headline}</p>
        </div>
      </div>
      {pro.specialties.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {pro.specialties.slice(0, 3).map(s => (
            <span key={s} className="bg-[#F5F2EE] dark:bg-white/10 text-[#555] dark:text-[#C0BCB8] text-[10px] font-medium px-2 py-0.5 rounded-md">
              {s}
            </span>
          ))}
        </div>
      )}
      {pro.review_count > 0 && (
        <div className="flex items-center gap-1.5 mb-3 text-xs text-fg-3-texto">
          <StarRating value={Math.round(pro.rating_avg)} readonly size="sm" />
          {pro.rating_avg.toFixed(1)} · {pro.review_count} {t('negocio.avaliacao_plural')}
        </div>
      )}
      {waLink ? (
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex items-center justify-center gap-1.5 w-full min-h-11 bg-teal text-white rounded-xl text-sm font-semibold hover:bg-teal-dark transition-colors"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          {t('professional.cta_whatsapp')}
        </a>
      ) : (
        <Link
          href={lp(`/contrate/profissional/${pro.slug}`)}
          className="mt-auto flex items-center justify-center w-full min-h-11 border border-[#E8E4DF] dark:border-border-1 text-fg-3-texto rounded-xl text-sm font-semibold hover:bg-[#F5F2EE] dark:hover:bg-white/10 transition-colors"
        >
          {t('common.ver_perfil')}
        </Link>
      )}
    </MagicCard>
  )
}

// ── Service company card ───────────────────────────────────────────────────
function ServiceCompanyCard({ company }: { company: ServiceCompany }) {
  const { t } = useTranslation()
  const lp = useLocalePath()
  const waLink = company.whatsapp
    ? buildWhatsAppLink(company.whatsapp, { source: 'service_company_card', name: company.name })
    : null

  return (
    <MagicCard className="h-full bg-white dark:bg-card rounded-2xl border border-[#E8E4DF] dark:border-border-1 p-5 flex flex-col">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-11 h-11 rounded-xl bg-[#1A1A1A] flex items-center justify-center flex-shrink-0">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <Link href={lp(`/negocio/${company.slug}`)} className="font-semibold text-[#1A1A1A] dark:text-white text-sm hover:text-teal transition-colors">
            {company.name}
          </Link>
          {company.category?.name && (
            <span className="text-[10px] font-semibold text-teal bg-teal/10 px-2 py-0.5 rounded-full ml-1">
              {company.category.name}
            </span>
          )}
        </div>
      </div>
      {company.description && (
        <p className="text-xs text-fg-3-texto leading-relaxed mb-3 line-clamp-2">
          {company.description}
        </p>
      )}
      <span className="self-start mb-3 text-[10px] font-semibold text-fg-3-texto bg-[#F5F2EE] dark:bg-white/10 px-2 py-0.5 rounded-full">
        {t('contrate.service_company_badge')}
      </span>
      {waLink && (
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex items-center justify-center gap-1.5 w-full min-h-11 bg-teal text-white rounded-xl text-sm font-semibold hover:bg-teal-dark transition-colors"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          {t('contrate.pedir_orcamento')}
        </a>
      )}
    </MagicCard>
  )
}

// ── Category filter ────────────────────────────────────────────────────────
/** Link de verdade para /contrate/{categoria}, para o buscador seguir. O clique
 *  simples so filtra a lista, como antes; ctrl ou cmd abre a pagina da categoria. */
function FiltroDeCategoria({ categoria, ativa, onEscolher }: {
  categoria: ProfessionalCategory
  ativa: boolean
  onEscolher: (c: ProfessionalCategory) => void
}) {
  const { t } = useTranslation()
  const lp = useLocalePath()
  return (
    <Link
      href={lp(`/contrate/${categoria}`)}
      prefetch={false}
      aria-current={ativa ? 'true' : undefined}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        onEscolher(categoria)
      }}
      className={`inline-flex items-center min-h-11 px-4 rounded-full text-sm font-semibold transition-colors ${
        ativa
          ? 'bg-teal text-white'
          : 'bg-white dark:bg-card border border-[#E8E4DF] dark:border-border-1 text-[#555] dark:text-[#C0BCB8] hover:bg-[#F5F2EE] dark:hover:bg-white/10'
      }`}
    >
      {t(`contrate.categorias.${categoria}`)}
    </Link>
  )
}

// ── Loading spinner ────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="w-8 h-8 border-2 border-teal border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────
type ContrateProps = {
  categoriaInicial?: ProfessionalCategory
  /** Lidos no servidor, para as listas sairem com link ja no HTML. */
  profissionais?: ProfissionalDoCartao[]
  empresas?: ServiceCompany[]
  servicos?: ServiceListing[]
}

export default function Contrate({ categoriaInicial, profissionais, empresas, servicos }: ContrateProps) {
  type Tab = 'empresas' | 'profissionais' | 'vagas'
  const [activeTab, setActiveTab] = useState<Tab>('profissionais')
  const [categoryFilter, setCategoryFilter] = useState<ProfessionalCategory | 'all'>(categoriaInicial ?? 'all')
  const [showServiceForm, setShowServiceForm] = useState(false)
  const [showJobForm, setShowJobForm] = useState(false)

  const { t } = useTranslation()
  const lp = useLocalePath()

  const doServidor = categoryFilter === 'all' ? profissionais : profissionais?.filter(p => p.category === categoryFilter)
  // So com os campos do cartao; a consulta roda ao abrir a pagina e traz o registro inteiro.
  const { data: professionals = [], isLoading: prosLoading } = useProfessionals(categoryFilter, doServidor as Professional[] | undefined)
  const { data: services = [], isLoading: servicesLoading } = useServices(undefined, { initialData: servicos, initialDataUpdatedAt: 0 })
  const { data: companies = [], isLoading: companiesLoading } = useServiceCompanies(empresas)
  const { data: jobs = [], isLoading: jobsLoading } = useJobs()

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      {/* Hero */}
      <section className="bg-[#1A1A1A]">
        <div className="max-w-5xl mx-auto px-5 md:px-8 pt-12 pb-0">
          <div className="inline-flex items-center gap-2 bg-teal/20 text-teal text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
            <Briefcase className="w-3.5 h-3.5" /> {t('contrate.badge')}
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white leading-tight mb-2">
            <Trans i18nKey="contrate.hero_title" components={{ br: <br className="hidden md:block" /> }} />
          </h1>
          <p className="text-[#888] text-sm mb-8 max-w-lg">
            {t('contrate.hero_sub')}
          </p>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-[#333]">
            {[
              { id: 'profissionais' as Tab, label: t('contrate.tab_profissionais'), icon: <User className="w-3.5 h-3.5" />, count: professionals.length + services.length },
              { id: 'empresas' as Tab, label: t('contrate.tab_empresas'), icon: <Building2 className="w-3.5 h-3.5" />, count: companies.length },
              { id: 'vagas' as Tab, label: t('contrate.tab_vagas'), icon: <Briefcase className="w-3.5 h-3.5" />, count: jobs.length },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-5 min-h-11 text-sm font-semibold border-b-2 -mb-px transition-colors ${
                  activeTab === tab.id
                    ? 'border-teal text-teal'
                    : 'border-transparent text-[#888] hover:text-white'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.count > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.id ? 'bg-teal/20 text-teal' : 'bg-[#333] text-[#888]'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-5xl mx-auto px-5 md:px-8 py-8">

        {/* ── Profissionais ── */}
        {activeTab === 'profissionais' && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`inline-flex items-center min-h-11 px-4 rounded-full text-sm font-semibold transition-colors ${
                    categoryFilter === 'all'
                      ? 'bg-teal text-white'
                      : 'bg-white dark:bg-card border border-[#E8E4DF] dark:border-border-1 text-[#555] dark:text-[#C0BCB8] hover:bg-[#F5F2EE] dark:hover:bg-white/10'
                  }`}
                >
                  {t('professional.all_categories')}
                </button>
                {(['casa', 'servicos'] as const).map(grupo => (
                  <div key={grupo} className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-fg-3-texto pl-1">
                      {t(`contrate.grupos.${grupo}`)}
                    </span>
                    {GRUPOS_DE_CATEGORIA[grupo].map(cat => (
                      <FiltroDeCategoria key={cat} categoria={cat} ativa={categoryFilter === cat} onEscolher={setCategoryFilter} />
                    ))}
                  </div>
                ))}
                <FiltroDeCategoria categoria="outro" ativa={categoryFilter === 'outro'} onEscolher={setCategoryFilter} />
              </div>
              <button
                type="button"
                onClick={() => setShowServiceForm(true)}
                className="flex-shrink-0 inline-flex items-center min-h-11 text-sm font-semibold text-teal border border-teal/30 bg-teal/5 hover:bg-teal/10 px-4 rounded-full transition-colors"
              >
                {t('contrate.oferecer_servico')}
              </button>
            </div>

            {(prosLoading || servicesLoading) ? <Spinner /> : (
              categoryFilter !== 'all' ? professionals.length === 0 : (professionals.length === 0 && services.length === 0)
            ) ? (
              categoryFilter !== 'all' ? (
                <div className="text-center py-16">
                  <User className="w-10 h-10 text-[#E8E4DF] mx-auto mb-3" />
                  <p className="text-sm font-semibold text-[#1A1A1A] dark:text-white mb-1">
                    {t('contrate.convite_primeiro', { categoria: t(`contrate.categorias.${categoryFilter}`) })}
                  </p>
                  <p className="text-sm text-fg-3-texto max-w-sm mx-auto mb-4">
                    {t('contrate.convite_sub')}
                  </p>
                  <Link
                    href={lp(`/cadastre/profissional?categoria=${categoryFilter}`)}
                    className="inline-flex items-center justify-center bg-teal text-white rounded-xl px-5 py-2.5 text-xs font-semibold hover:bg-teal/90 transition-colors"
                  >
                    {t('contrate.convite_cta')}
                  </Link>
                </div>
              ) : (
                <div className="text-center py-16">
                  <User className="w-10 h-10 text-[#E8E4DF] mx-auto mb-3" />
                  <p className="text-sm text-fg-3-texto">{t('professional.no_professionals')}</p>
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {professionals.map((pro, i) => <BlurFade key={pro.id} delay={(i % 4) * 70} className="h-full"><ProfessionalCard pro={pro} /></BlurFade>)}
                {/* Legacy freelancer listings (gostoso_service_listings) — approved by admin but had
                    no public rendering anywhere before this fix. Own taxonomy (ServiceCategory), so
                    only shown alongside the unfiltered "todas" view to avoid mixing category systems. */}
                {categoryFilter === 'all' && services.map((svc, i) => <BlurFade key={svc.id} delay={(i % 4) * 70} className="h-full"><ServiceCard service={svc} /></BlurFade>)}
              </div>
            )}
          </>
        )}

        {/* ── Empresas ── */}
        {/* Fica no HTML mesmo com a aba fechada, para os links existirem. */}
        <div hidden={activeTab !== 'empresas'}>
          {companiesLoading ? <Spinner /> : companies.length === 0 ? (
            <div className="text-center py-16">
              <Building2 className="w-10 h-10 text-[#E8E4DF] mx-auto mb-3" />
              <p className="text-sm text-fg-3-texto">{t('contrate.sem_empresas')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {companies.map((c, i) => <BlurFade key={c.id} delay={(i % 4) * 70} className="h-full"><ServiceCompanyCard company={c} /></BlurFade>)}
            </div>
          )}
        </div>

        {/* ── Vagas ── */}
        {activeTab === 'vagas' && (
          <>
            <div className="flex justify-end mb-4">
              <button
                type="button"
                onClick={() => setShowJobForm(true)}
                className="flex-shrink-0 inline-flex items-center min-h-11 text-sm font-semibold text-ocre border border-ocre/30 bg-ocre/5 hover:bg-ocre/10 px-4 rounded-full transition-colors"
              >
                {t('contrate.publicar_vaga')}
              </button>
            </div>
            {jobsLoading ? <Spinner /> : jobs.length === 0 ? (
              <div className="text-center py-16">
                <Briefcase className="w-10 h-10 text-[#E8E4DF] mx-auto mb-3" />
                <p className="text-sm text-fg-3-texto">{t('contrate.sem_vagas')}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {jobs.map((job, i) => <BlurFade key={job.id} delay={(i % 4) * 70}><JobCard job={job} /></BlurFade>)}
              </div>
            )}
          </>
        )}

        {/* CTA */}
        <div className="mt-12 bg-[#1A1A1A] rounded-2xl px-5 md:px-8 py-10 text-center">
          <p className="text-white font-display text-xl font-bold mb-2">
            {t('contrate.cta_titulo')}
          </p>
          <p className="text-[#888] text-sm mb-6 max-w-sm mx-auto">
            {t('contrate.cta_desc')}
          </p>
          <Link
            href={lp('/cadastre')}
            className="inline-flex items-center gap-2 bg-teal text-white px-7 py-3.5 rounded-2xl min-h-11 font-semibold text-sm hover:bg-teal/90 transition-colors"
          >
            {t('contrate.cta_btn')}
          </Link>
        </div>
      </section>

      {showServiceForm && <ServiceForm onClose={() => setShowServiceForm(false)} />}
      {showJobForm && <JobForm onClose={() => setShowJobForm(false)} />}
    </div>
  )
}
