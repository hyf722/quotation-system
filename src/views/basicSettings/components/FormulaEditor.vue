<template>
  <div>
    <section class="formula-editor" v-if="showView">
      <!-- 标题和操作按钮 -->
      <div class="formula-header">
        <h4 class="formula-title">{{ title }}</h4>
        <a-space size="small">
          <a-button
            size="small"
            type="primary"
            ghost
            @click="validateFormula"
            v-if="showHelp"
          >
            <CheckOutlined /> 验证公式
          </a-button>
          <a-button size="small" @click="removeLastToken">
            <RollbackOutlined /> 回退
          </a-button>
          <a-button size="small" danger @click="clearFormula">
            <DeleteOutlined /> 清空
          </a-button>
        </a-space>
      </div>

      <!-- 公式输入框：可直接编辑 -->
      <a-input
        v-model:value="displayFormula"
        :placeholder="placeholder"
        :readonly="disabled"
        size="large"
        class="formula-input"
        @input="onDisplayInput"
        @blur="onDisplayBlur"
        @compositionstart="isComposing = true"
        @compositionend="onCompositionEnd"
      >
        <template #suffix>
          <a-tooltip v-if="formulaError" title="公式错误">
            <ExclamationCircleOutlined class="text-red-500" />
          </a-tooltip>
          <a-tooltip v-else-if="formulaValid" title="公式有效">
            <CheckCircleOutlined class="text-green-500" />
          </a-tooltip>
        </template>
      </a-input>

      <!-- 计算结果显示 -->
      <div v-if="showResult && calculationResult !== null" class="formula-result">
        <a-alert type="success" show-icon>
          <template #message>
            <span class="font-semibold">计算结果: {{ calculationResult.toFixed(4) }}</span>
          </template>
        </a-alert>
      </div>

      <!-- 错误提示 -->
      <a-alert
        v-if="formulaError"
        :message="formulaError"
        type="error"
        show-icon
        closable
        class="formula-error"
        @close="formulaError = ''"
      />
      <!-- 实际表达式（调试用） -->
      <div v-if="showDebug" class="formula-debug">
        <div>实际公式: {{ realFormula || "空" }}</div>
        <div>显示公式: {{ displayFormula || "空" }}</div>
        <div>Token 历史: {{ tokenHistory.length }} 个</div>
        <div v-if="calculationResult !== null">当前结果: {{ calculationResult }}</div>
        <div class="mt-2">
          <strong>参数绑定值:</strong>
          <div v-for="param in parameters" :key="param.value" class="text-xs">
            {{ param.label }}({{ param.fieldId || param.value }}):
            {{ param.bindValue ?? "未设置" }}
          </div>
        </div>
      </div>

      <!-- 使用说明 -->
      <a-alert v-if="showHelp" class="formula-help" type="info" show-icon>
        <template #message>
          <div class="help-content">
            <div class="help-title">使用说明：</div>
            <ul class="help-list">
              <li>向上取整: CEIL(3.2) = 4，向上取整到整数</li>
              <li>向下取整: FLOOR(3.8) = 3，向下取整到整数</li>
              <li>四舍五入: ROUND(3.5) = 4，四舍五入到整数</li>
              <li>示例公式: 向上取整((参数A + 参数B) ÷ 100) × 10</li>
            </ul>
          </div>
        </template>
      </a-alert>
    </section>

    <section class="formula-editor" v-else>
      <div class="formula-input">
        <a-input :value="displayFormula" :placeholder="placeholder" readonly size="large" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { message } from "ant-design-vue";
import {
  CheckOutlined,
  RollbackOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons-vue";
import { useAdditionalCosts } from "@/hooks/useAdditionalCosts.ts";

// ==================== Types ====================
interface FormulaItem {
  label: string;
  value: string;
  fieldId?: string;
  color?: string;
  description?: string;
  bindValue?: number; // 绑定的实际值
}

interface FormulaToken {
  display: string; // 显示的文本
  real: string; // 实际的值
}

// ==================== Props ====================
interface Props {
  /** 标题 */
  title?: string;
  /** 占位符 */
  placeholder?: string;
  /** 参数列表 */
  parameters?: FormulaItem[];
  /** 显示公式（用于回显） */
  modelValue?: string;
  /** 实际公式（用于计算） */
  realValue?: string;
  /** 是否显示帮助信息 */
  showHelp?: boolean;
  /** 是否显示调试信息 */
  showDebug?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否显示计算结果 */
  showResult?: boolean;
  /** 显示参数选项 */
  showView?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  title: "计算公式配置",
  placeholder: "请输入计算公式，如：参数A + 参数B * 2",
  parameters: () => [],
  modelValue: "",
  realValue: "",
  showHelp: true,
  showDebug: false,
  disabled: false,
  showResult: true,
  showView: true,
});

// ==================== Emits ====================
const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "update:realValue", value: string): void;
  (e: "change", displayFormula: string, realFormula: string): void;
  (e: "validate", isValid: boolean, error?: string, result?: number): void;
}>();

// ==================== Refs ====================
const displayFormula = ref("");
const realFormula = ref("");
const formulaError = ref("");
const formulaValid = ref(false);
const tokenHistory = ref<FormulaToken[]>([]);
const calculationResult = ref<number | null>(null);

const isComposing = ref(false);

// ==================== Computed ====================

/** 去重后的参数列表 */
const parameters = computed(() => {
  const uniqueParams = new Map();
  props.parameters.forEach((item) => {
    if (!uniqueParams.has(item.value)) {
      uniqueParams.set(item.value, item);
    }
  });
  return Array.from(uniqueParams.values());
});

/** 函数选项（仅要求支持：CEIL/FLOOR/ROUND/ABS；大小写不敏感） */
const functionOptions = computed<FormulaItem[]>(() => [
  {
    label: "向上取整",
    value: "CEIL",
    color: "magenta",
    description: "向上取整到整数，如 CEIL(3.2) = 4",
  },
  {
    label: "向下取整",
    value: "FLOOR",
    color: "magenta",
    description: "向下取整到整数，如 FLOOR(3.8) = 3",
  },
  {
    label: "四舍五入",
    value: "ROUND",
    color: "magenta",
    description: "四舍五入到整数，如 ROUND(3.5) = 4",
  },
  {
    label: "绝对值",
    value: "ABS",
    color: "geekblue",
    description: "取绝对值，如 ABS(-5) = 5",
  },
]);

/** 运算符选项 */
const operatorOptions = computed<FormulaItem[]>(() => [
  { label: "(", value: "(", color: "purple" },
  { label: ")", value: ")", color: "purple" },
  { label: "+", value: "+", color: "green" },
  { label: "-", value: "-", color: "orange" },
  { label: "×", value: "*", color: "red" },
  { label: "÷", value: "/", color: "volcano" },
]);

/** 常用数值选项 */
const numberOptions = computed<FormulaItem[]>(() => [
  { label: "2", value: "2" },
  { label: "10", value: "10" },
  { label: "100", value: "100" },
  { label: "1000", value: "1000" },
  { label: "3.14", value: "3.14" },
  { label: "÷10", value: "/10" },
  { label: "÷100", value: "/100" },
  { label: "÷1000", value: "/1000" },
  { label: "÷1000000", value: "/1000000" },
]);

// ==================== helpers ====================

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isFunctionValue(v: string) {
  return ["CEIL", "FLOOR", "ROUND", "ABS"].includes(v.toUpperCase());
}

/**
 * 自定义 token 匹配（支持 fieldId/value 含 '.' '-' 等）
 * 边界规则：token 左右不能是 [0-9A-Za-z_中文.-]
 */
function makeTokenRegex(token: string) {
  const escaped = escapeRegExp(token);
  return new RegExp(
    `(^|[^0-9A-Za-z_\\u4e00-\\u9fa5.\\-])(${escaped})(?=[^0-9A-Za-z_\\u4e00-\\u9fa5.\\-]|$)`,
    "g",
  );
}

/** eval/计算错误转中文 */
function toZhEvalError(err: any) {
  const msg = String(err?.message || err || "");

  if (/Unexpected token/i.test(msg)) return "公式包含非法字符或运算符位置不正确";
  if (/Unexpected end of input/i.test(msg)) return "公式不完整，可能缺少右括号或数字";
  if (/Invalid or unexpected token/i.test(msg)) return "公式包含不可识别字符（请检查中文符号/空格）";

  if (/is not defined/i.test(msg)) {
    const m = msg.match(/(.+?) is not defined/i);
    const name = m?.[1]?.trim();
    return name ? `参数或函数“${name}”未定义（请从参数列表选择或检查拼写）` : "存在未定义的参数或函数";
  }

  if (/is not a function/i.test(msg)) return "函数调用格式错误（请检查是否漏了括号或函数名不支持）";
  if (/Infinity/i.test(msg)) return "计算结果无穷大（可能出现除以 0）";

  return "公式格式错误，请检查运算符、括号和参数是否正确";
}

/** 预校验：给出中文错误（更友好） */
function preValidateFormula(formula: string): { ok: boolean; error?: string } {
  const f = (formula || "").trim();
  if (!f) return { ok: false, error: "公式不能为空" };

  // 允许: 数字/字母/下划线/中文/点/横杠/空格/()+-*/逗号
  if (/[^0-9a-zA-Z_\u4e00-\u9fa5\.\-\s\+\-\*\/\(\),]/.test(f)) {
    return {
      ok: false,
      error: "公式包含非法字符（仅支持数字、运算符、括号、逗号、参数名与函数名）",
    };
  }

  // 括号匹配
  let brackets = 0;
  for (const ch of f) {
    if (ch === "(") brackets++;
    if (ch === ")") brackets--;
    if (brackets < 0) return { ok: false, error: "括号不匹配：右括号数量过多" };
  }
  if (brackets !== 0) return { ok: false, error: "括号不匹配：请检查是否缺少右括号" };

  // 不支持的函数名检测：出现 xxx( 但不是白名单
  const callNames = [...f.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)].map((x) => x[1]);
  const allowFuncs = new Set(["CEIL", "FLOOR", "ROUND", "ABS"]);
  for (const name of callNames) {
    if (!allowFuncs.has(name.toUpperCase())) {
      return { ok: false, error: `不支持的函数：${name}（仅支持 CEIL/FLOOR/ROUND/ABS）` };
    }
  }

  // 明显除 0（友好提示，非完整解析）
  if (/\/\s*\(?\s*0+(\.0+)?\s*\)?/.test(f)) {
    return { ok: false, error: "公式存在除以 0 的情况，请修改" };
  }

  return { ok: true };
}

/** display -> real */
function displayToReal(display: string): string {
  if (!display) return "";

  let s = display;

  // 运算符映射
  s = s.replace(/×/g, "*").replace(/÷/g, "/");

  // 函数名归一化
  s = s
    .replace(/\bceil\s*\(/gi, "CEIL(")
    .replace(/\bfloor\s*\(/gi, "FLOOR(")
    .replace(/\bround\s*\(/gi, "ROUND(")
    .replace(/\babs\s*\(/gi, "ABS(");

  // 参数 label -> fieldId/value（按长度降序避免短名误替换）
  const sortedParamsByLabel = [...parameters.value].sort((a, b) => b.label.length - a.label.length);

  for (const p of sortedParamsByLabel) {
    const realKey = p.fieldId || p.value;
    const re = makeTokenRegex(p.label);
    s = s.replace(re, (_m, g1) => `${g1}${realKey}`);
  }

  return s;
}

/** real -> display */
function realToDisplay(real: string): string {
  if (!real) return "";
  let s = real;

  const sortedParamsByReal = [...parameters.value].sort((a, b) => {
    const ar = a.fieldId || a.value;
    const br = b.fieldId || b.value;
    return br.length - ar.length;
  });

  for (const p of sortedParamsByReal) {
    const realKey = p.fieldId || p.value;
    const re = makeTokenRegex(realKey);
    s = s.replace(re, (_m, g1) => `${g1}${p.label}`);
  }

  s = s.replace(/\*/g, "×").replace(/\//g, "÷");
  return s;
}

/**
 * 把“整段输入”作为一个 token 保存，确保回退/清空仍然可用
 */
function pushSnapshotToken() {
  tokenHistory.value.push({
    display: displayFormula.value,
    real: realFormula.value,
  });
}

/** 输入时：同步 realFormula & 触发 update/change，但不做 validate */
function onDisplayInput() {
  if (props.disabled) return;
  if (isComposing.value) return;

  realFormula.value = displayToReal(displayFormula.value);

  formulaError.value = "";
  formulaValid.value = false;
  calculationResult.value = null;

  updateFormula();
}

/** 失焦时：保存一次快照到 tokenHistory（用于回退） */
function onDisplayBlur() {
  if (props.disabled) return;
  if (!displayFormula.value && !realFormula.value) return;

  const last = tokenHistory.value[tokenHistory.value.length - 1];
  if (last?.display === displayFormula.value && last?.real === realFormula.value) return;

  pushSnapshotToken();
}

/** 中文输入法结束时触发一次同步 */
function onCompositionEnd() {
  isComposing.value = false;
  onDisplayInput();
}

// ==================== Methods ====================

function addToFormula(item: FormulaItem) {
  if (props.disabled) return;

  const realValue = item.fieldId || item.value;
  const displayLabel = item.label;

  const isFunc = isFunctionValue(item.value);

  const token: FormulaToken = isFunc
    ? { display: `${displayLabel}(`, real: `${item.value.toUpperCase()}(` }
    : { display: displayLabel, real: realValue };

  // 插入前快照
  if (displayFormula.value || realFormula.value) {
    const last = tokenHistory.value[tokenHistory.value.length - 1];
    if (!last || last.display !== displayFormula.value || last.real !== realFormula.value) {
      tokenHistory.value.push({
        display: displayFormula.value,
        real: realFormula.value,
      });
    }
  }

  // 追加插入（末尾）
  displayFormula.value = (displayFormula.value || "") + token.display;
  realFormula.value = displayToReal(displayFormula.value);

  // 插入后快照
  tokenHistory.value.push({
    display: displayFormula.value,
    real: realFormula.value,
  });

  formulaError.value = "";
  formulaValid.value = false;
  calculationResult.value = null;
  updateFormula();
}

function removeLastToken() {
  if (props.disabled || tokenHistory.value.length === 0) return;

  tokenHistory.value.pop();
  const prev = tokenHistory.value[tokenHistory.value.length - 1];

  if (!prev) {
    displayFormula.value = "";
    realFormula.value = "";
  } else {
    displayFormula.value = prev.display;
    realFormula.value = prev.real;
  }

  formulaError.value = "";
  formulaValid.value = false;
  calculationResult.value = null;
  updateFormula();
}

function clearFormula() {
  if (props.disabled) return;

  displayFormula.value = "";
  realFormula.value = "";
  tokenHistory.value = [];
  formulaError.value = "";
  formulaValid.value = false;
  calculationResult.value = null;
  updateFormula();
}

/**
 * 验证公式（中文错误提示）
 */
function validateFormula() {
  const formula = realFormula.value;

  const pre = preValidateFormula(formula);
  if (!pre.ok) {
    formulaError.value = pre.error || "公式格式错误";
    formulaValid.value = false;
    calculationResult.value = null;
    emit("validate", false, formulaError.value);
    return false;
  }

  try {
    const testResult = calculateWithBindValues(formula);

    if (!testResult.success) {
      formulaError.value = testResult.error || "公式格式错误";
      formulaValid.value = false;
      calculationResult.value = null;
      emit("validate", false, formulaError.value);
      return false;
    }

    formulaError.value = "";
    formulaValid.value = true;
    calculationResult.value = testResult.result!;

    message.success(`公式验证通过，计算结果: ${testResult.result?.toFixed(2)}`);
    emit("validate", true, undefined, testResult.result);
    return true;
  } catch (err: any) {
    formulaError.value = toZhEvalError(err);
    formulaValid.value = false;
    calculationResult.value = null;
    emit("validate", false, formulaError.value);
    return false;
  }
}

function calculateWithBindValues(formula: string): {
  success: boolean;
  error?: string;
  result?: number;
} {
  try {
    let calcFormula = formula;

    // 替换参数为绑定值（支持 '.' '-'）
    parameters.value.forEach((param) => {
      const fieldId = param.fieldId || param.value;
      const bindValue = param.bindValue ?? 0;

      const re = makeTokenRegex(fieldId);
      calcFormula = calcFormula.replace(re, (_m, g1) => `${g1}${String(bindValue)}`);
    });

    // 替换函数为 JS Math（大小写不敏感）
    calcFormula = calcFormula
      .replace(/\bCEIL\s*\(/gi, "Math.ceil(")
      .replace(/\bFLOOR\s*\(/gi, "Math.floor(")
      .replace(/\bROUND\s*\(/gi, "Math.round(")
      .replace(/\bABS\s*\(/gi, "Math.abs(");

    console.log("📊 计算公式:", calcFormula);

    // eslint-disable-next-line no-eval
    const result = eval(calcFormula);

    if (typeof result !== "number" || isNaN(result) || !isFinite(result)) {
      return { success: false, error: "计算结果无效（请检查是否除以 0 或公式不正确）" };
    }

    const { totalAdditionalCosts } = useAdditionalCosts(parameters.value);
    return { success: true, result: result + totalAdditionalCosts.value };
  } catch (err: any) {
    console.error("计算错误:", err);
    return { success: false, error: toZhEvalError(err) };
  }
}

function updateFormula() {
  emit("update:modelValue", displayFormula.value);
  emit("update:realValue", realFormula.value);
  emit("change", displayFormula.value, realFormula.value);
}

function initFromProps(display: string, real: string) {
  if (display) {
    displayFormula.value = display;
    realFormula.value = displayToReal(displayFormula.value);
  } else if (real) {
    realFormula.value = real;
    displayFormula.value = realToDisplay(realFormula.value);
  } else {
    displayFormula.value = "";
    realFormula.value = "";
  }

  tokenHistory.value = [];
  if (displayFormula.value || realFormula.value) {
    tokenHistory.value.push({
      display: displayFormula.value,
      real: realFormula.value,
    });
  }
}

// ==================== Watchers ====================

watch(
  [() => props.modelValue, () => props.realValue],
  ([newDisplay, newReal]) => {
    if (newDisplay !== displayFormula.value || newReal !== realFormula.value) {
      initFromProps(newDisplay, newReal);
    }
  },
  { immediate: true },
);

watch(
  () => props.parameters,
  () => {
    if (formulaValid.value && realFormula.value) {
      const result = calculateWithBindValues(realFormula.value);
      if (result.success) {
        calculationResult.value = result.result!;
      }
    }
  },
  { deep: true },
);

// ==================== Expose ====================
defineExpose({
  validate: validateFormula,
  clear: clearFormula,
  calculate: () => calculateWithBindValues(realFormula.value),
  getDisplayFormula: () => displayFormula.value,
  getRealFormula: () => realFormula.value,
  getTokenHistory: () => tokenHistory.value,
  getResult: () => calculationResult.value,
});
</script>

<style scoped>
.formula-editor {
  background: #f0f5ff;
  padding: 24px;
  border-radius: 8px;
  border: 1px solid #d6e4ff;
}

.formula-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.formula-title {
  font-weight: bold;
  font-size: 16px;
  margin: 0;
  color: #1890ff;
}

.formula-input {
  margin-bottom: 8px;
}

.formula-input :deep(.ant-input) {
  font-family: "Courier New", monospace;
  font-size: 15px;
  font-weight: 500;
  color: #1890ff;
  background: #fff;
}

.formula-result {
  margin-top: 8px;
  margin-bottom: 8px;
}

.formula-result :deep(.ant-alert-message) {
  color: #52c41a;
  font-size: 16px;
}

.formula-error {
  margin-bottom:  8px;
}

.formula-debug {
  font-size: 12px;
  color: #999;
  margin-bottom: 16px;
  padding: 8px;
  background: #fafafa;
  border-radius: 4px;
  font-family: monospace;
}

.formula-section {
  margin-top: 16px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #595959;
  margin-bottom: 8px;
}

.section-content {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.formula-tag {
  cursor: pointer;
  user-select: none;
  transition: all 0.2s;
}

.formula-tag:hover {
  opacity: 0.8;
  transform: translateY(-1px);
}

.formula-tag:active {
  transform: translateY(0);
}

.empty-hint {
  color: #999;
  font-size: 13px;
}

.formula-help {
  margin-top: 16px;
}

.help-content {
  font-size: 12px;
}

.help-title {
  font-weight: 600;
  margin-bottom: 4px;
}

.help-list {
  list-style: disc;
  list-style-position: inside;
  margin: 0;
  padding: 0;
}

.help-list li {
  line-height: 1.8;
}
</style>