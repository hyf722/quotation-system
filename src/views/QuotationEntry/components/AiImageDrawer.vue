<template>
  <a-drawer
    title="AI 生成图片"
    placement="right"
    :open="visible"
    @update:open="$emit('update:visible', $event)"
    :width="600"
    @close="handleClose"
    class="ai-image-drawer"
  >
    <div class="ai-drawer-content">
      <!-- 拖拽/点击上传区域 -->
      <div
        class="upload-drag-area"
        @dragover.prevent
        @drop.prevent="handleDrop"
        @click="triggerFileInput"
      >
        <div v-if="imageList.length < maxCount">
          <PlusOutlined style="font-size: 24px; color: #1890ff;"/>
          <div style="margin-top: 8px;">点击 / 拖拽 / 粘贴上传 (最多5张)</div>
        </div>
        <div v-else>
          <div style="color: #ff4d4f;">已达到最大数量限制(5张)</div>
        </div>
      </div>
      <input
        type="file"
        ref="fileInput"
        style="display: none"
        accept="image/*"
        multiple
        @change="handleFileSelect"
      />

      <!-- 操作栏 -->
      <div class="actions-bar mt-4 mb-4 flex justify-between items-center">
        <span class="font-bold">底图列表 ({{ imageList.length }}/{{ maxCount }}) <span class="text-blue-400">支持拖拽排序</span></span>

        <a-button type="primary" size="small" ghost @click="reCollectImages">重新收集物料图</a-button>
      </div>

      <!-- 图片列表展示区 (支持拖拽) -->

      <div class="image-list-container" ref="sortableContainer">
        <div
          v-for="(item, index) in imageList"
          :key="item.id"
          class="image-item shadow-sm"
        >
          <a-image-preview-group :preview="{ visible: item.previewVisible, onVisibleChange: vis => item.previewVisible = vis }">
            <img :src="item.base64" class="img-preview" alt="preview"/>
            <a-image :src="item.base64" :wrapperStyle="{ display: 'none' }"/>
            <div class="overlay action-btn">
              <div class="overlay-actions flex gap-2">
                <EyeOutlined class="action-icon" @click.stop="item.previewVisible = true;console.warn(item)"/>
                <DeleteOutlined class="action-icon text-red-100" @click.stop="handleDeleteImage(index)" style="color: #ffccc7;"/>
              </div>
            </div>
          </a-image-preview-group>
        </div>
        <div v-if="imageList.length === 0" class="empty-tip">
          暂无图片，请上传或重新收集
        </div>
      </div>


      <a-divider style="margin: 12px 0;"/>

      <!-- 表单区域 -->
      <a-form layout="vertical">
        <a-row :gutter="16">
          <a-col :span="24">
            <a-form-item label="API Key">
              <a-input-password
                v-model:value="formState.api_key"
                placeholder="请输入 API Key"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="模型类型">
              <a-select
                v-model:value="formState.model_type"
                :options="[{value: 'gemini-3-pro-image-preview', label: 'gemini-3-pro-image-preview'}, {value: 'gemini-3.1-flash-image-preview', label: 'gemini-3.1-flash-image-preview'}]"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="图片比例">
              <a-select
                v-model:value="formState.aspect_ratio"
                :options="aspectRatioOptions"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="图片尺寸">
              <a-radio-group v-model:value="formState.image_size" button-style="solid">
                <a-radio-button value="1K">1K</a-radio-button>
                <a-radio-button value="2K">2K</a-radio-button>
                <a-radio-button value="4K">4K</a-radio-button>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="生成数量 (1-4张)">
              <a-slider
                v-model:value="formState.batch_size"
                :min="1"
                :max="4"
                :marks="{1: '1张', 2: '2张', 3: '3张', 4: '4张'}"
              />
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item label="提示词描述 (Prompt)" required>
              <a-textarea
                v-model:value="formState.prompt"
                placeholder="请输入您期望的图像效果提示词..."
                :auto-size="{ minRows: 3, maxRows: 6 }"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>

      <a-divider v-if="generatedImages.length > 0" style="margin: 24px 0;"/>

      <!-- 生图结果展示区 -->
      <div class="generated-results border border-blue-100 rounded p-4 bg-blue-50/30 min-h-[280px]">
        <h4 class="font-bold mb-4 border-l-4 border-blue-500 pl-2">{{submitLoading?'图片生成时间较长，请耐心等待...':'生成结果'}}<span v-if="generatedData?.total_time">总耗时：{{generatedData?.total_time}}秒</span></h4>
        <div class="grid grid-cols-2 gap-4" v-if="generatedImages.length > 0" >
          <div v-for="(img, idx) in generatedImages" :key="idx" class="result-item bg-white p-2 rounded shadow-sm border border-gray-100">
            <a-image :src="img.image_base64" class="w-full h-auto rounded block"/>
            <div class="mt-2 flex justify-between items-center px-1">
              <a-button type="link" size="small" @click="downloadImage(img.image_base64, idx)">
                <template #icon>
                  <DownloadOutlined/>
                </template>
              </a-button>
              <a-button type="primary" size="small" @click="sendToProduct(img.image_base64)">
                采用配置
              </a-button>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- 底部操作按钮 -->
    <template #footer>
      <div style="text-align: right">
        <a-button style="margin-right: 8px" @click="handleClose">取消</a-button>
        <a-button type="primary" :loading="submitLoading" @click="handleSubmit">生成图片</a-button>
      </div>
    </template>
  </a-drawer>
</template>

<script setup lang="ts">
import {ref, watch, onMounted, onBeforeUnmount, nextTick} from 'vue';
import {message, Modal} from 'ant-design-vue';
import {PlusOutlined, DeleteOutlined, EyeOutlined, DownloadOutlined} from '@ant-design/icons-vue';
import Sortable from 'sortablejs';
import {generateAiImageApi} from '@/api/quotation/ai-image';

const props = defineProps({
  visible: {type: Boolean, default: false},
  // 从 getCostBaseApi 获取的图片列表
  initialImages: {type: Array, default: () => []}
});

const emit = defineEmits(['update:visible', 'reCollect', 'sendToProduct']);

const maxCount = 5;
const submitLoading = ref(false);
const sortableContainer = ref<HTMLElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

const aspectRatioOptions = [
  'Auto', '1:1', '16:9', '9:16', '21:9', '9:21', '3:2', '2:3', '4:3', '3:4', '5:4'
].map(val => ({value: val, label: val}));

interface ImageItem {
  id: string; // 唯一标识符用于 key
  base64: string; // 显示和提交的 base64
  previewVisible: boolean; // 用于控制独立预览
}

const imageList = ref<ImageItem[]>([]);
const generatedImages = ref<any[]>([]); // 用于保存生成的图片数据
const generatedData = ref<any>({}); // 用于保存生图时的完整接口数据

const formState = ref({
  api_key: 'sk-K70hW0BWC0sSjw7nuXbCWZUdVKjRbEPQClrinCEs6TCEH3A8',
  prompt: '请根据图片生成吸睛的电商产品封面图',
  api_base_url: 'https://api.kuai.host/',
  model_type: 'gemini-3.1-flash-image-preview',
  batch_size: 1,
  aspect_ratio: 'Auto',
  image_size: '1K',
  seed: -1,
  top_p: 0.95,
  max_workers: 4,
});

// 初始化 sortable
let sortableInstance: Sortable | null = null;

const initSortable = () => {
  if (sortableContainer.value) {
    if (sortableInstance) {
      sortableInstance.destroy();
    }
    sortableInstance = Sortable.create(sortableContainer.value, {
      animation: 150,
      filter: '.overlay-actions',
      preventOnFilter: false,
      ghostClass: 'sortable-ghost',
      onEnd: (evt) => {
        // 更新数据顺序
        const {oldIndex, newIndex} = evt;
        if (oldIndex !== undefined && newIndex !== undefined && oldIndex !== newIndex) {
          const arr = [...imageList.value];
          const [movedItem] = arr.splice(oldIndex, 1);
          arr.splice(newIndex, 0, movedItem);
          imageList.value = arr;
        }
      }
    });
  }
};

const urlToBase64 = async (url: string) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Failed to convert URL to base64', error);
    return '';
  }
};

// 监听传递过来的初始图片
watch(
  () => props.initialImages,
  async (newVal: any[]) => {
    // 调用重新收集时更新
    if (newVal && Array.isArray(newVal) && props.visible) {
      const newItems: ImageItem[] = [];
      const hideMsg = message.loading('加载源图片中...', 0);
      try {
        for (const img of newVal) {
          const url = img.downloadUrl || img.url;
          if (url) {
            // 如果已经是 base64，直接复用
            if (url.startsWith('data:image')) {
              newItems.push({
                id: genUid(),
                base64: url,
                previewVisible: false
              });
            } else {
              const b64 = await urlToBase64(url);
              if (b64) {
                newItems.push({
                  id: genUid(),
                  base64: b64,
                  previewVisible: false
                });
              }
            }
          }
        }
        // 覆盖模式：需求将原图并入列表。这里使用重新装入。
        imageList.value = newItems;
      } finally {
        hideMsg();
      }
    }
  },
  {deep: true, immediate: true}
);

watch(() => props.visible, (val) => {
  if (val) {
    nextTick(() => {
      initSortable();
    });
  }
});

const genUid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

// 上传逻辑 (拖拽, 粘贴, 点击)
const triggerFileInput = () => {
  if (imageList.value.length >= maxCount) {
    message.warning(`最多只能上传 ${maxCount} 张图片`);
    return;
  }
  fileInput.value?.click();
};

const getBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

const processFiles = async (files: File[] | FileList) => {
  const fileArray = Array.from(files).filter(file => file.type.startsWith('image/'));
  if (fileArray.length === 0) return;

  const remainSlots = maxCount - imageList.value.length;
  if (remainSlots <= 0) {
    message.warning(`最多只能上传 ${maxCount} 张图片`);
    return;
  }

  const filesToUpload = fileArray.slice(0, Math.max(remainSlots, 0));
  if (filesToUpload.length < fileArray.length) {
    message.warning(`超出张数限制，已截取前 ${remainSlots} 张上传`);
  }

  for (const file of filesToUpload) {
    try {
      const b64 = await getBase64(file);
      imageList.value.push({
        id: genUid(),
        base64: b64,
        previewVisible: false
      });
    } catch (e) {
      message.error(`${file.name} 解析失败`);
    }
  }
};

const handleDrop = (e: DragEvent) => {
  const files = e.dataTransfer?.files;
  if (files) processFiles(files);
};

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target.files) {
    processFiles(target.files);
    target.value = ''; // 清空选择以便同名文件可再次上传
  }
};

const handlePaste = (e: ClipboardEvent) => {
  if (!props.visible) return;
  const items = e.clipboardData?.items;
  if (!items) return;

  const files: File[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.type.startsWith('image')) {
      const file = item.getAsFile();
      if (file) files.push(file);
    }
  }
  if (files.length > 0) {
    e.preventDefault();
    processFiles(files);
  }
};

onMounted(() => {
  window.addEventListener('paste', handlePaste);
});
onBeforeUnmount(() => {
  window.removeEventListener('paste', handlePaste);
  if (sortableInstance) sortableInstance.destroy();
});

// 重新收集物料图
const reCollectImages = () => {
  emit('reCollect');
};

// 删除操作
const handleDeleteImage = (index: number) => {
  imageList.value.splice(index, 1);
};

// 下载图片
const downloadImage = (base64: string, idx: number) => {
  const a = document.createElement('a');
  a.href = base64;
  a.download = `ai-generated-${idx}.png`;
  a.click();
};

const sendToProduct = (base64: string) => {
  emit('sendToProduct', base64);
  message.success('已应用至原组件');
};

// 提交生图
const handleSubmit = async () => {
  if (imageList.value.length > maxCount) {
    Modal.warning({
      title: '上传限制',
      content: `当前图片数量超过限制的最大长度 ${maxCount} 张，请删除到限制范围内再提交！`
    });
    return;
  }

  if (!formState.value.prompt.trim()) {
    message.warning('请输入提示词描述 (Prompt)');
    return;
  }

  // 清空已生成的图片
  generatedImages.value = [];
  generatedData.value = {};

  // if (imageList.value.length === 0) {
  //   message.warning('请至少保留或上传一张图片作为底图');
  //   return;
  // }

  submitLoading.value = true;

  const reqData = {
    ...formState.value,
    prompt: formState.value.prompt.trim(),
    input_images_base64: imageList.value.map(item => item.base64),
  };

  console.warn('生图参数', reqData);

  try {
    const res = await generateAiImageApi(reqData);
    // console.log('生图res', res);
    // 因为在 axios.ts 中响应拦截器直接返回了 response.data，所以这里的 res 就是真正的 data
    generatedData.value = res;

    if (res?.success && Array.isArray(res.images)) {
      message.success('AI 生图已完成！');
      generatedImages.value = res.images.map((img: any) => ({
        ...img,
        // 如果后端不带 data:image/png;base64, 前缀，需要自行补全，这里兼容处理
        image_base64: img.image_base64.startsWith('data:image')
          ? img.image_base64
          : `data:image/png;base64,${img.image_base64}`
      }));
    } else {
      message.error(res?.summary || '生成失败，服务端返回异常');
    }
  } catch(err){
    message.error('生图请求失败，请稍后重试');
    console.error(err);
  } finally {
    submitLoading.value = false;
  }
};

const handleClose = () => {
  emit('update:visible', false);
};
</script>

<style scoped>
.upload-drag-area {
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  padding: 32px 0;
  text-align: center;
  background-color: #fafafa;
  cursor: pointer;
  transition: border-color 0.3s, background-color 0.3s;
}

.upload-drag-area:hover {
  border-color: #1890ff;
  background-color: #f0f8ff;
}

.image-list-container {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 120px;
  padding: 12px;
  background-color: #f7f9fa;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
}

.image-item {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 6px;
  overflow: hidden;
  cursor: grab;
  background-color: #fff;
  border: 1px solid #f0f0f0;
}

.image-item:active {
  cursor: grabbing;
}

.sortable-ghost {
  opacity: 0.4;
  background-color: #e6f7ff;
}

.img-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  //background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
  cursor: default;
}

.image-item:hover .overlay {
  opacity: 1;
}

.action-icon {
  color: white;
  font-size: 18px;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.3);
  padding: 6px;
  border-radius: 50%;
  transition: transform 0.2s, background 0.2s;
}

.action-icon:hover {
  transform: scale(1.05);
  background: rgba(0, 0, 0, 0.6);
}

.action-icon.text-red-100:hover {
  background: rgba(255, 77, 79, 0.8);
}

.empty-tip {
  width: 100%;
  text-align: center;
  color: #999;
  line-height: 90px;
}
</style>
