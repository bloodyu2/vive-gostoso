import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import pt from '@/locales/pt.json'
import en from '@/locales/en.json'
import es from '@/locales/es.json'
import { PRAIAS_MARES } from '@/data/praias-mares'
import { PONTOS_MAPA } from '@/data/pontos-mapa'
import { ITENS_VITRINE, textosVitrine } from '@/lib/explore/vitrine'
import { textosCapaMares } from '@/lib/blog/capa-mares'
import { textosCapaSemCarro } from '@/lib/blog/capa-sem-carro'
import { capaTipografica, ehChaveCapaTipografica, palavrasDaCapa, type ChaveCapaTipografica } from '@/lib/blog/capa-tipografica'

/* Imagem de compartilhamento da home, do Explore e capa do post da tabua (1200x630). Fica numa rota de
   API, e nao num opengraph-image.tsx, porque o arquivo de metadados vale para
   todas as rotas filhas e passaria por cima da imagem de cada praia da tabua.
   Fonte padrao do next/og, como no card das praias (ver decisoes.md). */
export const revalidate = 86400

const DICIONARIOS = { pt, en, es } as const
const TEAL = '#0D7C7C'
const FUNDO = '#F5F2EE'
const TINTA = '#1A1A1A'
const CINZA = '#3D3D3D'
const CORAL = '#E05A3A'
const ROTAS = ['home', 'explore', 'blog-mares', 'blog-sem-carro']

export async function GET(request: Request, { params }: { params: Promise<{ rota: string }> }) {
  const { rota } = await params
  if (!ROTAS.includes(rota) && !ehChaveCapaTipografica(rota)) return new Response('Not found', { status: 404 })
  const busca = new URL(request.url).searchParams
  const bruto = busca.get('lang')
  const lang = bruto === 'en' || bruto === 'es' ? bruto : 'pt'
  if (ehChaveCapaTipografica(rota)) return capaTipograficaDePost(rota, busca.get('versao') === 'completa', lang)
  if (rota === 'blog-mares') return capaMares(lang)
  if (rota === 'blog-sem-carro') return capaSemCarro(lang)
  const d = DICIONARIOS[lang]
  const v = textosVitrine(lang)
  const titulo = rota === 'home' ? d.meta.home.title : d.explore_indice.h1
  const itens =
    rota === 'home'
      ? ITENS_VITRINE.slice(0, 6).map((i) => v.itens[i.id].titulo)
      : [v.itens.mares.titulo, `${PRAIAS_MARES.length} ${lang === 'en' ? 'beaches' : lang === 'es' ? 'playas' : 'praias'}`, d.explore_indice.mapa_titulo, `${PONTOS_MAPA.length} ${lang === 'en' ? 'points' : lang === 'es' ? 'puntos' : 'pontos'}`]

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: FUNDO, padding: '64px 72px' }}>
        <div style={{ display: 'flex', fontSize: 30, color: TEAL, fontWeight: 700 }}>vivegostoso.com.br</div>
        <div style={{ display: 'flex', fontSize: 68, color: TINTA, fontWeight: 700, marginTop: 16, lineHeight: 1.05, letterSpacing: '-0.02em' }}>
          {titulo}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: 44, gap: 14 }}>
          {itens.map((i) => (
            <div key={i} style={{ display: 'flex', fontSize: 28, color: CINZA, border: `2px solid ${TEAL}`, borderRadius: 999, padding: '8px 22px' }}>
              {i}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', marginTop: 'auto', justifyContent: 'flex-end' }}>
          <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: TINTA }}>
            Vive Gostoso<span style={{ color: CORAL }}>.</span>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}

/* Curva de mare desenhada (duas ondas num dia), 1056x200. Nao e dado real:
   e a ilustracao da capa do post. */
const CURVA_L = 1056
const CURVA_A = 200
function pontosDaCurva(): Array<[number, number]> {
  const pts: Array<[number, number]> = []
  for (let i = 0; i <= 48; i++) {
    const x = (CURVA_L * i) / 48
    const y = CURVA_A / 2 - Math.cos((i / 48) * 4 * Math.PI + 0.6) * (CURVA_A * 0.38)
    pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10])
  }
  return pts
}

/* Moldura comum das capas de post (1200x630): dominio no topo, titulo, subtitulo, desenho e marca. */
function capaDePost(lang: 'pt' | 'es' | 'en', textos: { titulo: string; subtitulo: string }, desenho: React.ReactNode) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: FUNDO, padding: '56px 72px 48px' }}>
        <div style={{ display: 'flex', fontSize: 30, color: TEAL, fontWeight: 700 }}>vivegostoso.com.br</div>
        <div style={{ display: 'flex', fontSize: 64, color: TINTA, fontWeight: 700, marginTop: 14, lineHeight: 1.05, letterSpacing: '-0.02em' }}>
          {textos.titulo}
        </div>
        <div style={{ display: 'flex', fontSize: 32, color: CINZA, marginTop: 14 }}>{textos.subtitulo}</div>
        {desenho}
        <div style={{ display: 'flex', marginTop: 20, justifyContent: 'flex-end' }}>
          <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: TINTA }}>
            Vive Gostoso<span style={{ color: CORAL }}>.</span>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}

function capaMares(lang: 'pt' | 'es' | 'en') {
  const pts = pontosDaCurva()
  const linha = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
  const area = `${linha} L${CURVA_L} ${CURVA_A} L0 ${CURVA_A} Z`
  const [mx, my] = pts[15]
  return capaDePost(
    lang,
    textosCapaMares(lang),
    <svg width={CURVA_L} height={CURVA_A} viewBox={`0 0 ${CURVA_L} ${CURVA_A}`} style={{ marginTop: 'auto' }}>
      <path d={area} fill={TEAL} fillOpacity={0.12} />
      <path d={linha} fill="none" stroke={TEAL} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={mx} cy={my} r={14} fill={CORAL} stroke={FUNDO} strokeWidth={5} />
    </svg>,
  )
}

/* Trilha desenhada (uma linha que serpenteia com paradas), mesmo tamanho da curva da tabua. Nao e mapa:
   e a ilustracao da capa. As paradas em teal sao os destinos a pe; o ponto coral e quem caminha. */
const PARADAS = [6, 17, 29, 41]
function capaSemCarro(lang: 'pt' | 'es' | 'en') {
  const pts: Array<[number, number]> = []
  for (let i = 0; i <= 48; i++) {
    const x = (CURVA_L * i) / 48
    const y = CURVA_A / 2 - Math.sin((i / 48) * 3 * Math.PI + 0.3) * (CURVA_A * 0.3) - (i / 48) * 24 + 12
    pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10])
  }
  const linha = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
  const area = `${linha} L${CURVA_L} ${CURVA_A} L0 ${CURVA_A} Z`
  const [px, py] = pts[23]
  return capaDePost(
    lang,
    textosCapaSemCarro(lang),
    <svg width={CURVA_L} height={CURVA_A} viewBox={`0 0 ${CURVA_L} ${CURVA_A}`} style={{ marginTop: 'auto' }}>
      <path d={area} fill={TEAL} fillOpacity={0.12} />
      <path d={linha} fill="none" stroke={TEAL} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 16" />
      {PARADAS.map((i) => (
        <circle key={i} cx={pts[i][0]} cy={pts[i][1]} r={10} fill={FUNDO} stroke={TEAL} strokeWidth={5} />
      ))}
      <circle cx={px} cy={py} r={14} fill={CORAL} stroke={FUNDO} strokeWidth={5} />
    </svg>,
  )
}

/* Capas tipograficas dos posts de dezembro de 2026 (sem foto): fundo teal escuro, titulo em Fraunces creme com uma
   palavra em ocre, logo oficial em pilula creme no canto superior esquerdo, selo coral e dominio em Jakarta.
   Titulo em linhas desenhadas em capa-tipografica.ts: a quebra so acontece entre palavras. Margem de 80 px em cima e embaixo e de 112 px nas laterais: o card do blog (PostCard, 16:10, object-cover) corta 96 px de cada lado de uma imagem 1200x630.
   Contrastes medidos: creme sobre teal 6,79:1; ocre sobre teal 3,45:1 (texto grande, minimo 3:1); tinta sobre coral 4,72:1.
   Fontes e logo sao arquivos locais (o gerador nao enxerga o Google Fonts); o tracing esta em next.config.ts. */
const TEAL_ESCURO = '#085E5E'
const OCRE = '#E8A04E'

async function capaTipograficaDePost(chave: ChaveCapaTipografica, completa: boolean, lang: 'pt' | 'en' | 'es') {
  const capa = capaTipografica(chave, completa, lang)
  const pasta = join(process.cwd(), 'src', 'assets', 'fonts', 'blog')
  const [fraunces, jakarta500, jakarta700, logo] = await Promise.all([
    readFile(join(pasta, 'Fraunces-700.ttf')),
    readFile(join(pasta, 'Jakarta-500.ttf')),
    readFile(join(pasta, 'Jakarta-700.ttf')),
    readFile(join(process.cwd(), 'public', 'brand', 'wordmark-horizontal.png')),
  ])
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`
  const palavras = palavrasDaCapa(capa)
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: TEAL_ESCURO, padding: '80px 112px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: FUNDO, borderRadius: 999, padding: '10px 28px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={208} height={64} alt="" />
          </div>
          <div style={{ display: 'flex', fontFamily: 'Jakarta', fontWeight: 700, fontSize: 22, letterSpacing: '0.14em', color: TINTA, backgroundColor: CORAL, borderRadius: 999, padding: '10px 26px' }}>
            BLOG
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Fraunces', fontWeight: 700, fontSize: capa.tamanho ?? 64, lineHeight: 1.1, letterSpacing: '-0.01em', color: FUNDO }}>
            {palavras.map((linha, i) => (
              <div key={i} style={{ display: 'flex', columnGap: 17 }}>
                {linha.map((partes, j) => (
                  <div key={j} style={{ display: 'flex' }}>
                    {partes.map((p, k) => (
                      <span key={k} style={{ color: p.destaque ? OCRE : FUNDO }}>{p.texto}</span>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', fontFamily: 'Jakarta', fontWeight: 500, fontSize: 26, color: FUNDO, marginTop: 28 }}>{lang === 'pt' ? 'vivegostoso.com.br/blog' : `vivegostoso.com.br/${lang}/blog`}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Fraunces', data: fraunces, style: 'normal', weight: 700 },
        { name: 'Jakarta', data: jakarta500, style: 'normal', weight: 500 },
        { name: 'Jakarta', data: jakarta700, style: 'normal', weight: 700 },
      ],
    },
  )
}
