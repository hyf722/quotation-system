import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

export function useElementWidth() {
  const elRef = ref<any>(null)
  const width = ref(0)

  let resizeObserver: ResizeObserver | null = null

  onMounted(async () => {
    await nextTick()

    // ✅ 兼容 Antd 组件 / 原生元素
    const el =
      elRef.value instanceof HTMLElement
        ? elRef.value
        : elRef.value?.$el

    if (!(el instanceof HTMLElement)) return

    width.value = el.clientWidth

    resizeObserver = new ResizeObserver(entries => {
      const entry = entries[0]
      if (entry) {
        width.value = entry.contentRect.width -10
      }
    })

    resizeObserver.observe(el)
  })

  onBeforeUnmount(() => {
    resizeObserver?.disconnect()
  })

  return {
    elRef,
    width,
  }
}
