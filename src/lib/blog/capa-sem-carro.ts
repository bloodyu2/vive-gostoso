import type { IdiomaBlog } from './traducoes'

/** Textos da capa do post "Sao Miguel do Gostoso sem carro" (rota /api/og/blog-sem-carro). */
const TEXTOS: Record<IdiomaBlog, { titulo: string; subtitulo: string }> = {
  pt: {
    titulo: 'São Miguel do Gostoso sem carro: como se locomover',
    subtitulo: 'O que dá para fazer a pé e quando vale buggy ou carro',
  },
  es: {
    titulo: 'São Miguel do Gostoso sin coche: cómo moverse',
    subtitulo: 'Qué se puede hacer a pie y cuándo conviene buggy o coche',
  },
  en: {
    titulo: 'São Miguel do Gostoso without a car: how to get around',
    subtitulo: 'What you can do on foot, and when a buggy or car is worth it',
  },
}

export function textosCapaSemCarro(lang: IdiomaBlog): { titulo: string; subtitulo: string } {
  return TEXTOS[lang]
}
