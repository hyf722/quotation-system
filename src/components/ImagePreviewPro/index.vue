<template>
  <div class="preview-pro">
    <!-- 缩略图列表 -->
    <div
      v-for="(item, index) in innerList"
      :key="item.unid || index"
      class="thumb-box"
      v-lazy="getThumb(item)"
      @click="open(index)"
    >
      <img :data-src="getThumb(item)" class="thumb-img" />
    </div>

    <!-- 预览弹窗 -->
    <a-modal
      :open="visible"
      width="100%"
      :footer="null"
      :bodyStyle="{ padding: 0, background: '#000' }"
      destroyOnClose
      @cancel="close"
    >
      <div
        class="viewer"
        tabindex="0"
        ref="viewerRef"
        @wheel="handleWheel"
        @mousedown="startDrag"
        @mousemove="onDrag"
        @mouseup="endDrag"
        @mouseleave="endDrag"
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

        <!-- 导航 -->
        <div class="nav left" @click="prev">‹</div>
        <div class="nav right" @click="next">›</div>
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

const emit = defineEmits<{
  (e: "update:list", val: ImageItem[]): void;
}>();

const innerList = ref<ImageItem[]>([]);

watch(
  () => props.list,
  (val) => {
    innerList.value = val || [];
    preloadImages();
  },
  { immediate: true },
);

/* ================== 预览控制 ================== */
const visible = ref(false);
const currentIndex = ref(0);

const currentImage = computed(
  () => innerList.value[currentIndex.value]?.downloadUrl,
);

function open(index: number) {
  currentIndex.value = index;
  visible.value = true;
  resetTransform();
}

function close() {
  visible.value = false;
}

/* ================== 图片变换 ================== */
const scale = ref(1);
const translateX = ref(0);
const translateY = ref(0);
const dragging = ref(false);
const startX = ref(0);
const startY = ref(0);

const imageStyle = computed(() => ({
  transform: `translate(${translateX.value}px, ${translateY.value}px) scale(${scale.value})`,
  cursor: dragging.value ? "grabbing" : "grab",
}));

function resetTransform() {
  scale.value = 1;
  translateX.value = 0;
  translateY.value = 0;
}

function handleWheel(e: WheelEvent) {
  e.preventDefault();
  const delta = e.deltaY > 0 ? -0.1 : 0.1;
  scale.value = Math.min(Math.max(scale.value + delta, 0.2), 5);
}

function startDrag(e: MouseEvent) {
  dragging.value = true;
  startX.value = e.clientX - translateX.value;
  startY.value = e.clientY - translateY.value;
}

function onDrag(e: MouseEvent) {
  if (!dragging.value) return;
  translateX.value = e.clientX - startX.value;
  translateY.value = e.clientY - startY.value;
}

function endDrag() {
  dragging.value = false;
}

/* ================== 键盘控制 ================== */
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

/* ================== 切换图片 ================== */
function prev() {
  if (currentIndex.value > 0) {
    currentIndex.value--;
    resetTransform();
  }
}

function next() {
  if (currentIndex.value < innerList.value.length - 1) {
    currentIndex.value++;
    resetTransform();
  }
}

/* ================== 自动比例计算 ================== */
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

/* ================== 懒加载 ================== */
const lazyDirective = {
  mounted(el: HTMLElement, binding: any) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = el.querySelector("img");
          if (img) img.src = binding.value;
          observer.disconnect();
        }
      });
    });
    observer.observe(el);
  },
};

defineExpose({});

defineOptions({
  directives: {
    lazy: lazyDirective,
  },
});

/* ================== 大图预加载 ================== */
function preloadImages() {
  innerList.value.forEach((item) => {
    const img = new Image();
    img.src = item.downloadUrl;
  });
}

/* ================== 工具 ================== */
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
  width: 120px;
  height: 120px;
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
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.viewer-img {
  position: absolute;
  top: 50%;
  left: 50%;
  transform-origin: center center;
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
  color: rgba(255,255,255,0.3);
  font-size: 40px;
  pointer-events: none;
}
</style>