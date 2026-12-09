// proxy.ts (era middleware.ts -- Next 16 renomeou a convencao)
import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'
import { montarCsp } from '@/lib/csp'

const intlMiddleware = createMiddleware(routing)

function gerarNonce(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return btoa(String.fromCharCode(...bytes))
}

/** Caminhos que devolvem 410 Gone (KAN-1113).
 *
 *  Por que aqui e nao em next.config.ts: o `redirects()` do Next so emite 3xx,
 *  nao existe como devolver 410 por ele, e o projeto nao tinha nenhum mecanismo
 *  de 410 -- so `notFound()` e as listas de redirect. Esta e a peca que faltava.
 *
 *  Os tres caminhos sao base64 de 16 bytes, exatamente o formato do nonce de CSP
 *  que este mesmo arquivo gera logo acima. Nunca foram conteudo do site, nao
 *  estao no sitemap e nenhuma rota os monta, entao nao ha destino a inventar: um
 *  308 para a home viraria soft-404. O 410 faz o Google tirar do indice.
 *
 *  CUIDADO ao mexer nesta lista: o valor base64 tem `+`, `=` e `/`, e a barra de
 *  dentro do valor parte o caminho em segmentos -- e por isso que o primeiro
 *  aparece como `/L/...`, onde o `L` e o primeiro caractere do valor e nao uma
 *  pasta. O casamento e por `pathname` INTEIRO e exato. Nunca por prefixo nem por
 *  segmento: um prefixo `/L/` levaria 410 a qualquer rota futura sob /L/, e o
 *  criterio deste ticket e que o 404 amigavel do site continue valendo para todo
 *  o resto. */
const CAMINHOS_410 = new Set([
  '/L/ATz06Ib+Os2FJKd/PGA==',
  '/ZX0lx+eBxzhXuva+IbrXQ==',
  '/miECkbYS+92GLlQtthOYA==',
])

function ehCaminho410(pathname: string): boolean {
  if (CAMINHOS_410.has(pathname)) return true
  /* O mesmo caminho pode chegar percent-encoded (`%2B` no lugar do `+`, `%3D` no
     lugar do `=`), dependendo de quem faz a requisicao. Comparamos tambem a forma
     decodificada para o 410 nao escapar por diferenca de codificacao. */
  try {
    return CAMINHOS_410.has(decodeURIComponent(pathname))
  } catch {
    /* Percent-encoding invalido: nao e nenhum dos tres, segue o fluxo normal. */
    return false
  }
}

/* Sem CSS inline: a CSP do site exige nonce em `style`, e esta pagina e uma
   lapide para rastreador. O link para /explore fica para quem cair aqui de olho. */
const CORPO_410 = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Endereco que nao existe mais</title></head>
<body>
<h1>Este endereco nao existe mais</h1>
<p>Ele nunca foi uma pagina do Vive Gostoso e nao tem substituto.</p>
<p><a href="/explore">Ver o que tem em Sao Miguel do Gostoso</a></p>
</body>
</html>
`

/** A CSP precisa estar nos DOIS lados, e a ordem importa.
 *
 *  No lado da REQUISICAO: o Next le o nonce do cabecalho
 *  `Content-Security-Policy` da requisicao para marcar os scripts inline dele
 *  (o bootstrap `self.__next_f` e as tags dos chunks). Sem isso, esses scripts
 *  saem sem nonce e a CSP de resposta os bloqueia, o que derruba a hidratacao
 *  do site inteiro.
 *
 *  No lado da RESPOSTA: e o cabecalho que o navegador de fato aplica.
 *
 *  E o cabecalho tem que estar na requisicao ANTES de chamar o next-intl: ele
 *  monta um `new Headers(request.headers)` proprio para o rewrite, e so copia o
 *  que ja estiver la. Setar depois faz o nonce sumir sem erro nenhum. */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const nonce = gerarNonce()
  const csp = montarCsp(nonce)

  /* O 410 vem antes de tudo: e resposta final, nao passa pelo i18n (que daria um
     rewrite para /pt/...) nem pelo refresh de sessao do Supabase. O casamento e
     exato, entao qualquer outro caminho segue o fluxo normal e continua caindo
     no 404 amigavel do site. */
  if (ehCaminho410(pathname)) {
    return new NextResponse(CORPO_410, {
      status: 410,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex',
        'Content-Security-Policy': csp,
      },
    })
  }

  // Antes de qualquer middleware: o next-intl copia estes headers no rewrite.
  request.headers.set('x-nonce', nonce)
  request.headers.set('Content-Security-Policy', csp)

  let resposta: NextResponse

  // Rotas de API nao passam pelo i18n nem pelo refresh de sessao do Supabase --
  // sem isso, /api/csp-report cai no intlMiddleware e o POST do navegador nunca
  // chega no Route Handler (next-intl reescreve/redireciona para /pt/api/csp-report).
  if (pathname.startsWith('/api/')) {
    resposta = NextResponse.next({ request: { headers: request.headers } })
  } else if (pathname.startsWith('/cadastre') || pathname.startsWith('/auth')) {
    // Rotas autenticadas: supabase session primeiro (sem i18n prefix)
    resposta = await updateSession(request)
  } else if (pathname === '/sitemap.xml' || pathname === '/robots.txt') {
    // Arquivos especiais do Next.js que nao devem passar pelo i18n
    resposta = NextResponse.next({ request: { headers: request.headers } })
  } else {
    // Demais rotas: i18n middleware primeiro. next-intl retorna 200 com rewrite
    // headers para o locale padrao (pt), entao devolvemos sempre a resposta dele
    // para o rewrite ser aplicado.
    resposta = intlMiddleware(request) ?? (await updateSession(request))
  }

  resposta.headers.set('Content-Security-Policy', csp)
  return resposta
}

export const config = {
  /* Arquivos estaticos de public/ que NAO podem passar pelo i18n: o proxy os reescrevia para
     /pt/<arquivo> e davam 404 (visto no QA de 08/11/2026): o swe-worker-*.js e o workbox-*.js do
     service worker (o sw.js lista o swe-worker no precache) e o arquivo de verificacao do Google
     Search Console (googleXXXX.html). /baixar (pagina de download do app e pagina do desafio Turnstile, em
     public/baixar) tambem fica de fora: sao paginas estaticas com a propria CSP, sem prefixo de idioma. */
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icons|manifest.json|sw.js|swe-worker-[^/]+\\.js|workbox-[^/]+\\.js|baixar(?:/|$)|google[a-z0-9]+\\.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
