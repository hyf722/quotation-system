<template>
  <a-drawer
    title="AI 生成图片"
    placement="right"
    :open="visible"
    @update:open="$emit('update:visible', $event)"
    :width="500"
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
          <PlusOutlined style="font-size: 24px; color: #1890ff;" />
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
        <span class="font-bold">图片列表 ({{ imageList.length }}/{{ maxCount }})</span>
        <a-button type="primary" size="small" ghost @click="reCollectImages">重新收集物料图</a-button>
      </div>

      <!-- 图片列表展示区 (支持拖拽) -->
      <div class="image-list-container" ref="sortableContainer">
        <div
          v-for="(item, index) in imageList"
          :key="item.id"
          class="image-item shadow-sm"
        >
          <img :src="item.url" class="img-preview" alt="preview" />
          <div class="delete-btn" @click.stop="handleDeleteImage(item, index)">
            <DeleteOutlined style="color: white; font-size: 14px;" />
          </div>
        </div>
        <div v-if="imageList.length === 0" class="empty-tip">
          暂无图片，请上传或重新收集
        </div>
      </div>

      <!-- 表单区域 -->
      <div class="form-container mt-6">
        <a-form layout="vertical">
          <a-form-item label="提示词描述 (Prompt)">
            <a-textarea
              v-model:value="formState.prompt"
              placeholder="请输入您期望的图像效果提示词..."
              :auto-size="{ minRows: 3, maxRows: 6 }"
            />
          </a-form-item>
          <a-form-item label="生成数量">
            <a-input-number
              v-model:value="formState.num_images"
              :min="1"
              :max="4"
              :precision="0"
              style="width: 100%"
            />
          </a-form-item>
        </a-form>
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
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { message, Modal } from 'ant-design-vue';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons-vue';
import Sortable from 'sortablejs';
import { uploadAiImageApi, deleteAiImageApi, generateAiImageApi } from '@/api/quotation/ai-image';

const props = defineProps({
  visible: { type: Boolean, default: false },
  // 从 getCostBaseApi 获取的图片列表
  initialImages: { type: Array, default: () => [] }
});

const emit = defineEmits(['update:visible', 'reCollect', 'generated']);

const maxCount = 5;
const submitLoading = ref(false);
const sortableContainer = ref<HTMLElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

interface ImageItem {
  id: string; // 唯一标识符用于 key
  url: string; // 显示和提交的 url
  isFromApi: boolean; // 是否来自产品最初始的图
  unid?: string; // 新上传返回的 unid
  seq?: number; // 新上传返回的 seq
}

const imageList = ref<ImageItem[]>([]);
const formState = ref({
  prompt: '',
  num_images: 1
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
      ghostClass: 'sortable-ghost',
      onEnd: (evt) => {
        // 更新数据顺序
        const { oldIndex, newIndex } = evt;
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

// 监听传递过来的初始图片
watch(
  () => props.initialImages,
  (newVal: any[]) => {
    // 只有在弹窗打开前未操作过或者调用重新收集时更新
    if (newVal && Array.isArray(newVal)) {
      const newInitialImages = newVal.map(img => ({
        id: `initial-${img.unid}-${img.seq}-${Date.now()}`,
        url: img.downloadUrl || img.url,
        isFromApi: true,
        unid: img.unid,
        seq: img.seq
      }));

      // 合并逻辑：将之前属于 initial 的清除，重新加入，或者直接合并
      // 这里根据需求，点击重新收集后，覆盖重置从 API 来的图，保留自己上传的图
      const userUploaded = imageList.value.filter(item => !item.isFromApi);
      imageList.value = [...newInitialImages, ...userUploaded];
    }
  },
  { deep: true, immediate: true }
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
    const hide = message.loading(`正在上传 ${file.name}...`, 0);
    try {
      const formData = new FormData();
      formData.append('filePath', file);

      const res: any = await uploadAiImageApi(formData);
      hide();
      if (res && res.status === 'success') {
        imageList.value.push({
          id: genUid(),
          url: res.url,
          isFromApi: false, // 纯用户新上传
          unid: res.unid,
          seq: res.seq
        });
        message.success(`${file.name} 上传成功`);
      } else {
        message.error(`${file.name} 上传失败`);
      }
    } catch (e) {
      console.error(e);
      hide();
      message.error(`${file.name} 上传请求异常`);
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
  // 通知外层重新拉取 getCostBaseApi 内数据并更新 initialImages 的 prop
  emit('reCollect');
};

// 删除操作
const handleDeleteImage = async (item: ImageItem, index: number) => {
  if (item.isFromApi) {
    // 来源 API 回显的图片只做本地移除
    imageList.value.splice(index, 1);
    message.success('已移除图片');
  } else {
    // 新上传的图，调用删除接口
    if (!item.unid || item.seq === undefined) {
      imageList.value.splice(index, 1);
      return;
    }
    const hide = message.loading('正在删除服务器文件...', 0);
    try {
      const res: any = await deleteAiImageApi(item.unid, item.seq);
      hide();
      if (res && res.status === 'success') {
        imageList.value.splice(index, 1);
        message.success('删除成功');
      } else {
        message.error('删除失败');
      }
    } catch (err) {
      hide();
      message.error('删除请求异常');
    }
  }
};

// 提交生图
const handleSubmit = () => {
  if (imageList.value.length > maxCount) {
    Modal.warning({
      title: '上传限制',
      content: `当前图片数量为 ${imageList.value.length}，超过了限制的最大长度 ${maxCount} 张，请删除到限制范围内再提交！`
    });
    return;
  }

  if (!formState.value.prompt.trim()) {
    message.warning('请输入提示词描述 (Prompt)');
    return;
  }

  if (imageList.value.length === 0) {
    message.warning('请至少保留或上传一张图片作为底图');
    return;
  }

  submitLoading.value = true;
  const reqData = {
    prompt: formState.value.prompt.trim(),
    image_urls: imageList.value.map(item => item.url),
    num_images: formState.value.num_images
  };

  generateAiImageApi(reqData).then((res: any) => {
    message.success('AI 生图请求已发送！');
    emit('generated', res);
  }).catch((err) => {
    message.error('生图异常，请稍后重试');
    console.error(err);
  }).finally(() => {
    submitLoading.value = false;
  });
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
  width: 90px;
  height: 90px;
  border-radius: 6px;
  overflow: hidden;
  cursor: grab;
  background-color: #fff;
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

.delete-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.45);
  border-radius: 12px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.delete-btn:hover {
  background: rgba(255, 77, 79, 0.8);
}

.empty-tip {
  width: 100%;
  text-align: center;
  color: #999;
  line-height: 90px;
}
</style>
