import { usePathname } from 'next/navigation'

type Locale = 'pt' | 'en' | 'es'
const LOCALES: Locale[] = ['en', 'es']

/** Caminho no idioma pedido. A area de cadastro (/cadastre) nao tem rota com
 *  prefixo: /en/cadastre dava 404, entao ela sai sempre sem prefixo. */
export function caminhoNoIdioma(path: string, idioma: Locale): string {
  if (idioma === 'pt' || /^\/cadastre(?=$|[/?#])/.test(path)) return path
  // Normalise: strip any leading locale prefix the path already has
  const cleaned = path.startsWith(`/${idioma}`)
    ? path.slice(`/${idioma}`.length) || '/'
    : path
  return `/${idioma}${cleaned === '/' ? '' : cleaned}`
}

/**
 * Returns a function that converts any absolute path to a locale-prefixed path.
 * PT (default) has no prefix: `/come`
 * EN:  `/en/come`
 * ES:  `/es/come`
 */
export function useLocalePath() {
  const pathname = usePathname() ?? '/'
  const currentLocale = localeFromPath(pathname)

  return function localePath(path: string): string {
    return caminhoNoIdioma(path, currentLocale)
  }
}

/** Strip the locale prefix from a URL pathname */
export function stripLocale(pathname: string): string {
  const segments = pathname.split('/')
  const firstSeg = segments[1] as Locale
  if (LOCALES.includes(firstSeg)) {
    const rest = segments.slice(2).join('/')
    return '/' + rest  // may be '/'
  }
  return pathname
}

/** Return the locale embedded in a URL pathname (default 'pt') */
export function localeFromPath(pathname: string): Locale {
  const firstSeg = pathname.split('/')[1] as Locale
  return LOCALES.includes(firstSeg) ? firstSeg : 'pt'
}
