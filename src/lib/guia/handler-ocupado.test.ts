// KAN-1149: o provedor de IA devolve 429 (limite de uso). O guia tenta uma vez mais quando vale a pena,
// e responde com uma mensagem que o visitante entende, com o aviso de quando tentar de novo.
import { describe, expect, it, vi } from 'vitest'
import { configDoAmbiente } from './config'
import { criarGuarda } from './guarda'
import { criarHandler, type EventoDeLog } from './handler'
import { MENSAGEM_INDISPONIVEL, MENSAGEM_OCUPADO } from './prompt'

const ENV = { GUIA_ATIVO: '1', CMD_API_KEY: 'chave-de-teste-123456' }
const OK = () => new Response(JSON.stringify({ choices: [{ message: { content: 'Resposta do guia.' } }] }), { status: 200 })
const erro = (status: number, cab: Record<string, string> = {}) => () => new Response('limite', { status, headers: cab })

function montar(fila: (() => Response)[]) {
  const config = configDoAmbiente(ENV)
  const logs: EventoDeLog[] = []
  const esperas: number[] = []
  const chamar = vi.fn(async () => (fila.length > 1 ? fila.shift()! : fila[0])()) as unknown as typeof fetch
  const h = criarHandler({
    config,
    guarda: criarGuarda(Date.now, config.tetoDiario),
    executor: async () => ({ json: '{}', slugs: [] }),
    chamar,
    esperar: async (ms) => { esperas.push(ms) },
    log: (e) => logs.push(e),
  })
  const post = () =>
    h.post(new Request('https://www.vivegostoso.com.br/api/guia', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.9', 'user-agent': 'teste' },
      body: JSON.stringify({ mensagens: [{ role: 'user', content: 'Onde comer peixe?' }] }),
    }))
  return { post, chamar, logs, esperas }
}

describe('provedor de IA no limite (429)', () => {
  it('429 passageiro: espera um pouco, tenta de novo e responde', async () => {
    const { post, chamar, esperas, logs } = montar([erro(429), OK])
    const r = await post()
    expect(r.status).toBe(200)
    expect((await r.json()).texto).toBe('Resposta do guia.')
    expect(chamar).toHaveBeenCalledTimes(2)
    expect(esperas).toEqual([1500])
    expect(logs).toEqual([])
  })

  it('429 que insiste: 503 "ocupado", mensagem amigavel, retry-after e registro', async () => {
    const { post, chamar, logs } = montar([erro(429)])
    const r = await post()
    expect(r.status).toBe(503)
    expect(r.headers.get('retry-after')).toBe('60')
    expect(await r.json()).toEqual({ erro: 'ocupado', mensagem: MENSAGEM_OCUPADO })
    expect(chamar).toHaveBeenCalledTimes(2)
    expect(logs).toMatchObject([{ evento: 'guia_falha', motivo: 'http_429' }])
  })

  it('retry-after curto e respeitado; longo (cota da semana) nao gasta a segunda tentativa', async () => {
    const curto = montar([erro(429, { 'retry-after': '2' }), OK])
    expect((await curto.post()).status).toBe(200)
    expect(curto.esperas).toEqual([2000])

    const longo = montar([erro(429, { 'retry-after': '158400' }), OK])
    const r = await longo.post()
    expect(r.status).toBe(503)
    expect(longo.chamar).toHaveBeenCalledTimes(1)
    expect(longo.esperas).toEqual([])
    expect(r.headers.get('retry-after')).toBe('158400')
  })

  it('outro erro do provedor continua como indisponivel, sem segunda tentativa', async () => {
    const { post, chamar } = montar([erro(500), OK])
    const r = await post()
    expect(r.status).toBe(503)
    expect(await r.json()).toEqual({ erro: 'indisponivel', mensagem: MENSAGEM_INDISPONIVEL })
    expect(chamar).toHaveBeenCalledTimes(1)
  })
})
