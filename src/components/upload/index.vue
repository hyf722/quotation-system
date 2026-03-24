<template>
  <div class="clearfix">
    <!-- 拖拽区域 -->
    <div class="upload-drag-area" @dragover.prevent @drop.prevent="handleDrop">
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
const getBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

/* ================= 内部状态管理 ================= */
const fileState = ref<any>([]);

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
        .filter((item:any) => !item.fileType)
        .map((file:any) => ({
          data: file.thumbUrl || file.url,
          name: file.name,
          size: file.size || 0,
          type: file.type || "image",
        })),
    );
    emit(
      "update:fileList",
      list
        .filter((item:any) => item.fileType === "attachment")
        .map((item:any) => ({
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
  if (fileState.value.length >= props.maxCount) {
    message.warning(`最多上传 ${props.maxCount} 个文件`);
    return false;
  }
  if (!file.type.startsWith("image/")) {
    message.error("仅支持图片上传");
    return false;
  }
  if (file.size > MAX_SIZE) {
    message.error(`文件 "${file.name}" 超过 ${props.maxSizeMB}MB`);
    return false;
  }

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

  innerFileList.value = fileState.value;
  return true;
};

/* ================= 点击上传 ================= */
const beforeUpload: UploadProps["beforeUpload"] = async (file) => {
  await processFile(file as File);
  return false;
};

/* ================= 拖拽上传 ================= */
const handleDrop = async (e: DragEvent) => {
  const files = e.dataTransfer?.files;
  if (!files) return;
  await Promise.allSettled(Array.from(files).map((file) => processFile(file)));
};

/* ================= 粘贴上传 ================= */
const handlePaste = async (e: ClipboardEvent) => {
  const items:any = e.clipboardData?.items;
  if (!items) return;

  const files: File[] = [];
  for (const item of items) {
    if (item.type.startsWith("image")) {
      const file = item.getAsFile();
      if (file) files.push(file);
    }
  }

  await Promise.allSettled(files.map((file) => processFile(file)));
  e.preventDefault();
};

onMounted(() => window.addEventListener("paste", handlePaste));
onBeforeUnmount(() => window.removeEventListener("paste", handlePaste));

/* ================= 删除 ================= */
const handleRemove: UploadProps["onRemove"] = async (file:any) => {
  const removedIndex = fileState.value.findIndex(
    (item:any) => item.__localUid === file.__localUid,
  );
  if (removedIndex === -1) return true;

  const removedFile = fileState.value.splice(removedIndex, 1)[0];
  innerFileList.value = fileState.value;

  // 删除回显文件接口
  if (file.unid) {
    try {
      const res:any = await deleteFileApi({
        docCode: props.docCode,
        matCode: props.matCode,
        unId: file.unid,
        seq: file.seq,
      });
      if (res?.code !== 0) {
        message.error(`文件 "${file.name}" 删除失败`);
        fileState.value.splice(removedIndex, 0, removedFile);
        innerFileList.value = fileState.value;
      }
    } catch (err) {
      message.error(`文件 "${file.name}" 删除失败: ${err}`);
      fileState.value.splice(removedIndex, 0, removedFile);
      innerFileList.value = fileState.value;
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
}
.upload-drag-area:hover {
  border-color: #1677ff;
}
</style>
