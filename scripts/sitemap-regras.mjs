/**
 * Regras do sitemap em funcoes puras, para o teste importar sem gerar nada.
 */
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const APOSENTADOS = new Set(
  JSON.parse(readFileSync(resolve(RAIZ, 'src/data/enderecos-aposentados.json'), 'utf-8')).map(e => e.de)
)

/** Endereco que sai com 301 nao entra no sitemap. `secao`: 'blog' ou 'negocio'. */
export function enderecoNoSitemap(secao, slug) {
  return !['', '/en', '/es'].some(prefixo => APOSENTADOS.has(`${prefixo}/${secao}/${slug}`))
}

/** lastmod a partir da data de atualizacao do registro. Sem data conhecida, ou
 *  com data depois do dia da geracao, devolve '' (a URL sai sem lastmod). */
export function dataDeAtualizacao(iso, hoje) {
  const dia = typeof iso === 'string' ? iso.slice(0, 10) : ''
  return dia && dia <= hoje ? dia : ''
}
