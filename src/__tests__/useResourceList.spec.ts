import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'

import { useResourceList } from '../composables/useResourceList'

const fetch = vi.fn(async () => [{ id: 1 }])

const TestComponent = defineComponent({
  setup() {
    const list = useResourceList<{ id: number }, { name?: string; types?: string[] }>({
      fetch,
      buildParams: ({ name, selection }) => ({
        name: name.trim() || undefined,
        types: selection.types?.length ? selection.types : undefined,
      }),
      initialSelection: { types: [] },
      errorMessage: '加载失败',
    })

    return { list }
  },
  template: '<div />',
})

describe('useResourceList reset', () => {
  it('clears search, filters and data, then loads once more', async () => {
    fetch.mockClear()

    const wrapper = mount(TestComponent)
    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(1)

    const list = (wrapper.vm as unknown as { list: ReturnType<typeof useResourceList> }).list

    list.searchText.value = 'abc'
    list.selection.types = ['a']
    await flushPromises()

    const callsBeforeReset = fetch.mock.calls.length

    list.reset()

    expect(list.searchText.value).toBe('')
    expect(list.selection.types).toEqual([])
    expect(list.items.value).toEqual([])

    await flushPromises()

    expect(fetch).toHaveBeenCalledTimes(callsBeforeReset + 1)
    expect(list.items.value).toEqual([{ id: 1 }])

    wrapper.unmount()
  })
})
