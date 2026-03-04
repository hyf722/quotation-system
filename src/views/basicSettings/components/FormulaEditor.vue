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

      <!-- 公式显示框 -->
      <a-input
        :value="displayFormula"
        :placeholder="placeholder"
        readonly
        size="large"
        class="formula-input"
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
      <div
        v-if="showResult && calculationResult !== null"
        class="formula-result"
      >
        <a-alert type="success" show-icon>
          <template #message>
            <span class="font-semibold"
              >计算结果: {{ calculationResult.toFixed(2) }}</span
            >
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
        <div>Token 历史: {{ tokenHistory.length }} 个</div>
        <div v-if="calculationResult !== null">
          当前结果: {{ calculationResult }}
        </div>
        <div class="mt-2">
          <strong>参数绑定值:</strong>
          <div v-for="param in parameters" :key="param.value" class="text-xs">
            {{ param.label }}({{ param.fieldId || param.value }}):
            {{ param.bindValue ?? "未设置" }}
          </div>
        </div>
      </div>

      <!-- 参数选择 -->
      <div v-if="parameters.length > 0" class="formula-section">
        <div class="section-title">参数</div>
        <div class="section-content">
          <a-tag
            v-for="param in parameters"
            :key="param.value"
            color="processing"
            class="formula-tag"
            @click="addToFormula(param)"
          >
            {{ param.label }}
          </a-tag>
        </div>
      </div>

      <!-- 函数选择 -->
      <div class="formula-section">
        <div class="section-title">函数</div>
        <div class="section-content">
          <a-tooltip
            v-for="func in functionOptions"
            :key="func.value"
            :title="func.description"
          >
            <a-tag
              :color="func.color"
              class="formula-tag"
              @click="addToFormula(func)"
            >
              {{ func.label }}
            </a-tag>
          </a-tooltip>
        </div>
      </div>

      <!-- 运算符 -->
      <div class="formula-section">
        <div class="section-title">运算符</div>
        <div class="section-content">
          <a-tag
            v-for="op in operatorOptions"
            :key="op.value"
            :color="op.color"
            class="formula-tag"
            @click="addToFormula(op)"
          >
            {{ op.label }}
          </a-tag>
        </div>
      </div>

      <!-- 常用数值 -->
      <div class="formula-section">
        <div class="section-title">常用数值</div>
        <div class="section-content">
          <a-tag
            v-for="num in numberOptions"
            :key="num.value"
            color="cyan"
            class="formula-tag"
            @click="addToFormula(num)"
          >
            {{ num.label }}
          </a-tag>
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
        <a-input
          :value="displayFormula"
          :placeholder="placeholder"
          readonly
          size="large"
        />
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

/** 函数选项 */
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
  {
    label: "平方根",
    value: "SQRT",
    color: "geekblue",
    description: "计算平方根，如 SQRT(16) = 4",
  },
  {
    label: "幂运算",
    value: "POW",
    color: "geekblue",
    description: "幂运算，如 POW(2,3) = 8",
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

// ==================== Methods ====================

/**
 * 添加到公式（记录完整的 token）
 */
function addToFormula(item: FormulaItem) {
  if (props.disabled) return;

  const realValue = item.fieldId || item.value;
  const displayLabel = item.label;

  // 如果是函数，自动添加括号
  const isFunction = ["CEIL", "FLOOR", "ROUND", "ABS", "SQRT", "POW"].includes(
    item.value,
  );

  let token: FormulaToken;

  if (isFunction) {
    token = {
      display: `${displayLabel}(`,
      real: `${realValue}(`,
    };
  } else {
    token = {
      display: displayLabel,
      real: realValue,
    };
  }

  // 添加到历史记录
  tokenHistory.value.push(token);

  // 重建公式
  rebuildFormula();

  formulaError.value = "";
  formulaValid.value = false;
  calculationResult.value = null;
}

/**
 * 回退（删除最后一个 token）
 */
function removeLastToken() {
  if (props.disabled || tokenHistory.value.length === 0) return;

  // 删除最后一个 token
  tokenHistory.value.pop();

  // 重建公式
  rebuildFormula();

  formulaError.value = "";
  formulaValid.value = false;
  calculationResult.value = null;
}

/**
 * 根据 token 历史重建公式
 */
function rebuildFormula() {
  displayFormula.value = tokenHistory.value.map((t) => t.display).join("");
  realFormula.value = tokenHistory.value.map((t) => t.real).join("");
  updateFormula();
}

/**
 * 清空公式
 */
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
 * 验证公式（使用绑定值计算）
 */
function validateFormula() {
  const formula = realFormula.value;

  if (!formula) {
    formulaError.value = "公式不能为空";
    formulaValid.value = false;
    calculationResult.value = null;
    emit("validate", false, "公式不能为空");
    return false;
  }

  // 检查括号匹配
  let brackets = 0;
  for (const char of formula) {
    if (char === "(") brackets++;
    if (char === ")") brackets--;
    if (brackets < 0) {
      formulaError.value = "括号不匹配";
      formulaValid.value = false;
      calculationResult.value = null;
      emit("validate", false, "括号不匹配");
      return false;
    }
  }

  if (brackets !== 0) {
    formulaError.value = "括号不匹配，请检查是否缺少右括号";
    formulaValid.value = false;
    calculationResult.value = null;
    emit("validate", false, "括号不匹配");
    return false;
  }

  // 使用绑定值计算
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
    formulaError.value = err.message || "公式验证失败";
    formulaValid.value = false;
    calculationResult.value = null;
    emit("validate", false, formulaError.value);
    return false;
  }
}
import { useAdditionalCosts } from "@/hooks/useAdditionalCosts.ts";
/**
 * 使用绑定值计算公式
 */
function calculateWithBindValues(formula: string): {
  success: boolean;
  error?: string;
  result?: number;
} {
  try {
    let calcFormula = formula;
    // 替换参数为绑定值
    parameters.value.forEach((param) => {
      const fieldId = param.fieldId || param.value;
      const bindValue = param.bindValue ?? 0; // 使用绑定值，默认为 0

      // 全局替换该参数
      const regex = new RegExp(`\\b${fieldId}\\b`, "g"); // 加边界
      calcFormula = calcFormula.replace(regex, String(bindValue));
    });
    console.log(formula, parameters.value);

    // 替换函数为 JavaScript 函数
    calcFormula = calcFormula
      .replace(/CEIL\(/g, "Math.ceil(")
      .replace(/FLOOR\(/g, "Math.floor(")
      .replace(/ROUND\(/g, "Math.round(")
      .replace(/ABS\(/g, "Math.abs(")
      .replace(/SQRT\(/g, "Math.sqrt(")
      .replace(/POW\(/g, "Math.pow(");

    console.log("📊 计算公式:", calcFormula);

    // 计算结果
    const result = eval(calcFormula);

    if (typeof result !== "number" || isNaN(result) || !isFinite(result)) {
      return { success: false, error: "计算结果无效" };
    }
    const { totalAdditionalCosts } = useAdditionalCosts(parameters.value);

    return { success: true, result: result + totalAdditionalCosts.value };
  } catch (err: any) {
    console.error("计算错误:", err);
    return { success: false, error: err.message };
  }
}

/**
 * 更新公式（触发事件）
 */
function updateFormula() {
  emit("update:modelValue", displayFormula.value);
  emit("update:realValue", realFormula.value);
  emit("change", displayFormula.value, realFormula.value);
}

/**
 * 从现有公式解析 token（用于初始化）
 */
function parseFormula(display: string, real: string) {
  if (!display || !real) {
    tokenHistory.value = [];
    return;
  }

  console.log("🔍 开始解析公式");
  console.log("显示公式:", display);
  console.log("实际公式:", real);

  const tokens: FormulaToken[] = [];
  let displayIndex = 0;
  let realIndex = 0;

  // 按长度降序排序（优先匹配长名称）
  const sortedParams = [...parameters.value].sort((a, b) => {
    const aReal = a.fieldId || a.value;
    const bReal = b.fieldId || b.value;
    return bReal.length - aReal.length;
  });

  const sortedFunctions = [...functionOptions.value].sort((a, b) => {
    return b.label.length - a.label.length;
  });

  let parseError = false;

  while (displayIndex < display.length && realIndex < real.length) {
    let matched = false;

    // 1. 检查函数
    for (const func of sortedFunctions) {
      const funcDisplay = func.label + "(";
      const funcReal = func.value + "(";

      if (
        display.substring(displayIndex).startsWith(funcDisplay) &&
        real.substring(realIndex).startsWith(funcReal)
      ) {
        tokens.push({
          display: funcDisplay,
          real: funcReal,
        });
        displayIndex += funcDisplay.length;
        realIndex += funcReal.length;
        matched = true;
        console.log("✅ 匹配函数:", funcDisplay);
        break;
      }
    }

    if (matched) continue;

    // 2. 检查参数
    for (const param of sortedParams) {
      const paramDisplay = param.label;
      const paramReal = param.fieldId || param.value;

      if (
        display.substring(displayIndex).startsWith(paramDisplay) &&
        real.substring(realIndex).startsWith(paramReal)
      ) {
        tokens.push({
          display: paramDisplay,
          real: paramReal,
        });
        displayIndex += paramDisplay.length;
        realIndex += paramReal.length;
        matched = true;
        console.log("✅ 匹配参数:", paramDisplay, "->", paramReal);
        break;
      }
    }

    if (matched) continue;

    // 3. 检查运算符和数字
    const currentDisplayChar = display[displayIndex];
    const currentRealChar = real[realIndex];

    // 特殊字符映射
    const charMap: Record<string, string> = {
      "×": "*",
      "÷": "/",
    };

    if (currentDisplayChar === currentRealChar) {
      // 直接匹配
      tokens.push({
        display: currentDisplayChar,
        real: currentRealChar,
      });
      displayIndex++;
      realIndex++;
      console.log("✅ 匹配字符:", currentDisplayChar);
    } else if (charMap[currentDisplayChar] === currentRealChar) {
      // 映射匹配
      tokens.push({
        display: currentDisplayChar,
        real: currentRealChar,
      });
      displayIndex++;
      realIndex++;
      console.log(
        "✅ 匹配映射字符:",
        currentDisplayChar,
        "->",
        currentRealChar,
      );
    } else {
      // 无法匹配
      console.error("❌ 无法匹配字符:", {
        displayChar: currentDisplayChar,
        realChar: currentRealChar,
        displayIndex,
        realIndex,
        displayContext: display.substring(
          Math.max(0, displayIndex - 5),
          displayIndex + 5,
        ),
        realContext: real.substring(Math.max(0, realIndex - 5), realIndex + 5),
      });
      parseError = true;
      break;
    }
  }

  // 验证解析结果
  if (
    !parseError &&
    displayIndex === display.length &&
    realIndex === real.length
  ) {
    const rebuiltDisplay = tokens.map((t) => t.display).join("");
    const rebuiltReal = tokens.map((t) => t.real).join("");

    if (rebuiltDisplay === display && rebuiltReal === real) {
      tokenHistory.value = tokens;
      console.log("✅ 解析成功!");
      console.log("Token 数量:", tokens.length);
      return true;
    } else {
      console.error("❌ 解析结果验证失败");
      console.error("期望显示:", display);
      console.error("实际显示:", rebuiltDisplay);
      console.error("期望实际:", real);
      console.error("实际实际:", rebuiltReal);
      parseError = true;
    }
  }

  // 解析失败
  if (
    parseError ||
    displayIndex !== display.length ||
    realIndex !== real.length
  ) {
    console.error("❌ 解析失败，清空 token 历史");
    tokenHistory.value = [];
    // message.warning("公式解析失败，请重新配置公式", 3);
    return false;
  }

  return true;
}

// ==================== Watchers ====================

// 监听外部变化（初始化）
watch(
  [() => props.modelValue, () => props.realValue],
  ([newDisplay, newReal]) => {
    if (newDisplay !== displayFormula.value || newReal !== realFormula.value) {
      displayFormula.value = newDisplay;
      realFormula.value = newReal;

      // 解析现有公式为 tokens
      parseFormula(newDisplay, newReal);
    }
  },
  { immediate: true },
);

// 监听参数值变化，自动重新计算
watch(
  () => props.parameters,
  () => {
    if (formulaValid.value && realFormula.value) {
      // 参数值变化时，自动重新计算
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
  margin-bottom: 8px;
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
