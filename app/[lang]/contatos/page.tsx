import type { Metadata } from 'next'
import { Phone, Mail, MapPin, ExternalLink } from 'lucide-react'
import { buildPageMetadata } from '@/lib/page-metadata'
import { SECOES, numeroDe, telHref, type Contato, type Idioma } from '@/data/contatos-uteis'
import { routing } from '../../../i18n/routing'

/* Contatos de emergência e serviços úteis (pedido do Victor, 09/12/2026). Todo dado vem de
   src/data/contatos-uteis.ts, que tem a regra de fonte única e o que fica de fora. */

const idioma = (l: string): Idioma => (l === 'en' || l === 'es' ? l : 'pt')

const UI: Record<Idioma, {
  titulo: string
  lead: string
  emergenciaRapida: string
  endereco: string
  fonte: string
  lida: string
  aviso: string
}> = {
  pt: {
    titulo: 'Contatos úteis e emergência',
    lead: 'Telefones e endereços de São Miguel do Gostoso e da região, copiados das fontes oficiais. Cada linha mostra a fonte e o dia em que ela foi lida. O que a fonte oficial não publica não aparece aqui como número.',
    emergenciaRapida: 'Em emergência, toque para ligar',
    endereco: 'Endereço',
    fonte: 'Fonte',
    lida: 'lida em 09/12/2026',
    aviso: 'Fontes oficiais lidas em 09/12/2026.',
  },
  en: {
    titulo: 'Emergency and useful contacts',
    lead: 'Phone numbers and addresses for São Miguel do Gostoso and the region, copied from official sources. Each line shows the source and the day it was read. Anything the official source does not publish is not listed here as a number.',
    emergenciaRapida: 'In an emergency, tap to call',
    endereco: 'Address',
    fonte: 'Source',
    lida: 'read on 9 Dec 2026',
    aviso: 'Official sources read on 9 Dec 2026.',
  },
  es: {
    titulo: 'Contactos de emergencia y útiles',
    lead: 'Teléfonos y direcciones de São Miguel do Gostoso y la región, copiados de las fuentes oficiales. Cada línea muestra la fuente y el día en que fue consultada. Lo que la fuente oficial no publica no aparece aquí como número.',
    emergenciaRapida: 'En una emergencia, toque para llamar',
    endereco: 'Dirección',
    fonte: 'Fuente',
    lida: 'consultada el 09/12/2026',
    aviso: 'Fuentes oficiales consultadas el 09/12/2026.',
  },
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return buildPageMetadata('contatos', (await params).lang)
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ lang: locale }))
}

const LINK = 'underline underline-offset-2 decoration-border-1 hover:decoration-current'

function CartaoContato({ c, l }: { c: Contato; l: Idioma }) {
  const ui = UI[l]
  return (
    <li id={c.id} className="rounded-2xl bg-white dark:bg-card border border-border-1 p-5 md:p-6 scroll-mt-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-display font-semibold text-lg md:text-xl text-fg-1 leading-snug">{c.nome[l]}</h3>
        {c.curto ? (
          <a
            href={telHref(c.curto)}
            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-teal-dark text-white font-display font-bold text-xl px-4 min-h-11"
          >
            <Phone className="size-4" aria-hidden />
            {c.curto}
          </a>
        ) : null}
      </div>
      {c.uso ? <p className="mt-2">{c.uso[l]}</p> : null}
      <dl className="mt-3 space-y-2 text-base">
        {c.endereco || c.enderecoSaida ? (
          <div className="flex gap-2">
            <dt className="sr-only">{ui.endereco}</dt>
            <MapPin className="size-4 mt-1 shrink-0 text-fg-2" aria-hidden />
            <dd>{c.endereco ?? c.enderecoSaida?.[l]}</dd>
          </div>
        ) : null}
        {(c.telefones ?? []).map((t) => {
          const numero = numeroDe(t)
          return (
            <div key={numero} className="flex gap-2">
              <dt className="sr-only">Tel.</dt>
              <Phone className="size-4 mt-1 shrink-0 text-fg-2" aria-hidden />
              <dd>
                {typeof t === 'string' ? null : <span>{t.rotulo[l]}: </span>}
                <a className={`${LINK} font-semibold text-fg-1 whitespace-nowrap`} href={telHref(numero)}>{numero}</a>
              </dd>
            </div>
          )
        })}
        {c.telefoneSaida ? (
          <div className="flex gap-2">
            <dt className="sr-only">Tel.</dt>
            <Phone className="size-4 mt-1 shrink-0 text-fg-2" aria-hidden />
            <dd>{c.telefoneSaida[l]}</dd>
          </div>
        ) : null}
        {(c.emails ?? []).map((e) => (
          <div key={e} className="flex gap-2">
            <dt className="sr-only">E-mail</dt>
            <Mail className="size-4 mt-1 shrink-0 text-fg-2" aria-hidden />
            <dd className="break-all"><a className={LINK} href={`mailto:${e}`}>{e}</a></dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm">
        {ui.fonte}:{' '}
        {c.fontes.map((f, i) => (
          <span key={f.url}>
            {i > 0 ? '; ' : null}
            <a className={`${LINK} inline-flex items-center gap-1`} href={f.url} target="_blank" rel="noopener noreferrer">
              {f.rotulo}
              <ExternalLink className="size-3" aria-hidden />
            </a>
            {f.nota ? ` (${f.nota[l]})` : null}
          </span>
        ))}
        , {ui.lida}
      </p>
    </li>
  )
}

export default async function ContatosPage({ params }: { params: Promise<{ lang: string }> }) {
  const l = idioma((await params).lang)
  const ui = UI[l]
  const rapidos = SECOES[0].contatos.filter((c) => c.curto)

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-8 pt-12 md:pt-20 pb-20">
      <h1 className="font-display font-bold text-4xl md:text-5xl leading-[1.1] tracking-tight text-fg-1 mb-5">{ui.titulo}</h1>
      <p className="text-fg-3-texto text-base md:text-lg leading-relaxed">{ui.lead}</p>

      <section aria-labelledby="ligar-agora" className="mt-8 rounded-2xl bg-teal-dark text-white p-5 md:p-6">
        <h2 id="ligar-agora" className="font-display font-semibold text-lg">{ui.emergenciaRapida}</h2>
        <ul className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {rapidos.map((c) => (
            <li key={c.id} className="last:odd:col-span-2 sm:last:odd:col-span-1">
              <a
                href={telHref(c.curto!)}
                className="flex h-full flex-col items-center justify-start rounded-xl bg-white/10 hover:bg-white/20 min-h-20 px-2 py-3 text-center"
              >
                <span className="font-display font-bold text-3xl leading-none">{c.curto}</span>
                <span className="mt-1 text-xs leading-tight">{c.nome[l]}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <nav className="mt-8 flex flex-wrap gap-2 text-sm">
        {SECOES.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="rounded-full border border-border-1 px-3 min-h-9 inline-flex items-center text-fg-1">
            {s.titulo[l]}
          </a>
        ))}
      </nav>

      <div className="mt-10 text-fg-3-texto text-base md:text-lg leading-relaxed space-y-12">
        {SECOES.map((s) => (
          <section key={s.id} id={s.id} className="border-t border-border-1 pt-6 scroll-mt-24">
            <h2 className="font-display font-semibold text-2xl md:text-3xl text-fg-1 mb-3">{s.titulo[l]}</h2>
            {s.intro ? <p className="mb-5">{s.intro[l]}</p> : null}
            <ul className="space-y-4">
              {s.contatos.map((c) => <CartaoContato key={c.id} c={c} l={l} />)}
            </ul>
            {s.notas?.map((n) => <p key={n.pt} className="mt-4 text-sm">{n[l]}</p>)}
          </section>
        ))}
        <p className="text-sm">{ui.aviso}</p>
      </div>
    </div>
  )
}
