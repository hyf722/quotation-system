<template>
  <div class="clearfix" ref="uploadContainer">
    <!-- 拖拽区域 -->
    <div 
      class="upload-drag-area" 
      @dragover.prevent 
      @drop.prevent="handleDrop"
    >
      <a-upload
        list-type="picture-card"
        :file-list="innerFileList"
        :before-upload="beforeUpload"
        :on-preview="handlePreview"
        :on-remove="handleRemove"
      >
        <div v-if="innerFileList.length < maxCount">
          <PlusOutlined />
          <div style="margin-top: 8px">点击 / 拖拽 / 粘贴上传</div>
        </div>
      </a-upload>
    </div>

    <!-- 隐藏的粘贴接收器 -->
    <div ref="pasteReceiver" style="position: absolute; left: -9999px; width: 1px; height: 1px; outline: none" contenteditable="true"></div>

    <!-- 预览 -->
    <a-modal
      :open="previewVisible"
      :title="previewTitle"
      :footer="null"
      @cancel="handleCancel"
    >
      <img alt="preview" style="width: 100%" :src="previewImage" />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { message } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import type { UploadProps, UploadFile } from "ant-design-vue";
import { deleteFileApi } from "@/api/quotation";

export interface Attachment {
  data: string;
  name: string;
  size: number;
  type: string;
  thumbUrl?: string;
  status?: string;
  uid?: string;
  unid?: string;
  seq?: number;
  __localUid?: string;
}

const props = defineProps({
  modelValue: { type: Array as () => Attachment[], default: () => [] },
  maxSizeMB: { type: Number, default: 50 },
  maxCount: { type: Number, default: 8 },
  fileList: { type: Array as () => any[], default: () => [] },
  docCode: { type: String, default: "" },
  matCode: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "update:fileList"]);

const MAX_SIZE = props.maxSizeMB * 1024 * 1024;

// 生成内部唯一ID
const genLocalUid = () => `${Date.now()}-${Math.random()}`;

// base64 转换
const getBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("读取文件失败"));
  });

/* ================= 内部状态管理 ================= */
const fileState = ref<any>([]);
const uploadContainer = ref<HTMLElement>();
const pasteReceiver = ref<HTMLElement>();

watch(
  () => props.fileList,
  (newValue) => {
    fileState.value = [
      ...props.fileList.map((item: any) => ({
        uid: genLocalUid(),
        __localUid: genLocalUid(),
        name: item.fileName,
        status: "done",
        thumbUrl: item.downloadUrl,
        url: item.downloadUrl,
        size: item.fileSize,
        type: item.fileType,
        unid: item.unid,
        seq: item.seq,
        fileType: "attachment",
      })),
      ...props.modelValue.map((item) => ({
        uid: genLocalUid(),
        __localUid: genLocalUid(),
        name: item.name,
        status: "done",
        thumbUrl: item.data,
        url: item.data,
        size: item.size,
        type: item.type || "image/jpeg",
      })),
    ];
  },
);

/* ================= innerFileList ================= */
const innerFileList = computed<UploadFile[]>({
  get: () => fileState.value,
  set(list) {
    fileState.value = list;
    emit(
      "update:modelValue",
      list
        .filter((item: any) => !item.fileType)
        .map((file: any) => ({
          data: file.thumbUrl || file.url,
          name: file.name,
          size: file.size || 0,
          type: file.type || "image",
        })),
    );
    emit(
      "update:fileList",
      list
        .filter((item: any) => item.fileType === "attachment")
        .map((item: any) => ({
          formid: item.uid,
          fileName: item.name,
          downloadUrl: item.url,
          fileSize: item.size,
          fileType: item.type,
          unid: item.unid,
          seq: item.seq,
        })),
    );
  },
});

/* ================= 文件处理 ================= */
const processFile = async (file: File): Promise<boolean> => {
  console.log("处理文件:", file.name, file.type, file.size);
  
  if (fileState.value.length >= props.maxCount) {
    message.warning(`最多上传 ${props.maxCount} 个文件`);
    return false;
  }
  if (!file.type.startsWith("image/")) {
    message.error(`仅支持图片上传，当前文件类型: ${file.type}`);
    return false;
  }
  if (file.size > MAX_SIZE) {
    message.error(`文件 "${file.name}" 超过 ${props.maxSizeMB}MB`);
    return false;
  }

  try {
    const base64 = await getBase64(file);

    fileState.value.push({
      uid: genLocalUid(),
      __localUid: genLocalUid(),
      name: file.name,
      status: "done",
      url: base64,
      thumbUrl: base64,
      size: file.size,
      type: file.type,
    });

    innerFileList.value = [...fileState.value];
    // message.success(`已上传: ${file.name}`);
    return true;
  } catch (err) {
    message.error(`文件处理失败: ${err}`);
    return false;
  }
};

/* ================= 点击上传 ================= */
const beforeUpload: UploadProps["beforeUpload"] = async (file) => {
  await processFile(file as File);
  return false;
};

/* ================= 拖拽上传 ================= */
const handleDrop = async (e: DragEvent) => {
  e.preventDefault();
  e.stopPropagation();

  const files = e.dataTransfer?.files;
  if (!files || files.length === 0) return;

  console.log("拖拽上传文件数:", files.length);
  
  for (let i = 0; i < files.length; i++) {
    await processFile(files[i]);
  }
};

/* ================= 粘贴上传 - 方案1: document 全局监听 ================= */
const handlePasteGlobal = async (e: ClipboardEvent) => {
  console.log("=== 粘贴事件触发 (全局) ===");
  console.log("事件目标:", e.target);
  console.log("剪贴板数据:", e.clipboardData);
  
  const items = e.clipboardData?.items;
  if (!items) {
    console.log("没有剪贴板项目");
    return;
  }

  console.log("剪贴板项目数:", items.length);

  const files: File[] = [];

  // 遍历所有剪贴板项目
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    console.log(`项目 ${i}:`, `kind=${item.kind}`, `type=${item.type}`);

    // 只处理图片
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) {
        console.log("获取到图片文件:", file.name, file.type, file.size);
        files.push(file);
      }
    }
  }

  if (files.length === 0) {
    console.log("剪贴板中没有图片");
    return;
  }

  console.log("开始处理粘贴的文件数:", files.length);
  
  // 阻止默认行为
  e.preventDefault();
  e.stopPropagation();

  let successCount = 0;
  for (const file of files) {
    const success = await processFile(file);
    if (success) successCount++;
  }

  // if (successCount > 0) {
  //   message.success(`成功上传 ${successCount} 张图片`);
  // }
};

/* ================= 粘贴上传 - 方案2: contenteditable 元素监听 ================= */
const handlePasteContentEditable = async (e: ClipboardEvent) => {
  console.log("=== 粘贴事件触发 (contenteditable) ===");
  
  const items = e.clipboardData?.items;
  if (!items || items.length === 0) return;

  const files: File[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) {
        files.push(file);
      }
    }
  }

  if (files.length === 0) return;

  e.preventDefault();
  e.stopPropagation();

  let successCount = 0;
  for (const file of files) {
    const success = await processFile(file);
    if (success) successCount++;
  }

  // if (successCount > 0) {
  //   message.success(`成功上传 ${successCount} 张图片`);
  // }
};

/* ================= 生命周期 ================= */
onMounted(() => {
  console.log("=== 组件挂载 ===");
  console.log("开始监听粘贴事件...");
  
  // 方案1: 在 document 上监听 (捕获阶段)
  document.addEventListener("paste", handlePasteGlobal, true);
  
  // 方案2: 在 contenteditable 元素上监听
  if (pasteReceiver.value) {
    pasteReceiver.value.addEventListener("paste", handlePasteContentEditable);
    console.log("contenteditable 元素挂载完成");
  }
  
  // 测试：打印所有粘贴事件
  document.addEventListener("paste", () => {
    console.log("✓ 捕获到粘贴事件");
  }, true);
});

onBeforeUnmount(() => {
  console.log("=== 组件卸载 ===");
  document.removeEventListener("paste", handlePasteGlobal, true);
  if (pasteReceiver.value) {
    pasteReceiver.value.removeEventListener("paste", handlePasteContentEditable);
  }
});

/* ================= 删除 ================= */
const handleRemove: UploadProps["onRemove"] = async (file: any) => {
  const removedIndex = fileState.value.findIndex(
    (item: any) => item.__localUid === file.__localUid,
  );
  if (removedIndex === -1) return true;

  const removedFile = fileState.value.splice(removedIndex, 1)[0];
  innerFileList.value = [...fileState.value];

  // 删除回显文件接口
  if (file.unid) {
    try {
      const res: any = await deleteFileApi({
        docCode: props.docCode,
        matCode: props.matCode,
        unId: file.unid,
        seq: file.seq,
      });
      if (res?.code !== 0) {
        message.error(`文件 "${file.name}" 删除失败`);
        fileState.value.splice(removedIndex, 0, removedFile);
        innerFileList.value = [...fileState.value];
      }
    } catch (err) {
      message.error(`文件 "${file.name}" 删除失败: ${err}`);
      fileState.value.splice(removedIndex, 0, removedFile);
      innerFileList.value = [...fileState.value];
    }
  }

  return true;
};

/* ================= 预览 ================= */
const previewVisible = ref(false);
const previewImage = ref("");
const previewTitle = ref("");

const handlePreview: UploadProps["onPreview"] = async (file) => {
  previewImage.value = file.url as string;
  previewTitle.value = file.name;
  previewVisible.value = true;
};

const handleCancel = () => {
  previewVisible.value = false;
  previewImage.value = "";
  previewTitle.value = "";
};

/* ================= 对外暴露 ================= */
defineExpose({
  reset() {
    fileState.value = [];
    innerFileList.value = [];
  },
});
</script>

<style scoped>
.clearfix::after {
  display: table;
  content: "";
  clear: both;
}

.upload-drag-area {
  border: 1px dashed #d9d9d9;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s;
  background-color: #fafafa;
}

.upload-drag-area:hover {
  border-color: #1677ff;
  background-color: #f0f7ff;
}
</style>