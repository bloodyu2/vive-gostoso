// next.config.ts
import type { NextConfig } from 'next'
import withPWA from '@ducanh2912/next-pwa'
import createNextIntlPlugin from 'next-intl/plugin'
import enderecosAposentados from './src/data/enderecos-aposentados.json'

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

// Content-Security-Policy -- ver docs/security-audit/relatorio-auditoria-seguranca.pdf (F5).
//
// A CSP NAO mora mais aqui. Ela saiu para o `proxy.ts` (era middleware.ts) em 2026-09-19,
// para o KAN-347: `script-src` tinha `'unsafe-inline'`, e nonce so pode ser gerado por
// requisicao, o que um cabecalho estatico do next.config nao faz. Lá ela sai com
// `'nonce-<por requisicao>'` e `'strict-dynamic'`, que e o que tira o `unsafe-inline` do
// caminho. Os demais cabecalhos de seguranca continuam estaticos aqui, logo abaixo.
// Se alguem um dia reclamar de script bloqueado, o lugar de olhar e o `montarCsp` do
// proxy.ts, nao este arquivo. Nao readicione Content-Security-Policy aqui: dois cabecalhos
// com o mesmo nome se sobrescrevem e o nonce desaparece sem aviso.

const config: NextConfig = {
  poweredByHeader: false,
  /* Os recortes de fonte do card de compartilhamento da /bio sao lidos do disco em
     tempo de execucao, e o rastreador de arquivos do Next nao enxerga um readFile
     montado com process.cwd(). Sem esta linha os .ttf ficam de fora do pacote e a
     imagem quebra so em producao, que e o pior lugar para descobrir. */
  outputFileTracingIncludes: {
    '/[lang]/bio/opengraph-image': ['./app/[lang]/bio/*.ttf'],
    '/api/og/[rota]': ['./src/assets/fonts/blog/*.ttf', './public/brand/wordmark-horizontal.png'],
    '/[lang]/clube/cupom/[token]/imagem': ['./src/assets/fonts/clube/*.ttf'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'wppsmvgbagalczoardfl.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  /* Duplicatas de negocio: dois registros para a mesma casa, os dois indexados
     pelo Google, que reportou "copia sem pagina canonica selecionada pelo
     usuario". A duplicata e desativada no banco, mas desativar sozinho faz a
     URL virar 404 e joga fora a autoridade que ela ja acumulou. O 301 manda
     essa autoridade para o registro que fica.

     O prefixo de idioma e preservado: /es/negocio/duplicata vai para
     /es/negocio/mantido, nunca para a versao pt, senao o redirect contradiz o
     hreflang e reintroduz o problema por outra porta.

     Vitor B: o texto que estava aqui dizia que ele ficou de fora por existirem
     dois registros dividindo telefone, com nome e endereco diferentes. Isso nao
     era verdade, e por isso a decisao ficou parada a espera de uma escolha que
     nao precisava ser feita.

     Leitura do banco de producao em 09/12/2026 (`gostoso_businesses`, select):
     existe UM registro so, `vitor-b-la-pasta`, publicado, instagram
     `restaurantevitorb_smg`. O slug `restaurante-vitor-b` nao tem registro
     nenhum. Nao ha duplicata, nao ha o que escolher: o destino e o unico que
     existe, e o slug antigo so precisa apontar para ele (KAN-1112). */
  /* /baixar: a pagina de download do app saiu do ar em 08/12/2026 (ordem do Victor, ela anunciava
     "corrida ou entrega" e rendeu pedido de entrega de compras no WhatsApp do Vive). Sobrou so o desafio
     Turnstile do cadastro do app, que e estatico em public/baixar/verificar (gerado por
     download/build.mjs do repositorio do app). O proxy.ts nao passa por ele (matcher). */
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/baixar/verificar', destination: '/baixar/verificar/index.html' },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
  async redirects() {
    const duplicatas: Array<[string, string]> = [
      ['flor-de-caju-cafe-livros', 'flor-de-caju'],
      ['positano', 'positano-restaurante'],
      ['awara-pousada', 'awara-pousada-boutique'],
      // Slug trocado: restaurante-vitor-b virou vitor-b-la-pasta (KAN-1112).
      ['restaurante-vitor-b', 'vitor-b-la-pasta'],
    ]
    /* A rota /resolva saiu do produto em 2026-09-07. Ela esteve no sitemap nos
       tres idiomas, entao existe URL indexada e existe quem tenha guardado o
       link. O conteudo que ela prometia (mercado, farmacia, lavanderia,
       barbearia) nunca esteve la: sempre esteve em /contrate, que e o sucessor
       de verdade. Por isso 301 em vez de deixar dar 404. */
    const rotasRemovidas: Array<[string, string]> = [
      ['/resolva', '/contrate'],
      // A Praia do Amor e de Pipa, nao de Gostoso: a pagina de mares saiu em 08/10/2026.
      ['/explore/mares/praia-do-amor', '/explore/mares'],
      /* O Venturi Glamping saiu do /negocio e o sucessor e a /fique (KAN-1111).
         Fica aqui e nao em duplicatas de proposito: duplicatas fixa /negocio/ nos
         dois lados, e /negocio/fique responde 404. O slug /fique e o mesmo nos tres
         idiomas, entao o :lang do flatMap resolve en e es sem entrada extra. */
      ['/negocio/venturi-glamping', '/fique'],
      /* Eventos com UUID morto, levantados na varredura de 09/12/2026 (KAN-1112).
         Vao para a /participe, que e onde o evento novo e anunciado. Uma entrada
         por UUID resolve os tres idiomas, porque o flatMap abaixo gera o /:lang
         e o destino vira /:lang/participe: nao precisa de uma linha por locale. */
      ['/evento/af61b7d9-21e0-4b08-aa65-909484661f95', '/participe'],
      ['/evento/4cb54f69-fea7-460a-86f6-f3da1d2bdcad', '/participe'],
      ['/evento/54d6a681-2001-4e1e-89b2-72b5eb19e444', '/participe'],
      ['/evento/a7cac2ae-a898-4062-9fce-e3ef05d6a481', '/participe'],
      ['/evento/a44fdb72-4f46-42cc-9285-6d276e79b35d', '/participe'],
      ['/evento/4777752d-2205-4a00-bdcb-16f0196f3352', '/participe'],
      ['/evento/8d26bfbd-42cb-42a0-b622-8d161fdb9936', '/participe'],
      /* Farmacia Verde e RESTAURANTE com nome de farmacia: categoria
         Restaurantes, instagram `farmaciaverderestaurante`. Por isso o destino e
         a listagem de comida /come, e nao a /contrate nem um 410 -- as duas
         leituras anteriores do caso, corrigidas pelo Gerente em 09/12/2026
         (KAN-1112). Mandar quem procurava este restaurante para uma pagina de
         servico, ou para uma lapide, era enganar o visitante nos dois casos.

         Por que ela da 404 sem ter sido despublicada: no banco ela esta
         `is_published = true` mas `active = false`. Nao e bug de rota. O banco
         so guarda `updated_at`, que marca a ULTIMA ALTERACAO do registro:
         ultima alteracao em 20/09/2026, 08h27 de Brasilia (11:27:01Z). A data da
         desativacao nao esta registrada. Conferido por select em 09/12/2026, e
         ela nao esta no sitemap.

         SE REATIVAR O REGISTRO (active = true), APAGAR ESTA LINHA: o redirect
         roda antes da rota, entao com a linha aqui a pagina do negocio fica
         escondida atras do 308 e ninguem percebe.

         Fica aqui e nao em duplicatas porque o destino sai de /negocio/. O slug
         /come e o mesmo nos tres idiomas (/en/eat e /es/comer dao 404), entao o
         /:lang do flatMap manda cada idioma para a propria listagem e o redirect
         nao contradiz o hreflang. */
      ['/negocio/farmacia-verde', '/come'],
      /* Pizzaria Trilha do Vento (KAN-1115). Orfa: nao estava no relatorio do
         Search Console, apareceu numa varredura do banco por registros
         `is_published = true` com `active = false` -- ela e a farmacia-verde sao
         os dois unicos, e as duas tem o mesmo `updated_at`: ultima alteracao em
         20/09/2026, 08h27 de Brasilia (11:27:01Z). A data da desativacao nao
         esta registrada; o `updated_at` igual indica que a ultima alteracao das
         duas foi a mesma operacao, nao a data em que sairam do ar. Da 404 nos
         tres idiomas e esta fora do sitemap.

         Destino /come, a listagem de comida, porque nao ha sucessora propria:
         nenhuma pizzaria publicada com esse nome (hoje sao `quintal-pizzaria` e
         `trapiche-restaurante-pizzaria`) e o telefone antigo nao existe em
         nenhum negocio publicado.

         SE REATIVAR O REGISTRO (active = true), APAGAR ESTA LINHA: mesmo motivo
         da farmacia-verde acima. */
      ['/negocio/trilha-do-vento', '/come'],
      /* /contato no singular nunca existiu e dava 404, mas e o endereco que a pessoa digita
         ou que outro site escreve para a pagina de contatos uteis (09/12/2026). Mesmo
         mecanismo das rotas acima: o flatMap gera /en/contato e /es/contato para o
         proprio idioma, sem contradizer o hreflang. */
      ['/contato', '/contatos'],
    ]

    return [
      /* Posts e fichas que sairam do ar (src/data/enderecos-aposentados.json). Sao 301
         e nao 308 porque o pedido de SEO de 23/12/2026 pede 301. */
      ...enderecosAposentados.map(({ de, para }) => ({ source: de, destination: para, statusCode: 301 as const })),
      /* A area de cadastro nao tem prefixo de idioma: /en/cadastre e /es/cadastre davam 404. */
      { source: '/:lang(en|es)/cadastre', destination: '/cadastre', statusCode: 301 as const },
      { source: '/:lang(en|es)/cadastre/:path*', destination: '/cadastre/:path*', statusCode: 301 as const },
      ...duplicatas.flatMap(([de, para]) => [
        { source: `/negocio/${de}`, destination: `/negocio/${para}`, permanent: true },
        {
          source: `/:lang(en|es)/negocio/${de}`,
          destination: `/:lang/negocio/${para}`,
          permanent: true,
        },
      ]),
      ...rotasRemovidas.flatMap(([de, para]) => [
        { source: de, destination: para, permanent: true },
        { source: `/:lang(en|es)${de}`, destination: `/:lang${para}`, permanent: true },
      ]),
    ]
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self), payment=(), usb=(), interest-cohort=()' },
        ],
      },
    ]
  },
}

export default withPWA({
  dest: 'public',
  cacheOnFrontEndNav: true,
  reloadOnOnline: true,
  disable: process.env.NODE_ENV === 'development',
  /* Dado pessoal nao fica no cache do navegador: a lista de resgates (Supabase, outra origem),
     a pagina e a imagem do cupom e a verificacao. NetworkOnly vem antes das regras padrao. */
  extendDefaultRuntimeCaching: true,
  workboxOptions: {
    runtimeCaching: [
      { urlPattern: /\/rest\/v1\/gostoso_club_vouchers/, handler: 'NetworkOnly' },
      { urlPattern: /\/rest\/v1\/rpc\/gostoso_club_(resgatar|cupom|verificar|marcar_usado)/, handler: 'NetworkOnly' },
      { urlPattern: /\/clube\/(cupom|v|usei)\//, handler: 'NetworkOnly' },
    ],
  },
})(withNextIntl(config))
