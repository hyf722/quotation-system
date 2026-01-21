<template>
  <div class="clearfix">
    <a-upload
      list-type="picture-card"
      :file-list="innerFileList"
      :before-upload="beforeUpload"
      :on-preview="handlePreview"
      :on-remove="handleRemove"
    >
      <div v-if="innerFileList.length < maxCount">
        <PlusOutlined />
      </div>
    </a-upload>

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
import { computed, ref } from "vue";
import { message } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import type { UploadProps } from "ant-design-vue";
import { deleteFileApi } from "@/api/quotation";

/* ================= props / emits ================= */
export interface Attachment {
  data: string;
  name: string;
  size: number;
  type: string;
  thumbUrl?: string;
  status?: string;
  uid?: string;
}

const props = defineProps({
  modelValue: {
    type: Array as () => Attachment[],
    default: () => [],
  },
  maxSizeMB: {
    type: Number,
    default: 50,
  },
  maxCount: {
    type: Number,
    default: 8,
  },
  fileList: {
    type: Array as () => Attachment[],
    default: () => [],
  },
  docCode: {
    type: String,
    default: "",
  },
  matCode: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue"]);

/* ================= 常量 ================= */
const MAX_SIZE = props.maxSizeMB * 1024 * 1024;

/* ================= base64 ================= */
const getBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

/* ================= 内部 fileList（AntD 专用） ================= */
const innerFileList = computed({
  get() {
    let list: any[] = [];
    if (props.fileList.length > 0) {
      list = props.fileList.map((item: any) => ({
        uid: item.formid,
        name: item.fileName,
        status: "done",
        thumbUrl: item.downloadUrl,
        url: item.downloadUrl,
        size: item.fileSize,
        type: item.fileType,
        unid: item.unid,
        seq: item.seq,
        fileType: "attachment",
      }));
    }
    const files = props.modelValue.map((item, index) => ({
      uid: `${index}-${item.name}`,
      name: item.name,
      status: "done",
      thumbUrl: item.data,
      url: item.data,
      size: item.size,
      type: "image/jpeg",
      unid: item.unid,
    }));
    list.push(...files, ...list);
    list = list.filter(
      (item, index, self) =>
        index === self.findIndex((t) => t.name === item.name)
    );
    return list;
  },
  set(list) {
    const filteredList = list.filter((item) => {
      // 只保留已完成上传的文件
      return !item.fileType;
    });
    emit(
      "update:modelValue",
      filteredList.map((file) => ({
        data: file.thumbUrl || file.url,
        name: file.name,
        size: file.size || 0,
        type: "image",
      }))
    );
  },
});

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

/* ================= 上传拦截 ================= */
const beforeUpload: UploadProps["beforeUpload"] = async (file) => {
  if (file.size > MAX_SIZE) {
    message.error(`文件 ${file.name} 超过 ${props.maxSizeMB}MB`);
    return false;
  }

  const base64 = await getBase64(file);

  innerFileList.value = [
    ...innerFileList.value,
    {
      uid: `${Date.now()}-${Math.random()}`,
      name: file.name,
      status: "done",
      url: base64,
      size: file.size,
      type: file.type,
      thumbUrl: base64,
    },
  ];

  // 阻止默认上传
  return false;
};

/* ================= 删除 ================= */
const handleRemove: UploadProps["onRemove"] = (file: any) => {
  innerFileList.value = innerFileList.value.filter(
    (item) => item.uid !== file.uid
  );
  deleteFileApi({
    docCode: props.docCode,
    matCode: props.matCode,
    unId: file.unid,
    seq: file.seq,
  }).then((res: any) => {
    if (res.code === 0) {
      message.success(`文件 ${file.name} 删除成功`);
      return true;
    } else {
      message.error(`文件 ${file.name} 删除失败`);
      return false;
    }
  });
  return true;
};

/* ================= 对外 ================= */
defineExpose({
  reset() {
    emit("update:modelValue", []);
  },
});
</script>

<style scoped>
.clearfix::after {
  display: table;
  content: "";
  clear: both;
}
</style>
