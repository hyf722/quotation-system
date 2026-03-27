/*
 * @Description: 公式计算核心模块
 * @Date: 2026-03-02 11:00:00
 * @FilePath: \quotation-system\src\utils\formula\core.ts
 */
/**
/* ==================== 接口定义 ==================== */

/**
 * 参数字段接口
 */
export interface ParameterField {
  value: string; // 字段名，如 'cv1'
  [key: string]: any; // 字段值
}

/**
 * 计算结果接口
 */
export interface CalculationResult {
  success: boolean;
  result: number;
  error?: string;
  steps?: {
    originalFormula: string;
    replacedFormula: string;
    finalExpression: string;
    valueMap: Record<string, number>;
  };
}

/* ==================== 常量定义 ==================== */

/**
 * 支持的函数列表
 */
export const SUPPORTED_FUNCTIONS = [
  'CEIL',   // 向上取整
  'FLOOR',  // 向下取整
  'ROUND',  // 四舍五入
  'ABS',    // 绝对值
  'SQRT',   // 平方根
  'POW',    // 幂运算
  'MIN',    // 最小值
  'MAX',    // 最大值
] as const;

/* ==================== 工具函数 ==================== */

/**
 * 替换公式中的函数为 JavaScript Math 函数
 * @param expression 公式表达式
 * @returns 替换后的表达式
 */
export function replaceFunctions(expression: string): string {
  return expression
    .replace(/CEIL\(/g, 'Math.ceil(')
    .replace(/FLOOR\(/g, 'Math.floor(')
    .replace(/ROUND\(/g, 'Math.round(')
    .replace(/ABS\(/g, 'Math.abs(')
    .replace(/SQRT\(/g, 'Math.sqrt(')
    .replace(/POW\(/g, 'Math.pow(')
    .replace(/MIN\(/g, 'Math.min(')
    .replace(/MAX\(/g, 'Math.max(');
}

/**
 * 构建参数值映射表
 * @param parameterField 参数字段数组
 * @returns 参数值映射表
 */
export function buildValueMap(parameterField: ParameterField[]): Record<string, number> {
  const valueMap: Record<string, number> = {};

  if (!Array.isArray(parameterField)) {
    console.warn('⚠️ 参数字段不是数组:', parameterField);
    return valueMap;
  }

  parameterField.forEach((item) => {
    const key = item?.value;
    if (!key) {
      console.warn('⚠️ 参数字段缺少 value 属性:', item);
      return;
    }

    // 获取参数值（优先从 item[key] 获取，其次从 item.defaultValue）
    const value = item[key] ?? item.defaultValue ?? 0;
    valueMap[key] = Number(value) || 0;
  });

  return valueMap;
}

/**
 * 替换公式中的参数为实际值
 * @param formula 原始公式
 * @param valueMap 参数值映射表
 * @returns 替换后的表达式
 */
export function replaceParameters(formula: string, valueMap: Record<string, number>): string {
  let expression = formula;

  // 按参数名长度降序排序，优先替换长参数名（避免 cv10 被当成 cv1 + 0）
  const sortedKeys = Object.keys(valueMap).sort((a, b) => b.length - a.length);

  sortedKeys.forEach((key) => {
    // 使用单词边界 \b 确保完整匹配
    const regex = new RegExp(`\\b${key}\\b`, 'g');
    expression = expression.replace(regex, valueMap[key].toString());
  });

  return expression;
}

/**
 * 验证表达式安全性
 * @param expression 表达式
 * @returns 是否安全
 */
export function validateExpression(expression: string): boolean {
  // 允许：数字、运算符、括号、小数点、逗号、Math 对象和方法
  const safePattern = /^[0-9+\-*/().?:\s,Math.a-z]+$/;
  
  if (!safePattern.test(expression)) {
    console.error('❌ 非法表达式，包含不安全字符:', expression);
    return false;
  }

  // 禁止危险函数
  const dangerousPatterns = [
    /eval\(/,
    /Function\(/,
    /setTimeout\(/,
    /setInterval\(/,
    /require\(/,
    /import\(/,
    /process\./,
    /window\./,
    /document\./,
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(expression)) {
      console.error('❌ 检测到危险函数:', expression);
      return false;
    }
  }

  return true;
}

/**
 * 计算公式结果（核心函数）
 * @param formula 公式
 * @param parameterField 参数字段数组或参数映射表
 * @param options 选项
 * @returns 计算结果
 */
export function calculateFormula(
  formula: string,
  parameterField: ParameterField[] | Record<string, number>,
  options: {
    debug?: boolean;
    throwError?: boolean;
  } = {}
): CalculationResult {
  const { debug = false, throwError = false } = options;

  try {
    // 1. 构建参数值映射表
    const valueMap = Array.isArray(parameterField)
      ? buildValueMap(parameterField)
      : parameterField;

    if (debug) {
      console.log('📊 参数值映射表:', valueMap,parameterField);
    }

    // 2. 替换参数
    let expression = replaceParameters(formula, valueMap);

    if (debug) {
      console.log('🔄 替换参数后:', expression);
    }

    // 3. 替换函数
    expression = replaceFunctions(expression);

    if (debug) {
      console.log('🔄 替换函数后:', expression);
    }

    // 4. 验证安全性
    if (!validateExpression(expression)) {
      const error = '表达式验证失败';
      if (throwError) throw new Error(error);
      return { success: false, result: 0, error };
    }

    // 5. 执行计算
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${expression}`)();

    // 6. 验证结果
    if (typeof result !== 'number' || isNaN(result) || !isFinite(result)) {
      const error = '计算结果无效';
      if (throwError) throw new Error(error);
      return { success: false, result: 0, error };
    }

    if (debug) {
      console.log('✅ 计算结果:', result);
    }
    return {
      success: true,
      result : result,
      steps: {
        originalFormula: formula,
        replacedFormula: replaceParameters(formula, valueMap),
        finalExpression: expression,
        valueMap,
      },
    };
  } catch (error: any) {
    console.error('❌ 公式计算失败:', error);
    if (throwError) throw error;
    return {
      success: false,
      result: 0,
      error: error.message || '公式计算失败',
    };
  }
}

/**
 * 验证公式是否合法
 * @param formula 公式
 * @param parameterField 参数字段数组（使用测试值）
 * @returns 验证结果
 */
export function validateFormula(
  formula: string,
  parameterField: ParameterField[]
): CalculationResult {
  if (!formula || !formula.trim()) {
    return { success: false, result: 0, error: '公式不能为空' };
  }

  // 使用测试值验证
  const testValueMap: Record<string, number> = {};
  parameterField.forEach((item) => {
    const key = item?.value;
    if (key) {
      testValueMap[key] = 10; // 使用测试值 10
    }
  });

  return calculateFormula(formula, testValueMap, { debug: false });
}