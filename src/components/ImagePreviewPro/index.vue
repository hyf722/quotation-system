<template>
  <div
    class="row-img"
    tabindex="0"
    @click="triggerPick"
    @dragover.prevent
    @drop.prevent="handleDrop"
    @paste="handlePaste"
  >
    <!-- 缩略图展示 -->

    <img
      v-if="innerList.length"
      class="row-img__thumb"
      :src="getThumb(innerList[0])"
      alt="thumb"
      @click.stop="open(0)"
    />
    <div v-else class="row-img__empty">
      <div class="row-img__plus">+</div>
      <div class="row-img__tip">点击/拖拽/粘贴</div>
    </div>

    <!-- 右上角操作 -->
    <div class="row-img__actions">
      <a-button size="small" type="primary" ghost @click.stop="triggerPick">
        替换
      </a-button>
      <!-- <a-button
        v-if="innerList.length"
        size="small"
        danger
        type="primary"
        ghost
        @click.stop="clear"
      >
        删除
      </a-button> -->
    </div>

    <!-- 隐藏 file input -->
    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      class="row-img__file"
      @change="handlePick"
    />

    <!-- 预览弹窗（保留代码1 viewer） -->
    <a-modal
      :open="visible"
      width="90vw"
      :footer="null"
      :bodyStyle="{ padding: 0, background: '#000' }"
      destroyOnClose
      @cancel="close"
    >
      <div class="viewer" tabindex="0" @wheel="handleWheel">
        <img
          ref="imgRef"
          :src="currentImage"
          class="viewer-img"
          :style="imageStyle"
          @load="handleImageLoad"
        />

        <div v-if="watermark" class="watermark">
          {{ watermark }}
        </div>

        <div v-if="innerList.length > 1" class="nav left" @click="prev">‹</div>
        <div v-if="innerList.length > 1" class="nav right" @click="next">›</div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { message } from "ant-design-vue";

interface ImageItem {
  data: string;
  thumbnailFileUrl?: string;
  unid?: string;
  name?: string;
  size?: number;
  type?: string;
  downloadUrl?: string; 
}

const props = defineProps<{
  list: ImageItem[];
  watermark?: string;
  maxSizeMB?: number;
  maxCount?: number; // 默认 1：替换模式
}>();

const emit = defineEmits<{
  (e: "update:list", v: ImageItem[]): void;
}>();

const maxSizeMB = computed(() => props.maxSizeMB ?? 50);
const maxCount = computed(() => props.maxCount ?? 1);
const MAX_SIZE = computed(() => maxSizeMB.value * 1024 * 1024);

const innerList = computed<ImageItem[]>({
  get: () => props.list || [],
  set: (v) => emit("update:list", v || []),
});

watch(
  () => props.list,
  () => {
    // 可选：如果你需要预加载
    preloadImages();
  },
  { immediate: true },
);

/* ========== 文件读取（base64） ========== */
const getBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

function getThumb(item: ImageItem) {
  return item.downloadUrl || item.data;
}

async function replaceWithFile(file: File) {
  if (!file.type.startsWith("image/")) {
    message.error("仅支持图片上传");
    return;
  }
  if (file.size > MAX_SIZE.value) {
    message.error(`文件 "${file.name}" 超过 ${maxSizeMB.value}MB`);
    return;
  }

  const base64 = await getBase64(file);

  // ✅ 替换模式：maxCount=1 时直接覆盖第 0 张
  if (maxCount.value === 1) {
    innerList.value = [
      { data: base64, name: file.name, size: file.size, type: file.type },
    ];
  } else {
    const next = [...innerList.value];
    if (next.length >= maxCount.value) next.shift();
    next.push({
      data: base64,
      name: file.name,
      size: file.size,
      type: file.type,
    });
    innerList.value = next;
  }
}

/* ========== 点击选择文件 ========== */
const fileInputRef = ref<HTMLInputElement | null>(null);

function triggerPick() {
  fileInputRef.value?.click();
}

async function handlePick(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) await replaceWithFile(file);
  // 允许重复选择同一张图片
  input.value = "";
}

/* ========== 拖拽替换 ========== */
async function handleDrop(e: DragEvent) {
  const file = e.dataTransfer?.files?.[0];
  if (file) await replaceWithFile(file);
}

/* ========== 粘贴替换（只作用于该行组件，避免全局影响） ========== */
async function handlePaste(e: ClipboardEvent) {
  const items = e.clipboardData?.items;
  if (!items) return;

  for (const item of items) {
    if (item.type.startsWith("image")) {
      const file = item.getAsFile();
      if (file) {
        await replaceWithFile(file);
        e.preventDefault();
        return;
      }
    }
  }
}

function clear() {
  innerList.value = [];
}

/* ========== 预览（保留代码1） ========== */
const visible = ref(false);
const currentIndex = ref(0);

const currentImage = computed(() => innerList.value[currentIndex.value]?.downloadUrl);

function open(index: number) {
  currentIndex.value = index;
  visible.value = true;
  resetScale();
}
function close() {
  visible.value = false;
}

/* 缩放 */
const scale = ref(1);
const imageStyle = computed(() => ({
  transform: `translate(-50%, -50%) scale(${scale.value})`,
}));

function resetScale() {
  scale.value = 1;
}
function handleWheel(e: WheelEvent) {
  e.preventDefault();
  const delta = e.deltaY > 0 ? -0.1 : 0.1;
  scale.value = Math.min(Math.max(scale.value + delta, 0.2), 5);
}

/* 键盘切换 */
function handleKey(e: KeyboardEvent) {
  if (!visible.value) return;
  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft") prev();
  if (e.key === "Escape") close();
}
onMounted(() => window.addEventListener("keydown", handleKey));
onBeforeUnmount(() => window.removeEventListener("keydown", handleKey));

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

function preloadImages() {
  innerList.value.forEach((item) => {
    const img = new Image();
    img.src = item.data;
  });
}
</script>

<style scoped>
.row-img {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 8px;
  border: 1px dashed #d9d9d9;
  background: #fafafa;
  overflow: hidden;
  cursor: pointer;
  outline: none;
}
.row-img:focus {
  border-color: #1677ff;
  box-shadow: 0 0 0 2px rgba(22, 119, 255, 0.15);
}

.row-img__thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.row-img__empty {
  width: 100%;
  height: 100%;
  display: grid;
  place-content: center;
  gap: 4px;
  color: #6b7280;
}
.row-img__plus {
  font-size: 22px;
  font-weight: 700;
  line-height: 1;
  text-align: center;
}
.row-img__tip {
  font-size: 12px;
  text-align: center;
}

.row-img__actions {
  position: absolute;
  bottom: 6px;
  right: 6px;
  display: flex;
  gap: 6px;
  opacity: 0;
  transition: opacity 0.15s ease;
}
.row-img:hover .row-img__actions {
  opacity: 1;
}

.row-img__file {
  display: none;
}

/* viewer：沿用你代码1风格 */
.viewer {
  position: relative;
  width: 85vw;
  height: 80vh;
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
