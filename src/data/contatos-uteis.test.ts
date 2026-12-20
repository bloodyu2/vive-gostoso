import { describe, expect, it } from 'vitest'
import { DATA_LEITURA, SECOES, numeroDe, telHref, telefonesDaPagina, type Idioma } from './contatos-uteis'

/* A /contatos so pode mostrar o que o relatorio de 09/12/2026 confirmou
   (Balaio-Memoria/relatorios/vive-gostoso-contatos-emergencia-2026-12-10). Esta lista e a
   copia literal dos telefones confirmados nas secoes 1 a 5 do relatorio, menos o servico
   maritimo, que fica de fora. Numero novo so entra aqui depois de entrar no relatorio. */
const CONFIRMADOS = new Set([
  '(84) 3263-4968', // Unidade Mista, CNES 2473666
  '(84) 99706-4975', // Secretaria de Saude
  '(84) 99128-1799', // 12a CIPM Touros
  '(84) 98660-3807', // DEAM Ceara-Mirim
  '(84) 98138-5003', // CBM-RN, Comando Operacional/COBM
  '(84) 98129-3686', // CBM-RN, CGEDC
  '(84) 3263-4181', // Prefeitura
  '(84) 99190-8900', // Ouvidoria
  '(84) 99147-1465', // Chefia de Gabinete
  '(84) 98125-0365', // Turismo
  '(84) 99196-3658', // SEMTHAS
  '(84) 3222-3595', // Alemanha
  '(84) 99637-0034', // Franca
  '(84) 3217-4558', // Franca
  '(84) 3211-6800', // Noruega
  '(84) 3215-0809', // Portugal
])
const CURTOS = new Set(['190', '192', '193', '100', '180'])
/* Numero que saiu da fonte oficial e nao pode voltar: o Comando Geral do CBM-RN deixou de ser
   publicado entre 07/12 e 09/12/2026 (secao 8 do relatorio). */
const RETIRADOS = ['(84) 98138-1646']

const IDIOMAS: Idioma[] = ['pt', 'en', 'es']
const TELEFONE = /\(\d{2}\) \d{4,5}-\d{4}/g

function textosDe(c: (typeof SECOES)[number]['contatos'][number], l: Idioma): string {
  const rotulos = (c.telefones ?? []).map((t) => (typeof t === 'string' ? '' : t.rotulo[l]))
  return [c.nome[l], c.uso?.[l], c.enderecoSaida?.[l], c.telefoneSaida?.[l], ...rotulos].filter(Boolean).join(' | ')
}

describe('/contatos: so o confirmado', () => {
  it('todo telefone mostrado esta na lista confirmada, escrito igual', () => {
    for (const n of telefonesDaPagina()) expect(CONFIRMADOS, n).toContain(n)
  })

  it('telefone citado dentro de texto tambem e confirmado, nas tres linguas', () => {
    for (const s of SECOES) for (const c of s.contatos) for (const l of IDIOMAS) {
      for (const n of textosDe(c, l).match(TELEFONE) ?? []) expect(CONFIRMADOS, `${c.id}/${l}`).toContain(n)
    }
  })

  it('as tres linguas citam exatamente os mesmos numeros em cada linha', () => {
    for (const s of SECOES) for (const c of s.contatos) {
      // O nome fica de fora: em en e es ele carrega o nome oficial do servico (Disque 100, Ligue 180).
      const corpo = (l: Idioma) => [c.uso?.[l], c.enderecoSaida?.[l], c.telefoneSaida?.[l]].filter(Boolean).join(' | ')
      const porLingua = IDIOMAS.map((l) => (corpo(l).match(/\(\d{2}\) \d{4,5}-\d{4}|\b\d{3}\b/g) ?? []).join(','))
      expect(porLingua[1], `${c.id} en`).toBe(porLingua[0])
      expect(porLingua[2], `${c.id} es`).toBe(porLingua[0])
    }
  })

  it('numero curto so os cinco nacionais', () => {
    for (const s of SECOES) for (const c of s.contatos) if (c.curto) expect(CURTOS).toContain(c.curto)
  })

  it('numero retirado da fonte nao aparece', () => {
    const tudo = JSON.stringify(SECOES)
    for (const n of RETIRADOS) expect(tudo).not.toContain(n)
  })

  it('cada linha tem fonte oficial https e todas foram lidas na mesma data', () => {
    expect(DATA_LEITURA).toBe('2026-12-09')
    for (const s of SECOES) for (const c of s.contatos) {
      expect(c.fontes.length, c.id).toBeGreaterThan(0)
      for (const f of c.fontes) expect(f.url, c.id).toMatch(/^https:\/\/(www\.|site\.|apidadosabertos\.)?(gov\.br|cbm\.rn\.gov\.br|pm\.rn\.gov\.br|policiacivil\.rn\.gov\.br|saomigueldogostoso\.rn\.gov\.br|saude\.gov\.br)\//)
    }
  })

  it('servico maritimo fica de fora', () => {
    const tudo = JSON.stringify(SECOES).toLowerCase()
    for (const termo of ['marinha', 'capitania', 'maritim', 'navy', 'armada']) expect(tudo).not.toContain(termo)
  })

  it('nao promete atendimento em ingles ou espanhol', () => {
    const tudo = JSON.stringify(SECOES).toLowerCase()
    for (const termo of ['english-speaking', 'speaks english', 'habla español', 'habla espanol', 'atendimento em inglês', 'atendimento em espanhol']) {
      expect(tudo).not.toContain(termo)
    }
  })

  it('farmacia e caixa eletronico levam so o telefone da prefeitura, nunca numero proprio', () => {
    for (const id of ['farmacia-plantao', 'caixa-eletronico']) {
      const c = SECOES.flatMap((s) => s.contatos).find((x) => x.id === id)!
      expect((c.telefones ?? []).map(numeroDe)).toEqual(['(84) 3263-4181'])
    }
  })

  it('consulados: os quatro honorarios de Natal e so o link do PDF para Recife', () => {
    const consulados = SECOES.find((s) => s.id === 'consulados')!.contatos
    expect(consulados.filter((c) => c.id.startsWith('consulado-')).map((c) => c.id).sort())
      .toEqual(['consulado-alemanha', 'consulado-franca', 'consulado-noruega', 'consulado-portugal'])
    const recife = consulados.find((c) => c.id === 'consulados-recife')!
    expect(recife.telefones).toBeUndefined()
    expect(recife.endereco).toBeUndefined()
    expect(recife.fontes.map((f) => f.url)).toEqual([
      'https://www.gov.br/mre/pt-br/assuntos/cerimonial/privilegios-e-imunidades/servicos/embaixadas-e-consulados-de-carreira-nov-2026.pdf',
    ])
  })
})

describe('telHref', () => {
  it('monta o link sem mudar os digitos', () => {
    expect(telHref('190')).toBe('tel:190')
    expect(telHref('(84) 3263-4181')).toBe('tel:+558432634181')
    expect(telHref('(84) 99190-8900')).toBe('tel:+5584991908900')
  })
})
