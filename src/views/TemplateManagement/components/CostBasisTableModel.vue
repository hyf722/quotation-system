<template>
  <!-- <a-modal
    width="100%"
    wrap-class-name="full-modal"
    :open="props.visible"
    @cancel="handleCancel"
  > -->
  <a-card>
    <!-- 顶部操作栏 -->
    <a-row :gutter="[8, 0]" style="margin-bottom: 10px">
      <a-col :span="4">
        <a-select v-model="mode" style="width: 100%" @change="changeMode">
          <a-select-option
            v-for="(opt, idx) in modeList"
            :key="idx"
            :value="idx"
          >
            {{ opt.name }}
          </a-select-option>
        </a-select>
      </a-col>

      <a-col :span="20">
        <a-space>
          <!-- 纸张 -->
          <a-button-group>
            <a-button
              v-for="(p, idx) in paperTypes"
              :key="p.name"
              :type="curPaperType === p.name ? 'primary' : 'default'"
              @click="setPaper(p)"
            >
              {{ p.name }}
            </a-button>
          </a-button-group>

          <!-- 缩放 -->
          <a-button @click="changeScale(false)">-</a-button>
          <a-input-number
            :value="Math.round(scaleValue * 100)"
            disabled
            style="width: 80px"
            :formatter="(v) => `${v}%`"
          />
          <a-button @click="changeScale(true)">+</a-button>

          <!-- 操作 -->
          <a-button type="primary" @click="rotatePaper">旋转</a-button>
          <a-button type="primary" @click="preView">预览</a-button>
          <a-button type="primary" @click="save">保存</a-button>
          <a-popconfirm title="确认清空？" @confirm="clearPaper">
            <a-button danger>清空</a-button>
          </a-popconfirm>
        </a-space>
      </a-col>
    </a-row>

    <!-- 主体 -->
    <a-row :gutter="[8, 0]">
      <!-- 左侧元素 -->
      <a-col :span="4">
        <a-card style="height: 100%">
          <div class="hiprintEpContainer"></div>
        </a-card>
      </a-col>

      <!-- 中间画布 -->
      <a-col :span="14">
        <a-card>
          <div id="hiprint-printTemplate" class="hiprint-printTemplate"></div>
        </a-card>
      </a-col>

      <!-- 右侧属性 -->
      <a-col :span="6">
        <a-card>
          <div id="PrintElementOptionSetting"></div>
        </a-card>
      </a-col>
    </a-row>

    <PrintPreview ref="previewRef" />
  </a-card>
  <!-- </a-modal> -->
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import { message, Modal } from "ant-design-vue";
import { hiprint } from "vue-plugin-hiprint";
import PrintPreview from "./PrintPreview.vue";
import providers from "./providers";
import printData from "./print-data";
import { initHiprint } from "@/utils/hiprint-init";

const props = defineProps<{ visible: boolean }>();
const emit = defineEmits<{ (e: "cancel"): void }>();
const handleCancel = () => emit("cancel");

const mode = ref(0);
const modeList = ref<{ name: string; value: string }[]>([]);
const scaleValue = ref(1);

const curPaper = reactive({ width: 220, height: 80 });

const paperTypes = [
  { name: "A4", width: 210, height: 296.6 },
  { name: "A5", width: 210, height: 147.6 },
  { name: "B5", width: 250, height: 175.6 },
];

const previewRef = ref<InstanceType<typeof PrintPreview>>();
let hiprintTemplate: hiprint.PrintTemplate | null = null;

// 模板历史缓存，按模式索引存储
const templateHistory = reactive<Record<number, any>>({});

/* ---------------- computed ---------------- */
const curPaperType = computed(() => {
  for (const p of paperTypes) {
    if (
      Math.abs(p.width - curPaper.width) < 0.1 &&
      Math.abs(p.height - curPaper.height) < 0.1
    ) {
      return p.name;
    }
  }
  return "other";
});

/* ---------------- lifecycle ---------------- */
onMounted(() => {
  initHiprint();
  modeList.value = providers.map((e) => ({ name: e.name, value: e.value }));
  _initMode();
});

/* ---------------- methods ---------------- */
function changeMode() {
  if (hiprintTemplate) {
    const currentJson = hiprintTemplate.getJson();
    if (Object.keys(currentJson).length) {
      templateHistory[mode.value] = currentJson; // 缓存当前模板
      // Modal.confirm({
      //   title: "切换模式将保存当前模板到历史，是否继续？",
      //   onOk() {
      //     _initMode();
      //   },
      // });
      return;
    }
  }
  _initMode();
}

function _initMode() {
  const provider = providers[mode.value];
  hiprint.init({ providers: [provider.f] });

  const $ = (window as any).$;
  $(".hiprintEpContainer").empty();
  hiprint.PrintElementTypeManager.build(".hiprintEpContainer", provider.value);

  $("#hiprint-printTemplate").empty();

  hiprintTemplate = new hiprint.PrintTemplate({
    template: {},
    dataMode: 1,
    history: true,
    settingContainer: "#PrintElementOptionSetting",
  });

  hiprintTemplate.design("#hiprint-printTemplate");

  // 恢复历史模板
  if (templateHistory[mode.value]) {
    hiprintTemplate.load(templateHistory[mode.value]);
  }

  scaleValue.value = hiprintTemplate.editingPanel?.scale || 1;
}

function setPaper(paper: { name: string; width: number; height: number }) {
  curPaper.width = paper.width;
  curPaper.height = paper.height;
  hiprintTemplate?.setPaper(paper.width, paper.height);
}

function changeScale(increase: boolean) {
  if (!hiprintTemplate) return;
  let target = scaleValue.value + (increase ? 0.1 : -0.1);
  target = Math.max(0.5, Math.min(5, target));

  // 缓动动画
  const step = (target - scaleValue.value) / 5;
  let count = 0;
  const anim = setInterval(() => {
    if (count >= 5) {
      clearInterval(anim);
      scaleValue.value = target;
      hiprintTemplate.zoom(scaleValue.value, true);
      return;
    }
    scaleValue.value += step;
    hiprintTemplate.zoom(scaleValue.value, true);
    count++;
  }, 30);
}

function rotatePaper() {
  if (!hiprintTemplate) return;
  hiprintTemplate.rotatePaper();
}

function preView() {
  if (!previewRef.value || !hiprintTemplate) return;
  previewRef.value.show(hiprintTemplate, printData, curPaper.width);
}

function save() {
  if (!hiprintTemplate) return;
  const json = hiprintTemplate.getJson();
  localStorage.setItem("COST_BASIS_TEMPLATE", JSON.stringify(json));
  templateHistory[mode.value] = json; // 同步历史缓存
  message.success("模板已保存");
}

function clearPaper() {
  hiprintTemplate?.clear();
}
</script>

<style scoped>
.hiprint-printTemplate {
  min-height: 600px;
  overflow: auto;
}

.full-modal :deep(.ant-modal) {
  max-width: 100%;
  top: 0;
  padding-bottom: 0;
  margin: 0;
}
.ant-modal-content {
  display: flex;
  flex-direction: column;
  height: calc(100vh);
}
.ant-modal-body {
  flex: 1;
}
</style>
