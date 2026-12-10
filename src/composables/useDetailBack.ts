import { useRouter } from 'vue-router'

/** 返回上一页；没有上一页时跳转到兜底路径。 */
export function useDetailBack(fallbackPath: string) {
  const router = useRouter()

  function goBack() {
    const back = router.options.history.state.back

    if (typeof back === 'string' && back.length > 0) {
      router.back()
      return
    }

    void router.push(fallbackPath)
  }

  return { goBack }
}
