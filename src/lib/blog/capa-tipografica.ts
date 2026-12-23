/** Capas tipograficas (sem foto) dos posts de dezembro de 2026, rota /api/og/blog-<chave>.
 *  Pedido do Balaio Blog, brief do Balaio Design de 22/12/2026. So texto da marca: o titulo do post,
 *  o logo oficial e um selo. Nenhuma pessoa, crianca, praia ou promessa de seguranca desenhada. */

export type ChaveCapaTipografica = 'blog-com-criancas' | 'blog-bate-volta'

export interface CapaTipografica {
  /** Titulo que aparece na capa. */
  titulo: string
  /** Quebra de linha desenhada para a capa, so entre palavras; juntas, as linhas refazem o titulo. */
  linhas: string[]
  /** Corpo do titulo em px (64 por padrao). Titulo curto de uma linha usa menos para caber entre as margens. */
  tamanho?: number
  /** Palavra do titulo pintada em ocre (uma so). */
  destaque: string
  /** Alt sugerido para a capa, uma linha, sem dado que nao esteja no texto do post. */
  alt: string
}

const TITULO_COM_CRIANCAS = 'São Miguel do Gostoso com crianças: praias, clima e acesso'
const TITULO_BATE_VOLTA = 'Bate-volta de São Miguel do Gostoso: Galinhos, Tourinhos e Touros'
/** Titulo curto de capa que o Balaio Blog registrou em 22/12/2026 (titulo_curto_capa no .json do post). */
const TITULO_BATE_VOLTA_CURTO = 'Bate-volta de São Miguel do Gostoso'

export const CAPAS: Record<ChaveCapaTipografica, { padrao: CapaTipografica; completa?: CapaTipografica }> = {
  'blog-com-criancas': {
    padrao: {
      titulo: TITULO_COM_CRIANCAS,
      linhas: ['São Miguel do Gostoso com', 'crianças: praias, clima e acesso'],
      destaque: 'crianças',
      alt: `Capa do post com o título "${TITULO_COM_CRIANCAS}" em letras claras sobre fundo verde-azulado, com o logo do Vive Gostoso.`,
    },
  },
  'blog-bate-volta': {
    padrao: {
      titulo: TITULO_BATE_VOLTA_CURTO,
      linhas: [TITULO_BATE_VOLTA_CURTO],
      tamanho: 54,
      destaque: 'Bate-volta',
      alt: `Capa do post com o título "${TITULO_BATE_VOLTA_CURTO}" em letras claras sobre fundo verde-azulado, com o logo do Vive Gostoso.`,
    },
    // Versao de reserva: titulo inteiro do post, em tres linhas. Rota: ?versao=completa
    completa: {
      titulo: TITULO_BATE_VOLTA,
      linhas: ['Bate-volta de São Miguel', 'do Gostoso: Galinhos,', 'Tourinhos e Touros'],
      destaque: 'Bate-volta',
      alt: `Capa do post com o título "${TITULO_BATE_VOLTA}" em letras claras sobre fundo verde-azulado, com o logo do Vive Gostoso.`,
    },
  },
}

export function ehChaveCapaTipografica(rota: string): rota is ChaveCapaTipografica {
  return Object.hasOwn(CAPAS, rota)
}

export function capaTipografica(chave: ChaveCapaTipografica, completa: boolean): CapaTipografica {
  const c = CAPAS[chave]
  return completa && c.completa ? c.completa : c.padrao
}

/** Palavras de cada linha da capa; a palavra que comeca pelo destaque sai em duas partes (destaque + pontuacao colada). */
export function palavrasDaCapa(capa: CapaTipografica): Array<Array<{ texto: string; destaque: boolean }[]>> {
  return capa.linhas.map((linha) =>
    linha.split(' ').map((p) =>
      p.startsWith(capa.destaque)
        ? [
            { texto: capa.destaque, destaque: true },
            ...(p.length > capa.destaque.length ? [{ texto: p.slice(capa.destaque.length), destaque: false }] : []),
          ]
        : [{ texto: p, destaque: false }],
    ),
  )
}
