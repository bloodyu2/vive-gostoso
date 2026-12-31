/** Tabela do corpo do post mais larga que o celular ficava cortada sem rolar (KAN-1296):
 *  o <table> nao cria rolagem propria e a pagina tem overflow-x hidden. Cada tabela vai
 *  para dentro de uma caixa que rola de lado; tabindex deixa rolar pelo teclado.
 *  Feito na renderizacao, sobre o html ja sanitizado: o conteudo do banco nao muda. */
export function comTabelasRolaveis(html: string): string {
  return html
    .replace(/<table(?=[\s>])/g, '<div class="tabela-rolavel" tabindex="0"><table')
    .replace(/<\/table>/g, '</table></div>')
}
