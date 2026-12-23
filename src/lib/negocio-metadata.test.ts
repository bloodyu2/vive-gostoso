import { describe, expect, it } from 'vitest'
import { descricaoDoNegocio, tituloDoNegocio } from './negocio-metadata'

const POUSADA = { name: 'Casa Azul', description: 'Pousada perto da praia.', category: { slug: 'pousadas', name: 'Pousadas' } }

describe('titulo da ficha do negocio', () => {
  it('leva nome, categoria no singular e cidade, nos tres idiomas', () => {
    expect(tituloDoNegocio(POUSADA, 'pt')).toBe('Casa Azul: Pousada em São Miguel do Gostoso')
    expect(tituloDoNegocio(POUSADA, 'en')).toBe('Casa Azul: Guesthouse in São Miguel do Gostoso')
    expect(tituloDoNegocio(POUSADA, 'es')).toBe('Casa Azul: Posada en São Miguel do Gostoso')
  })

  it('categoria sem traducao cadastrada usa o nome do banco', () => {
    const b = { name: 'X', category: { slug: 'nova', name: 'Categoria Nova' } }
    expect(tituloDoNegocio(b, 'en')).toBe('X: Categoria Nova in São Miguel do Gostoso')
  })

  it('sem categoria nao sobra dois pontos', () => {
    expect(tituloDoNegocio({ name: 'X' }, 'pt')).toBe('X em São Miguel do Gostoso')
  })
})

describe('descricao da ficha do negocio', () => {
  it('em portugues usa o texto cadastrado', () => {
    expect(descricaoDoNegocio(POUSADA, 'pt')).toBe('Pousada perto da praia.')
  })

  it('em ingles e espanhol nao repete o texto em portugues', () => {
    expect(descricaoDoNegocio(POUSADA, 'en')).toBe('Casa Azul: Guesthouse in São Miguel do Gostoso, Rio Grande do Norte, Brazil.')
    expect(descricaoDoNegocio(POUSADA, 'es')).toBe('Casa Azul: Posada en São Miguel do Gostoso, Rio Grande do Norte, Brasil.')
  })

  it('sem texto cadastrado, o portugues tambem sai com frase fixa acentuada', () => {
    expect(descricaoDoNegocio({ ...POUSADA, description: null }, 'pt')).toBe('Casa Azul: Pousada em São Miguel do Gostoso, Rio Grande do Norte.')
  })
})
