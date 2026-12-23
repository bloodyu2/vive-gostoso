import { describe, expect, it } from 'vitest'
import { generateMetadata } from '../../app/[lang]/privacidade/page'

const meta = (lang: string) => generateMetadata({ params: Promise.resolve({ lang }) })

describe('titulo e descricao de /privacidade', () => {
  it('saem no idioma da pagina, com acento', async () => {
    expect(await meta('pt')).toMatchObject({ title: 'Política de Privacidade', description: 'Como tratamos seus dados no Vive Gostoso.' })
    expect(await meta('en')).toMatchObject({ title: 'Privacy Policy', description: 'How we handle your data on Vive Gostoso.' })
    expect(await meta('es')).toMatchObject({ title: 'Política de Privacidad', description: 'Cómo tratamos tus datos en Vive Gostoso.' })
  })
})
