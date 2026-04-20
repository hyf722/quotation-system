<template>
  <div>
    <section class="formula-editor" v-if="showView">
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

      <!-- 输入框 + overlay 高亮 -->
      <div class="formula-input" style="position: relative">
        <div
          v-if="showErrorHighlight && highlightText"
          aria-hidden="true"
          style="
            position: absolute;
            inset: 0;
            z-index: 1;
            pointer-events: none;
            white-space: pre-wrap;
            word-break: break-all;
            overflow: hidden;
          "
        >
        <div
          style="
            padding: 0 11px;
            line-height: 40px;
            font-family: 'Courier New', monospace;
            font-size: 15px;
            font-weight: 500;
          "
          v-html="highlightText"
        ></div>
        </div>

        <a-input
          v-model:value="displayFormula"
          :placeholder="placeholder"
          :readonly="disabled"
          size="large"
          class="formula-input"
          :style="highlightInputStyle"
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
      </div>

      <div
        v-if="showResult && calculationResult !== null"
        class="formula-result"
      >
        <a-alert type="success" show-icon>
          <template #message>
            <span class="font-semibold"
              >计算结果: {{ calculationResult.toFixed(10) }}</span
            >
          </template>
        </a-alert>
      </div>

      <a-alert
        v-if="formulaError"
        :message="formulaError"
        type="error"
        show-icon
        closable
        class="formula-error"
        @close="formulaError = ''"
      />

      <div v-if="showDebug" class="formula-debug">
        <div>实际公式: {{ realFormula || "空" }}</div>
        <div>显示公式: {{ displayFormula || "空" }}</div>
        <div>Token 历史: {{ tokenHistory.length }} 个</div>
        <div v-if="calculationResult !== null">
          当前结果: {{ calculationResult }}
        </div>
      </div>

      <a-alert v-if="showHelp" class="formula-help" type="info" show-icon>
        <template #message>
          <div class="help-content">
            <div class="help-title">使用说明：</div>
            <ul class="help-list">
              <li>向上取整: CEIL(3.2) = 4，向上取整到整数</li>
              <li>向下取整: FLOOR(3.8) = 3，向下取整到整数</li>
              <li>四舍五入: ROUND(3.14159, 2) = 3.14，保留2位小数</li>
              <li>示例公式: FLOOR((参数A + 参数B) ÷ 100) × 10</li>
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
import { ref, computed, watch, onBeforeUnmount } from "vue";
import { message } from "ant-design-vue";
import {
  CheckOutlined,
  RollbackOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons-vue";
import { useAdditionalCosts } from "@/hooks/useAdditionalCosts.ts";

interface FormulaItem {
  label: string;
  value: string;
  fieldId?: string;
  bindValue?: number;
}
interface FormulaToken {
  display: string;
  real: string;
}
type HighlightRange = { start: number; end: number; reason?: string };

interface Props {
  title?: string;
  placeholder?: string;
  parameters?: FormulaItem[];
  modelValue?: string;
  realValue?: string;
  showHelp?: boolean;
  showDebug?: boolean;
  disabled?: boolean;
  showResult?: boolean;
  showView?: boolean;
  showErrorHighlight?: boolean;
  autoValidate?: boolean;
  autoValidateDelay?: number;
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
  showErrorHighlight: true,
  autoValidate: true,
  autoValidateDelay: 500,
});

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "update:realValue", value: string): void;
  (e: "change", displayFormula: string, realFormula: string): void;
  (e: "validate", isValid: boolean, error?: string, result?: number): void;
}>();

const displayFormula = ref("");
const realFormula = ref("");
const formulaError = ref("");
const formulaValid = ref(false);
const tokenHistory = ref<FormulaToken[]>([]);
const calculationResult = ref<number | null>(null);
const isComposing = ref(false);

const errorRanges = ref<HighlightRange[]>([]);

const highlightInputStyle = computed(() => {
  if (!props.showErrorHighlight) return {};
  if (!highlightText.value) return {};
  return { color: "transparent", caretColor: "#1890ff" } as any;
});

const highlightText = computed(() => {
  if (!props.showErrorHighlight) return "";
  if (!displayFormula.value) return "";
  if (!errorRanges.value.length) return "";
  return buildHighlightedHtml(displayFormula.value, errorRanges.value);
});

const parameters = computed(() => {
  const uniqueParams = new Map();
  props.parameters.forEach((item) => {
    if (!uniqueParams.has(item.value)) uniqueParams.set(item.value, item);
  });
  return Array.from(uniqueParams.values());
});

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * ✅ 关键修复：不要把 '-' 当作“token 字符”
 * 你原来的 makeTokenRegex 边界里包含了 \\-，这会导致：
 * - 对 token = "厚度"，在 "厚度-xxx" 这种场景里，右侧边界判断失败（因为 '-' 被当成 token 字符）
 * - 在 "-厚度" 某些组合下，也会导致边界不稳定
 *
 * 正确做法：边界字符集里【不���包含 '-'】，让 '-' 成为分隔符，从而 token 能被识别。
 * 同时保留 '.'（常见 fieldId 可能带点）。
 */
function makeTokenRegex(token: string) {
  const escaped = escapeRegExp(token);
  return new RegExp(
    `(^|[^0-9A-Za-z_\\u4e00-\\u9fa5.])(${escaped})(?=[^0-9A-Za-z_\\u4e00-\\u9fa5.]|$)`,
    "g",
  );
}

/** 归一化各种减号/负号字符为半角 '-'（仅用于内部解析） */
function normalizeOperatorsForReplace(s: string) {
  return s
    .replace(/[－–—−]/g, "-")
    .replace(/（/g, "(")
    .replace(/）/g, ")")
    .replace(/，/g, ",")
    .replace(/。/g, ".");
}

function displayToReal(display: string): string {
  if (!display) return "";
  let s = normalizeOperatorsForReplace(display);

  s = s.replace(/×/g, "*").replace(/÷/g, "/");
  s = s
    .replace(/\bceil\s*\(/gi, "CEIL(")
    .replace(/\bfloor\s*\(/gi, "FLOOR(")
    .replace(/\bround\s*\(/gi, "ROUND(")
    .replace(/\babs\s*\(/gi, "ABS(");

  const sortedParamsByLabel = [...parameters.value].sort(
    (a, b) => b.label.length - a.label.length,
  );
  for (const p of sortedParamsByLabel) {
    const realKey = p.fieldId || p.value;
    const re = makeTokenRegex(p.label);
    s = s.replace(re, (_m, g1) => `${g1}${realKey}`);
  }
  return s;
}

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

function buildHighlightedHtml(text: string, ranges: HighlightRange[]) {
  let out = "";
  let cursor = 0;
  const sorted = [...ranges].sort((a, b) => a.start - b.start);

  for (const r of sorted) {
    const start = Math.max(0, Math.min(text.length, r.start));
    const end = Math.max(0, Math.min(text.length, r.end));

    if (start > cursor) {
      out += `<span style="color:#1890ff;">${escapeHtml(text.slice(cursor, start))}</span>`;
    }
    const frag = text.slice(start, end);
    out += `<span style="color:#ff4d4f; font-weight:700;">${escapeHtml(frag)}</span>`;
    cursor = end;
  }

  if (cursor < text.length) {
    out += `<span style="color:#1890ff;">${escapeHtml(text.slice(cursor))}</span>`;
  }

  return out;
}

function mergeRanges(ranges: HighlightRange[]) {
  if (!ranges.length) return [];
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const merged: HighlightRange[] = [];
  for (const r of sorted) {
    const last = merged[merged.length - 1];
    if (!last) merged.push({ ...r });
    else if (r.start <= last.end) last.end = Math.max(last.end, r.end);
    else merged.push({ ...r });
  }
  return merged;
}

function detectIllegalCharRanges(display: string): HighlightRange[] {
  const ranges: HighlightRange[] = [];
  if (!display) return ranges;

  const suspiciousFullWidth = "（）【】｛｝，。＋－";

  for (let i = 0; i < display.length; i++) {
    const ch = display[i];

    const ok =
      /[0-9a-zA-Z_]/.test(ch) ||
      /[\u4e00-\u9fa5]/.test(ch) ||
      /\s/.test(ch) ||
      /[+\-*/().,]/.test(ch) ||
      ch === "×" ||
      ch === "÷" ||
      ch === "－" ||
      ch === "–" ||
      ch === "—" ||
      ch === "−";

    if (!ok) {
      ranges.push({ start: i, end: i + 1, reason: "非法字符" });
      continue;
    }

    if (suspiciousFullWidth.includes(ch)) {
      ranges.push({ start: i, end: i + 1, reason: "中文/全角符号" });
    }
  }

  return ranges;
}

function detectBracketRanges(display: string): HighlightRange[] {
  const ranges: HighlightRange[] = [];
  const stack: number[] = [];
  for (let i = 0; i < display.length; i++) {
    const ch = display[i];
    const isL = ch === "(" || ch === "（";
    const isR = ch === ")" || ch === "）";
    if (isL) stack.push(i);
    if (isR) {
      const last = stack.pop();
      if (last === undefined)
        ranges.push({ start: i, end: i + 1, reason: "多余的右括号" });
    }
  }
  for (const idx of stack)
    ranges.push({ start: idx, end: idx + 1, reason: "缺少右括号" });
  return ranges;
}

function detectUnsupportedFuncRanges(display: string): HighlightRange[] {
  const ranges: HighlightRange[] = [];
  const allowFuncs = ["CEIL", "FLOOR", "ROUND", "ABS"];
  const funcRe = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
  let m: RegExpExecArray | null;
  while ((m = funcRe.exec(display))) {
    const name = m[1];
    if (!allowFuncs.includes(name.toUpperCase())) {
      ranges.push({
        start: m.index,
        end: m.index + name.length,
        reason: "不支持的函数",
      });
    }
  }
  return ranges;
}

function detectBadOperatorRanges(display: string): HighlightRange[] {
  const ranges: HighlightRange[] = [];
  const badOps = ["++", "--", "**", "//"];
  for (const op of badOps) {
    let idx = display.indexOf(op);
    while (idx !== -1) {
      ranges.push({
        start: idx,
        end: idx + op.length,
        reason: "运算符使用不当",
      });
      idx = display.indexOf(op, idx + 1);
    }
  }
  return ranges;
}

function detectErrorRanges(display: string): HighlightRange[] {
  return mergeRanges([
    ...detectIllegalCharRanges(display),
    ...detectBracketRanges(display),
    ...detectUnsupportedFuncRanges(display),
    ...detectBadOperatorRanges(display),
  ]);
}

function findTokenRangesInDisplay(
  display: string,
  token: string,
): HighlightRange[] {
  if (!display || !token) return [];
  const ranges: HighlightRange[] = [];

  if (/[\u4e00-\u9fa5]/.test(token)) {
    let idx = display.indexOf(token);
    while (idx !== -1) {
      ranges.push({
        start: idx,
        end: idx + token.length,
        reason: "未定义参数或函数",
      });
      idx = display.indexOf(token, idx + 1);
    }
    return ranges;
  }

  const re = makeTokenRegex(token);
  let m: RegExpExecArray | null;
  while ((m = re.exec(display))) {
    const left = m[1] || "";
    const tokenText = m[2] || token;
    const start = m.index + left.length;
    const end = start + tokenText.length;
    ranges.push({ start, end, reason: "未定义参数或函数" });
    if (re.lastIndex === m.index) re.lastIndex++;
  }
  return ranges;
}

function preCheckUndefinedTokens(real: string, display: string): string | null {
  if (!real) return null;

  const allowFuncs = new Set(["CEIL", "FLOOR", "ROUND", "ABS"]);
  const allowParams = new Set<string>();
  parameters.value.forEach((p) => {
    allowParams.add(String(p.fieldId || p.value));
    if (p.label) allowParams.add(String(p.label));
  });

  const ignore = new Set(["Math", "NaN", "Infinity"]);
  const re = /\b([A-Za-z_][A-Za-z0-9_\.]*)\b/g;
  let m: RegExpExecArray | null;

  while ((m = re.exec(real))) {
    const name = m[1];
    if (ignore.has(name)) continue;

    const after = real.slice(re.lastIndex).trimStart();
    const isCall = after.startsWith("(");

    if (isCall) {
      if (!allowFuncs.has(name.toUpperCase())) return name;
    } else {
      if (!allowParams.has(name)) return name;
    }
  }

  const chineseTokens = display.match(/[\u4e00-\u9fa5]+/g) || [];
  for (const t of chineseTokens) {
    if (!allowParams.has(t)) return t;
  }

  return null;
}

function toZhEvalError(err: any) {
  const msg = String(err?.message || err || "");

  if (/Unexpected token/i.test(msg))
    return "公式包含非法字符或运算符位置不正确";
  if (/Unexpected end of input/i.test(msg))
    return "公式不完整，可能缺少右括号或数字";
  if (/Invalid or unexpected token/i.test(msg))
    return "公式包含不可识别字符（请检查中文符号/空格）";

  if (/is not defined/i.test(msg)) {
    const m = msg.match(/(.+?) is not defined/i);
    const name = m?.[1]?.trim();
    return name
      ? `参数或函数“${name}”未定义（请从参数列表选择或检查拼写）`
      : "存在未定义的参数或函数";
  }

  if (/is not a function/i.test(msg))
    return "函数调用格式错误（请检查是否漏了括号或函数名不支持）";
  if (/Infinity/i.test(msg)) return "计算结果无穷大（可能出现除以 0）";

  return "公式格式错误，请检查运算符、括号和参数是否正确";
}

function preValidateFormula(formula: string): { ok: boolean; error?: string } {
  const f = (formula || "").trim();
  if (!f) return { ok: false, error: "公式不能为空" };

  if (/[^0-9a-zA-Z_\u4e00-\u9fa5\.\s\+\-\*\/\(\)\?\:\\,]/.test(f)) {
    return {
      ok: false,
      error:
        "公式包含非法字符（仅支持数字、运算符、括号、逗号、参数名与函数名）",
    };
  }

  let brackets = 0;
  for (const ch of f) {
    if (ch === "(") brackets++;
    if (ch === ")") brackets--;
    if (brackets < 0) return { ok: false, error: "括号不匹配：右括号数量过多" };
  }
  if (brackets !== 0)
    return { ok: false, error: "括号不匹配：请检查是否缺少右括号" };

  const callNames = [...f.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)].map(
    (x) => x[1],
  );
  const allowFuncs = new Set(["CEIL", "FLOOR", "ROUND", "ABS"]);
  for (const name of callNames) {
    if (!allowFuncs.has(name.toUpperCase())) {
      return {
        ok: false,
        error: `不支持的函数：${name}（仅支持 CEIL/FLOOR/ROUND/ABS）`,
      };
    }
  }

  if (/\/\s*\(?\s*0+(\.0+)?\s*\)?/.test(f)) {
    return { ok: false, error: "公式存在除以 0 的情况，请修改" };
  }

  return { ok: true };
}

function onDisplayInput() {
  if (props.disabled) return;
  if (isComposing.value) return;

  realFormula.value = displayToReal(displayFormula.value);

  errorRanges.value = detectErrorRanges(displayFormula.value);

  formulaError.value = "";
  formulaValid.value = false;
  calculationResult.value = null;

  updateFormula();
}

function onDisplayBlur() {
  if (props.disabled) return;
  if (!displayFormula.value && !realFormula.value) return;

  const last = tokenHistory.value[tokenHistory.value.length - 1];
  if (
    last?.display === displayFormula.value &&
    last?.real === realFormula.value
  )
    return;

  tokenHistory.value.push({
    display: displayFormula.value,
    real: realFormula.value,
  });
}

function onCompositionEnd() {
  isComposing.value = false;
  onDisplayInput();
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

  errorRanges.value = detectErrorRanges(displayFormula.value);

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

  errorRanges.value = [];
  updateFormula();
}

function calculateWithBindValues(formula: string): {
  success: boolean;
  error?: string;
  result?: number;
} {
  try {
    let calcFormula = formula;

    parameters.value.forEach((param) => {
      const fieldId = param.fieldId || param.value;
      const bindValue = param.bindValue ?? 0;
      const re = makeTokenRegex(fieldId);
      calcFormula = calcFormula.replace(
        re,
        (_m, g1) => `${g1}${String(bindValue)}`,
      );
    });

    calcFormula = calcFormula
      .replace(/\bCEIL\s*\(/gi, "Math.ceil(")
      .replace(/\bFLOOR\s*\(/gi, "Math.floor(")
      .replace(/\bROUND\s*\(/gi, "__ROUND__(")
      .replace(/\bABS\s*\(/gi, "Math.abs(");

    const __ROUND__ = (num: number, digits: number = 0) => {
      const factor = Math.pow(10, digits);
      return Math.round(num * factor) / factor;
    };

    const result = eval(calcFormula);

    if (typeof result !== "number" || isNaN(result) || !isFinite(result)) {
      return {
        success: false,
        error: "计算结果无效（请检查是否除以 0 或公式不正确）",
      };
    }

    const { totalAdditionalCosts } = useAdditionalCosts(parameters.value);
    return { success: true, result: result + totalAdditionalCosts.value };
  } catch (err: any) {
    return { success: false, error: toZhEvalError(err) };
  }
}

function validateFormula() {
  const formula = realFormula.value;

  const pre = preValidateFormula(formula);
  if (!pre.ok) {
    formulaError.value = pre.error || "公式格式错误";
    formulaValid.value = false;
    calculationResult.value = null;

    errorRanges.value = detectErrorRanges(displayFormula.value);

    emit("validate", false, formulaError.value);
    return false;
  }

  const undef = preCheckUndefinedTokens(formula, displayFormula.value);
  if (undef) {
    formulaError.value = `参数或函数“${undef}”未定义（请从参数列表选择或检查拼写）`;
    formulaValid.value = false;
    calculationResult.value = null;

    const baseRanges = detectErrorRanges(displayFormula.value);
    let undefRanges = findTokenRangesInDisplay(displayFormula.value, undef);

    if (undefRanges.length === 0) {
      const p = parameters.value.find((x) => (x.fieldId || x.value) === undef);
      if (p) {
        const candidates = [p.label, p.fieldId, p.value].filter(
          Boolean,
        ) as string[];
        for (const c of candidates) {
          undefRanges = findTokenRangesInDisplay(displayFormula.value, c);
          if (undefRanges.length) break;
        }
      }
    }

    if (undefRanges.length === 0 && displayFormula.value) {
      undefRanges = [
        {
          start: 0,
          end: displayFormula.value.length,
          reason: "未定义参数或函数",
        },
      ];
    }

    errorRanges.value = mergeRanges([...baseRanges, ...undefRanges]);

    emit("validate", false, formulaError.value);
    return false;
  }

  const testResult = calculateWithBindValues(formula);
  if (!testResult.success) {
    formulaError.value = testResult.error || "公式格式错误";
    formulaValid.value = false;
    calculationResult.value = null;

    errorRanges.value = detectErrorRanges(displayFormula.value);

    emit("validate", false, formulaError.value);
    return false;
  }

  formulaError.value = "";
  formulaValid.value = true;
  calculationResult.value = testResult.result!;
  errorRanges.value = [];

  // message.success(`公式验证通过，计算结果: ${testResult.result?.toFixed(2)}`);
  emit("validate", true, undefined, testResult.result);
  return true;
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

  errorRanges.value = detectErrorRanges(displayFormula.value);
}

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
      if (result.success) calculationResult.value = result.result!;
    }
  },
  { deep: true },
);

/** watch 自动校验（防抖） */
let watchTimer: number | null = null;
watch(
  () => displayFormula.value,
  () => {
    if (!props.autoValidate || props.disabled) return;
    if (isComposing.value) return;

    if (watchTimer) {
      window.clearTimeout(watchTimer);
      watchTimer = null;
    }
    watchTimer = window.setTimeout(() => {
      validateFormula();
    }, props.autoValidateDelay);
  },
);

onBeforeUnmount(() => {
  if (watchTimer) window.clearTimeout(watchTimer);
});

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
