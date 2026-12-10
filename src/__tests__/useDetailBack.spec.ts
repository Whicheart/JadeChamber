import { describe, expect, it, vi } from 'vitest'
import { useRouter } from 'vue-router'

import { useDetailBack } from '../composables/useDetailBack'

vi.mock('vue-router', () => ({ useRouter: vi.fn() }))

const mockedUseRouter = vi.mocked(useRouter)

function createRouterMock(back: string | null) {
  return {
    back: vi.fn(),
    push: vi.fn(),
    options: { history: { state: { back } } },
  }
}

describe('useDetailBack', () => {
  it('returns to the previous page when one exists', () => {
    const router = createRouterMock('/monsters')
    mockedUseRouter.mockReturnValue(router as unknown as ReturnType<typeof useRouter>)

    const { goBack } = useDetailBack('/monsters')
    goBack()

    expect(router.back).toHaveBeenCalledTimes(1)
    expect(router.push).not.toHaveBeenCalled()
  })

  it('falls back to the list path without history', () => {
    const router = createRouterMock(null)
    mockedUseRouter.mockReturnValue(router as unknown as ReturnType<typeof useRouter>)

    const { goBack } = useDetailBack('/monsters')
    goBack()

    expect(router.back).not.toHaveBeenCalled()
    expect(router.push).toHaveBeenCalledWith('/monsters')
  })
})
