// Plaquinhas dos estabelecimentos de Sao Miguel do Gostoso.
// O QR impresso aponta sempre para vivegostoso.com.br/p/<codigo> (codigo de 2 digitos,
// 01 a 12) e este arquivo decide de qual negocio e cada um. Assim a plaquinha se
// imprime uma vez e o negocio se define depois: basta preencher a linha do codigo.
//
// A pagina /p/<codigo> mostra o lugar, leva para a avaliacao do Google e para o
// Instagram dele, mostra a vantagem do Passaporte Gostoso (com o resgate do cupom) e
// aponta o resto do guia. Codigo reservado abre uma pagina do proprio Vive Gostoso;
// codigo sem nada cai na home, nunca em 404 (a plaquinha ja esta no balcao).

export const DESTINO_PADRAO = 'https://www.vivegostoso.com.br/'

/** Outro negocio no mesmo lugar da plaquinha (o dono tem duas coisas, a pousada oferece kite...).
 *  Aparece na pagina depois do principal, com a sua propria foto, avaliacao do Google, Instagram e,
 *  so se tiver vantagem no ar, o cupom. Se o slug nao existir (ou nao estiver publicado), some sem erro. */
export interface PlaquinhaExtra {
  /** slug do negocio em gostoso_businesses */
  slug: string
  /** nome a mostrar quando o do banco nao e o certo */
  nome?: string
  avaliar?: string
  placeId?: string
  instagram?: string
}

export interface Plaquinha {
  /** slug do negocio em gostoso_businesses */
  slug: string
  /** negocios a mais no mesmo lugar, em ordem: o principal (acima) vem sempre primeiro */
  extras?: PlaquinhaExtra[]
  /** link de avaliacao do Google ja pronto (https, dominio do Google) */
  avaliar?: string
  /** place_id do Google; com ele o link de avaliacao e montado aqui */
  placeId?: string
  /** @ do Instagram do negocio quando o banco nao tem (o do banco vale primeiro) */
  instagram?: string
  /** nome a mostrar na pagina quando o do banco nao e o nome certo do negocio */
  nome?: string
  /** altura do foco da foto no topo da pagina, de 0 (topo da foto) a 100 (base); padrao 62 */
  foco?: number
  /** true: nao usa a capa do banco na pagina (ela nao e foto real do lugar) */
  fotoGenerica?: boolean
}

/** codigo -> negocio onde a plaquinha esta. Uma linha por codigo:
 *  '01': { slug: 'nome-do-negocio', placeId: 'ChIJ...' }
 *  Sem placeId nem avaliar, a pagina nao mostra o botao do Google.
 *
 *  Mapa de 04/11/2026 (Victor). Cada codigo vale para DUAS plaquinhas, uma horizontal e
 *  uma vertical, que vao para o mesmo lugar. Os place_id foram montados a partir do id da
 *  ficha de cada lugar no Google Maps e conferidos abrindo o link de avaliacao: o Google
 *  abre a avaliacao do lugar certo em todos. */
export const PLAQUINHAS: Record<string, Plaquinha> = {
  // 01, 03 e 10 realocados em 19/12/2026 (Victor): as tres plaquinhas fisicas (QR /p/01, /p/03 e /p/10) nunca
  // foram entregues a Gostoso Expedicoes, Casa Gostoso Mar e Gostoso Buggy e estao com o Victor; as plaquinhas sao
  // emprestadas, entao os codigos foram dados a outros lugares, como no 04 e no 09. Os tres antigos seguem no
  // Passaporte e em /negocio/<slug>; so perderam o codigo.
  // 01: Gostoso Beer Taphouse, que aceitou o Passaporte com 10% (KAN-1053): a pagina mostra o convite ate a vantagem
  // entrar em gostoso_club_partners e passa a mostrar o cupom sozinha. place_id conferido abrindo a ficha no Maps.
  '01': { slug: 'gostoso-beer-taphouse', placeId: 'ChIJSbrYv7gNtAcRILZTaeaY5So', instagram: 'gostosobeer.taphouse' },
  '02': { slug: 'pousada-parcel-do-gostoso', placeId: 'ChIJuaTOKpUNtAcRa1AsybalEM0' },
  // 03 e 05 foram INVERTIDOS em 09/11/2026 (Victor): a plaquinha fisica da Casa Reduto e a 05. Nao reimprimir.
  // O 03 passou da Casa Gostoso Mar para o Espetinho do Galego em 19/12/2026. Fora do clube: a pagina mostra o
  // convite discreto ao Passaporte, como no Hibyscus. Sem Instagram (o negocio nao tem perfil cadastrado).
  '03': { slug: 'espetinho-do-galego', placeId: 'ChIJfbbAWAANtAcR_r_1SGfzjtY' },
  // 04 passou do Jardim do Seridó para o Hibyscus em 28/11/2026 (Victor): a plaquinha do Seridó nunca foi
  // entregue (so 05 a 09 estao em campo) e as plaquinhas sao emprestadas, entao o codigo foi realocado,
  // como foi feito com a Flor de Caju no 09. O Hibyscus recusou o Passaporte por ora (26/10): a pagina
  // mostra so o convite discreto; se ele entrar (linha em gostoso_club_partners), mostra a vantagem sozinha.
  // O Seridó continua no clube e em /negocio/serido-praia; so perdeu o codigo.
  '04': { slug: 'hibyscus-restaurante', placeId: 'ChIJxxu7IIUNtAcR0ewzZoKLZ44', instagram: 'hibyscusrestaurante_' },
  '05': { slug: 'casa-reduto-artesanato', placeId: 'ChIJ_cvxpfEPtAcRUb4jnsKYVsM' },
  '06': { slug: 'cafe-com-biscoitos-damy', placeId: 'ChIJMwadNvVztAcRtw5vrUFQSCA' },
  '07': {
    slug: 'pousada-oasis-dos-ventos',
    placeId: 'ChIJPXYOaA8NtAcRYaUEuanrZEQ',
    // Aulas de kitesurf na propria pousada, do marido da dona (Victor, 05/11/2026). Sem Google: a
    // ficha da Lokos por Kite nao existe no Maps (nao achei), entao o botao some. Sem vantagem.
    extras: [{ slug: 'lokos-por-kite', nome: 'Lokos por Kite', instagram: 'lokosporkite' }],
  },
  '08': { slug: 'o-pico-surf-skate-shop', placeId: 'ChIJNX4GT5ENtAcRRdiaaTZ4u64', foco: 5 },
  // Plaquinhas dadas de presente a Flor de Caju (Victor, 04/11/2026). Ela ainda nao e parceira do
  // clube: a pagina mostra o convite. Quando ela entrar (linha em gostoso_club_partners), a pagina
  // passa a mostrar a vantagem e o selo sozinha, sem mudar nada aqui.
  '09': { slug: 'flor-de-caju', placeId: 'ChIJm8qC1zQNtAcRjMEUYljgzUw', instagram: 'flordecajucafe' },
  // O 10 era do Gostoso Buggy (ultimo parceiro da abertura, 05/11/2026) e passou para a Gela Gostoso, loja de conveniencia na
  // Av. dos Arrecifes, 1929 (19/12/2026, Victor). O Buggy segue no clube (perfil `gostosobuggyturismo`). Fora do clube, mesmo padrao do 03 e do 04.
  '10': { slug: 'gela-gostoso', placeId: 'ChIJI2bQgZwNtAcRLet06IQ_bg8' },
  // Estudio de yoga Casa Surya, 11o parceiro (Victor, 07/11/2026). A ficha do Google e a da pousada do
  // mesmo endereco (Rua Ubaia Doce, 04), "Casa Surya hospedagem e autocuidado": o estudio nao tem ficha propria.
  // O place_id foi montado a partir do id da ficha e conferido: o link de avaliacao abre essa ficha.
  '11': { slug: 'casa-surya', placeId: 'ChIJD9mlCyINtAcR7hX6COzVKHw', instagram: 'casasurya.smg' },
  // Lokos por Kite, plaquinha 12 (Encarregado Vive Gostoso, 08/12/2026). Sem place_id: a ficha dela nao existe no Maps, entao o botao do Google some. O Instagram vem do banco.
  '12': { slug: 'lokos-por-kite' },
}

/** Codigos impressos que ainda nao tem negocio: abrem uma pagina do proprio Vive Gostoso
 *  (nunca a home crua, nunca 404). Ao dar um negocio a um deles, mover para PLAQUINHAS. */
export const RESERVADAS: readonly string[] = []

const CODIGO = /^\d{2}$/
const PLACE_ID = /^[A-Za-z0-9_-]{10,}$/
const DOMINIOS_GOOGLE = new Set(['g.page', 'search.google.com', 'www.google.com', 'maps.app.goo.gl', 'g.co'])

export function codigoValido(codigo: string): boolean {
  return CODIGO.test(codigo)
}

export function plaquinhaDoCodigo(codigo: string): Plaquinha | null {
  if (!codigoValido(codigo)) return null
  return PLAQUINHAS[codigo] ?? null
}

/** O link de avaliacao do Google, ou null (e o botao some). Link pronto so vale em
 *  https e em dominio do Google; place_id so com caracteres de place_id. */
export function linkDeAvaliacao(p: Plaquinha): string | null {
  if (p.avaliar) {
    try {
      const u = new URL(p.avaliar)
      if (u.protocol === 'https:' && DOMINIOS_GOOGLE.has(u.hostname)) return u.toString()
    } catch {
      /* link invalido: tenta o place_id */
    }
  }
  if (p.placeId && PLACE_ID.test(p.placeId)) {
    return `https://search.google.com/local/writereview?placeid=${p.placeId}`
  }
  return null
}

export function plaquinhaReservada(codigo: string): boolean {
  return codigoValido(codigo) && RESERVADAS.includes(codigo)
}

const HANDLE_INSTAGRAM = /^[A-Za-z0-9._]{1,30}$/

/** O link do perfil de Instagram a partir do @ (com ou sem arroba), ou null. So monta o
 *  link com caracteres que um @ do Instagram pode ter; o resto some o botao. */
export function linkDoInstagram(handle: string | null | undefined): string | null {
  const h = (handle ?? '').trim().replace(/^@/, '')
  return HANDLE_INSTAGRAM.test(h) ? `https://www.instagram.com/${h}/` : null
}

/** O link de avaliacao e o Instagram de um negocio extra, no mesmo padrao do principal. */
export function linkDeAvaliacaoExtra(e: PlaquinhaExtra): string | null {
  return linkDeAvaliacao({ slug: e.slug, avaliar: e.avaliar, placeId: e.placeId })
}
