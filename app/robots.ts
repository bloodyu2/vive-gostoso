import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        // /api/og sao as capas de compartilhamento: o Google precisa busca-las. Por ser
        // a regra mais longa, vence o Disallow de /api/ so para elas.
        allow: ['/', '/api/og'],
        // /cadastre/** e area logada, nao conteudo publico: todas as rotas
        // sob /cadastre/admin/** (profissionais, businesses, claims, reviews,
        // ...) exigem sessao + requireAdmin e redirecionam quem nao e admin.
        // Por isso ficam fora do sitemap e sem tag de analytics de propósito --
        // medir navegacao de painel interno so sujaria os dados do GA4.
        disallow: ['/cadastre/', '/api/'],
      },
    ],
    sitemap: 'https://www.vivegostoso.com.br/sitemap.xml',
  }
}
