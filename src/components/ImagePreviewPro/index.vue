<template>
  <div class="preview-pro">
    <!-- 缩略图 -->
    <div
      v-for="(item, index) in innerList"
      :key="item.unid || index"
      class="thumb-box"
      v-lazy="getThumb(item)"
      @click="open(index)"
    >
      <img class="thumb-img" />
    </div>

    <!-- 预览弹窗 -->
    <a-modal
      :open="visible"
      width="60vw"
      :footer="null"
      :bodyStyle="{ padding: 0, background: '#000' }"
      destroyOnClose
      @cancel="close"
    >
      <div
        class="viewer"
        tabindex="0"
        @wheel="handleWheel"
      >
        <img
          ref="imgRef"
          :src="currentImage"
          class="viewer-img"
          :style="imageStyle"
          @load="handleImageLoad"
        />

        <!-- 水印 -->
        <div v-if="watermark" class="watermark">
          {{ watermark }}
        </div>

        <!-- 左右切换 -->
        <div v-if="innerList.length > 1" class="nav left" @click="prev">
          ‹
        </div>
        <div v-if="innerList.length > 1" class="nav right" @click="next">
          ›
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";

interface ImageItem {
  downloadUrl: string;
  thumbnailFileUrl?: string;
  unid?: string;
}

const props = defineProps<{
  list: ImageItem[];
  watermark?: string;
}>();

/* ================= 数据 ================= */
const innerList = ref<ImageItem[]>([]);

watch(
  () => props.list,
  (val) => {
    innerList.value = val || [];
    preloadImages();
  },
  { immediate: true },
);

/* ================= 预览控制 ================= */
const visible = ref(false);
const currentIndex = ref(0);

const currentImage = computed(
  () => innerList.value[currentIndex.value]?.downloadUrl,
);

function open(index: number) {
  currentIndex.value = index;
  visible.value = true;
  resetScale();
}

function close() {
  visible.value = false;
}

/* ================= 缩放控制 ================= */
const scale = ref(1);

const imageStyle = computed(() => ({
  transform: `
    translate(-50%, -50%)
    scale(${scale.value})
  `,
}));

function resetScale() {
  scale.value = 1;
}

function handleWheel(e: WheelEvent) {
  e.preventDefault();
  const delta = e.deltaY > 0 ? -0.1 : 0.1;
  scale.value = Math.min(Math.max(scale.value + delta, 0.2), 5);
}

/* ================= 键盘切换 ================= */
function handleKey(e: KeyboardEvent) {
  if (!visible.value) return;

  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft") prev();
  if (e.key === "Escape") close();
}

onMounted(() => window.addEventListener("keydown", handleKey));
onBeforeUnmount(() =>
  window.removeEventListener("keydown", handleKey),
);

/* ================= 图片切换 ================= */
function prev() {
  if (currentIndex.value > 0) {
    currentIndex.value--;
    resetScale();
  }
}

function next() {
  if (currentIndex.value < innerList.value.length - 1) {
    currentIndex.value++;
    resetScale();
  }
}

/* ================= 自动比例适配 ================= */
const imgRef = ref<HTMLImageElement>();

function handleImageLoad() {
  const img = imgRef.value;
  if (!img) return;

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const scaleX = vw / img.naturalWidth;
  const scaleY = vh / img.naturalHeight;

  scale.value = Math.min(scaleX, scaleY, 1);
}

/* ================= 懒加载指令 ================= */
const vLazy = {
  mounted(el: HTMLElement, binding: any) {
    const img = el.querySelector("img");
    if (!img) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          img.src = binding.value;
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
  },
};

/* ================= 预加载大图 ================= */
function preloadImages() {
  innerList.value.forEach((item) => {
    const img = new Image();
    img.src = item.downloadUrl;
  });
}

/* ================= 工具 ================= */
function getThumb(item: ImageItem) {
  return item.thumbnailFileUrl || item.downloadUrl;
}
</script>

<style scoped>
.preview-pro {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.thumb-box {
  width: 80px;
  height: 80px;
  overflow: hidden;
  border-radius: 6px;
  border: 1px solid #eee;
  cursor: pointer;
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.viewer {
  position: relative;
  width: 60vw;
  height: 60vh;
  overflow: hidden;
  margin: 20px;
}

.viewer-img {
  position: absolute;
  top: 50%;
  left: 50%;
  transform-origin: center center;
  transition: transform 0.15s ease;
}

.nav {
  position: absolute;
  top: 50%;
  font-size: 60px;
  color: white;
  cursor: pointer;
  user-select: none;
}

.nav.left {
  left: 30px;
}

.nav.right {
  right: 30px;
}

.watermark {
  position: absolute;
  bottom: 40px;
  right: 60px;
  color: rgba(255, 255, 255, 0.25);
  font-size: 40px;
  pointer-events: none;
}
</style>