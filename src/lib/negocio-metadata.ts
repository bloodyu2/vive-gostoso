// Titulo e descricao da ficha do negocio por idioma. O banco so guarda o texto
// em portugues: em /en e /es a descricao vira uma frase fixa com nome e
// categoria, sem inventar nada sobre o lugar.

type Idioma = 'pt' | 'en' | 'es'

type NegocioDaFicha = {
  name: string
  description?: string | null
  category?: { slug: string; name: string } | null
}

/** Categoria no singular, pelo slug de gostoso_categories. */
const CATEGORIAS: Record<string, Record<Idioma, string>> = {
  'bar-balada': { pt: 'Bar e balada', en: 'Bar and nightclub', es: 'Bar y discoteca' },
  bares: { pt: 'Bar', en: 'Bar', es: 'Bar' },
  restaurantes: { pt: 'Restaurante', en: 'Restaurant', es: 'Restaurante' },
  'barbearia-salao': { pt: 'Barbearia e salão', en: 'Barber shop and salon', es: 'Barbería y salón' },
  farmacia: { pt: 'Farmácia', en: 'Pharmacy', es: 'Farmacia' },
  lavanderia: { pt: 'Lavanderia', en: 'Laundry', es: 'Lavandería' },
  mercado: { pt: 'Mercado', en: 'Grocery store', es: 'Mercado' },
  saude: { pt: 'Saúde e bem-estar', en: 'Health and wellness', es: 'Salud y bienestar' },
  'servicos-locais': { pt: 'Serviços locais', en: 'Local services', es: 'Servicios locales' },
  pousadas: { pt: 'Pousada', en: 'Guesthouse', es: 'Posada' },
  'aluguel-bicicletas': { pt: 'Aluguel de bicicletas', en: 'Bike rental', es: 'Alquiler de bicicletas' },
  artesanato: { pt: 'Artesanato', en: 'Handicrafts', es: 'Artesanía' },
  buggy: { pt: 'Buggy e quadriciclo', en: 'Buggy and quad tours', es: 'Buggy y cuatriciclo' },
  'escola-kite-wind': { pt: 'Escola de kite e windsurf', en: 'Kite and windsurf school', es: 'Escuela de kite y windsurf' },
  'kite-windsurf': { pt: 'Kite e windsurf', en: 'Kite and windsurf', es: 'Kite y windsurf' },
  passeios: { pt: 'Passeios', en: 'Tours', es: 'Paseos' },
}

const PREPOSICAO: Record<Idioma, string> = { pt: 'em', en: 'in', es: 'en' }
const LUGAR: Record<Idioma, string> = {
  pt: 'São Miguel do Gostoso, Rio Grande do Norte',
  en: 'São Miguel do Gostoso, Rio Grande do Norte, Brazil',
  es: 'São Miguel do Gostoso, Rio Grande do Norte, Brasil',
}

function idiomaDe(lang: string): Idioma {
  return lang === 'en' || lang === 'es' ? lang : 'pt'
}

/** "{nome}: {categoria}", ou so o nome quando o registro nao tem categoria. */
function nomeComCategoria(b: NegocioDaFicha, lang: Idioma): string {
  if (!b.category) return b.name
  return `${b.name}: ${CATEGORIAS[b.category.slug]?.[lang] ?? b.category.name}`
}

export function tituloDoNegocio(b: NegocioDaFicha, lang: string): string {
  const idioma = idiomaDe(lang)
  return `${nomeComCategoria(b, idioma)} ${PREPOSICAO[idioma]} São Miguel do Gostoso`
}

export function descricaoDoNegocio(b: NegocioDaFicha, lang: string): string {
  const idioma = idiomaDe(lang)
  if (idioma === 'pt' && b.description) return b.description
  return `${nomeComCategoria(b, idioma)} ${PREPOSICAO[idioma]} ${LUGAR[idioma]}.`
}
