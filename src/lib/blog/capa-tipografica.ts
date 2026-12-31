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

export type IdiomaCapa = 'pt' | 'en' | 'es'

function capaTraduzida(titulo: string, linhas: string[], destaque: string, lang: 'en' | 'es', tamanho?: number): CapaTipografica {
  const alt =
    lang === 'en'
      ? `Post cover with the title "${titulo}" in light letters on a teal background, with the Vive Gostoso logo.`
      : `Portada del artículo con el título "${titulo}" en letras claras sobre fondo verde azulado, con el logo de Vive Gostoso.`
  return { titulo, linhas, destaque, alt, ...(tamanho ? { tamanho } : {}) }
}

/** Capas em en e es (24/12/2026): mesmo desenho, com o titulo do post traduzido. */
export const CAPAS_TRADUZIDAS: Record<'en' | 'es', typeof CAPAS> = {
  en: {
    'blog-com-criancas': {
      padrao: capaTraduzida(
        'São Miguel do Gostoso with kids: beaches, weather and getting there',
        ['São Miguel do Gostoso', 'with kids: beaches,', 'weather and getting there'],
        'kids',
        'en',
      ),
    },
    'blog-bate-volta': {
      padrao: capaTraduzida('Day trips from São Miguel do Gostoso', ['Day trips from São Miguel do Gostoso'], 'trips', 'en', 50),
      completa: capaTraduzida(
        'Day trips from São Miguel do Gostoso: Galinhos, Tourinhos and Touros',
        ['Day trips from São Miguel', 'do Gostoso: Galinhos,', 'Tourinhos and Touros'],
        'trips',
        'en',
      ),
    },
  },
  es: {
    'blog-com-criancas': {
      padrao: capaTraduzida(
        'São Miguel do Gostoso con niños: playas, clima y acceso',
        ['São Miguel do Gostoso con', 'niños: playas, clima y acceso'],
        'niños',
        'es',
      ),
    },
    'blog-bate-volta': {
      padrao: capaTraduzida('Excursiones desde São Miguel do Gostoso', ['Excursiones desde São Miguel do Gostoso'], 'Excursiones', 'es', 46),
      completa: capaTraduzida(
        'Excursiones de un día desde São Miguel do Gostoso: Galinhos, Tourinhos y Touros',
        ['Excursiones de un día desde', 'São Miguel do Gostoso: Galinhos,', 'Tourinhos y Touros'],
        'Excursiones',
        'es',
        58,
      ),
    },
  },
}

export function ehChaveCapaTipografica(rota: string): rota is ChaveCapaTipografica {
  return Object.hasOwn(CAPAS, rota)
}

export function capaTipografica(chave: ChaveCapaTipografica, completa: boolean, lang: IdiomaCapa = 'pt'): CapaTipografica {
  const c = (lang === 'pt' ? CAPAS : CAPAS_TRADUZIDAS[lang])[chave]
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
