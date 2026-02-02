/*
 * @Description: 实时获取浏览器窗口（页面）宽度
 * @FilePath: \quotation-system\src\hooks\usePageWidth.ts
 */
import { ref, onMounted, onUnmounted } from 'vue';

export function usePageWidth() {
  const width = ref(window.innerWidth);

  const updateWidth = () => {
    width.value = window.innerWidth;
  };

  onMounted(() => {
    window.addEventListener('resize', updateWidth);
  });

  onUnmounted(() => {
    window.removeEventListener('resize', updateWidth);
  });

  // 直接返回 ref，外部使用时直接 const width = usePageWidth()
  return width.value - 120;
}