// KAN-1149: /en/evento/null chegava ao banco e virava "invalid input syntax for type uuid" no log.
import { beforeEach, describe, expect, it, vi } from 'vitest'

const criar = vi.fn()
vi.mock('@supabase/supabase-js', () => ({ createClient: (...a: unknown[]) => criar(...a) }))

import { getEventForPage } from './build-queries'

const ID = 'cc9d6b2b-3057-4b8d-ba07-e86ac83a8cad'

describe('getEventForPage', () => {
  beforeEach(() => {
    criar.mockReset()
    criar.mockReturnValue({
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: ID }, error: null }) }) }) }),
    })
  })

  it('id que nao e UUID nem abre o banco', async () => {
    for (const id of ['null', 'undefined', '', 'abc', `${ID}x`]) expect(await getEventForPage(id)).toBeNull()
    expect(criar).not.toHaveBeenCalled()
  })

  it('UUID segue para o banco', async () => {
    expect(await getEventForPage(ID)).toEqual({ id: ID })
    expect(criar).toHaveBeenCalledTimes(1)
  })
})
