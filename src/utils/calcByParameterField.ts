/*
 * @Description: 公式计算工具函数
 * @Date: 2026-01-09 18:18:35
 * @LastEditTime: 2026-03-02 14:49:58
 * @FilePath: \quotation-system\src\utils\calcByParameterField.ts
 */

/**
 * 记录数据接口
 */
interface RecordData {
  useDigit?: number;
  processes?: Array<{
    checked: boolean;
    price: number;
  }>;
  administrativeCost?: Array<{
    isCalculatedBasedOnTheCostRate: boolean;
    defaultValue: number;
  }>;
  [key: string]: any;
}

/**
 * 参数字段接口
 */
interface ParameterField {
  value: string; // 字段名，如 'cv1'
  [key: string]: any; // 字段值
}

/**
 * 替换公式中的函数为 JavaScript Math 函数
 * @param expression 公式表达式
 * @returns 替换后的表达式
 */
function replaceFunctions(expression: string): string {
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
function buildValueMap(parameterField: ParameterField[]): Record<string, number> {
  const valueMap: Record<string, number> = {};

  if (!Array.isArray(parameterField)) {
    console.warn('参数字段不是数组:', parameterField);
    return valueMap;
  }

  parameterField.forEach((item) => {
    const key = item?.value;
    if (!key) {
      console.warn('参数字段缺少 value 属性:', item);
      return;
    }

    // 获取参数值（优先从 item[key] 获取，其次从 item.defaultValue）
    const value = item[key] ?? item.defaultValue ?? 0;
    valueMap[key] = Number(value) || 0;
  });

  console.log('📊 参数值映射表:', valueMap);
  return valueMap;
}

/**
 * 替换公式中的参数为实际值
 * @param formula 原始公式
 * @param valueMap 参数值映射表
 * @returns 替换后的表达式
 */
function replaceParameters(formula: string, valueMap: Record<string, number>): string {
  let expression = formula;

  // 按参数名长度降序排序，优先替换长参数名（避免 cv10 被当成 cv1 + 0）
  const sortedKeys = Object.keys(valueMap).sort((a, b) => b.length - a.length);

  sortedKeys.forEach((key) => {
    // 使用单词边界 \b 确保完整匹配
    const regex = new RegExp(`\\b${key}\\b`, 'g');
    expression = expression.replace(regex, valueMap[key].toString());
  });

  console.log('🔄 替换后的表达式:', expression);
  return expression;
}

/**
 * 验证表达式安全性
 * @param expression 表达式
 * @returns 是否安全
 */
function validateExpression(expression: string): boolean {
  // ✅ 允许：数字、运算符、括号、小数点、Math 对象和方法
  const safePattern = /^[0-9+\-*/().\s,Math.a-z]+$/;
  
  if (!safePattern.test(expression)) {
    console.error('❌ 非法表达式，包含不安全字符:', expression);
    return false;
  }

  // ✅ 禁止危险函数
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
 * 计算公式结果
 * @param formula 公式
 * @param valueMap 参数值映射表
 * @returns 计算结果
 */
function calculateFormula(formula: string, valueMap: Record<string, number>): number {
  try {
    // 1. 替换参数
    let expression = replaceParameters(formula, valueMap);

    // 2. 替换函数
    expression = replaceFunctions(expression);

    console.log('📐 最终计算表达式:', expression);

    // 3. 验证安全性
    if (!validateExpression(expression)) {
      console.error('❌ 表达式验证失败');
      return 0;
    }

    // 4. 执行计算
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${expression}`)();

    // 5. 验证结果
    if (typeof result !== 'number' || isNaN(result) || !isFinite(result)) {
      console.error('❌ 计算结果无效:', result);
      return 0;
    }

    console.log('✅ 计算结果:', result);
    return result;
  } catch (error) {
    console.error('❌ 公式计算失败:', error);
    console.error('公式:', formula);
    console.error('参数:', valueMap);
    return 0;
  }
}

/**
 * 根据公式 + 参数字段 + 单价计算总成本
 * @param formulaReality 公式，如 "CEIL(cv1*cv2/100)"
 * @param parameterField 参数数组
 * @param purchasePrice 单价
 * @param digit 数量（已废弃，使用 record.useDigit）
 * @param record 记录数据（包含工序费用、管理费用等）
 * @returns 总成本
 */
export function calcByParameterField(
  formulaReality: string,
  parameterField: ParameterField[],
  purchasePrice: number = 1,
  digit: number = 1,
  record: RecordData | object = {},
): number {
  console.log('🔵 ===== 开始计算总成本 =====');
  console.log('公式:', formulaReality);
  console.log('参数字段:', parameterField);
  console.log('单价:', purchasePrice);
  console.log('记录数据:', record);

  const price = Number(purchasePrice) || 0;
  const useDigit = (record as RecordData)?.useDigit || digit || 1;
  const hasFormula = Boolean(formulaReality && formulaReality.trim());

  let baseCost = 0;

  /* ================== 1️⃣ 基础成本 ================== */
  if (hasFormula) {
    console.log('📝 使用公式计算基础成本');
    
    // 构建参数值映射表
    const valueMap = buildValueMap(parameterField);

    // 计算公式结果
    const formulaResult = calculateFormula(formulaReality, valueMap);

    // 基础成本 = 公式结果 × 单价 × 数量
    baseCost = formulaResult * price * useDigit;
    
    console.log('📊 公式结果:', formulaResult);
    console.log('📊 基础成本:', baseCost, '= 公式结果', formulaResult, '× 单价', price, '× 数量', useDigit);
  } else {
    console.log('📝 无公式，使用单价计算');
    // 没有公式：单价 × 数量
    baseCost = price * useDigit;
    console.log('📊 基础成本:', baseCost, '= 单价', price, '× 数量', useDigit);
  }

  /* ================== 2️⃣ 加工序费用 ================== */
  const processes = (record as RecordData).processes || [];
  const processesCost = processes.reduce(
    (sum: number, proc: any) => {
      if (proc.checked) {
        const procPrice = Number(proc.price) || 0;
        console.log('  ✅ 工序:', proc.name || '未命名', '价格:', procPrice);
        return sum + procPrice;
      }
      return sum;
    },
    0,
  );

  const totalProcessesCost = processesCost * useDigit;
  console.log('🔧 工序总费用:', totalProcessesCost, '= 单价', processesCost, '× 数量', useDigit);

  /* ================== 3️⃣ 管理费用 ================== */
  const administrativeCost = (record as RecordData).administrativeCost || [];
  const totalAdministrativeCost = administrativeCost.reduce((sum: number, admin: any) => {
    const defaultValue = Number(admin.defaultValue) || 0;
    
    if (admin.isCalculatedBasedOnTheCostRate) {
      // 按成本比率计算
      const cost = defaultValue * baseCost;
      console.log('  💼 管理费（比率）:', admin.name || '未命名', '比率:', defaultValue, '成本:', cost);
      return sum + cost;
    } else {
      // 固定金额
      console.log('  💼 管理费（固定）:', admin.name || '未命名', '金额:', defaultValue);
      return sum + defaultValue;
    }
  }, 0);

  console.log('💼 管理费总计:', totalAdministrativeCost);

  /* ================== 4️⃣ 合计 ================== */
  const total = baseCost + totalProcessesCost + totalAdministrativeCost;
  
  console.log('💰 总成本:', total);
  console.log('   - 基础成本:', baseCost);
  console.log('   - 工序费用:', totalProcessesCost);
  console.log('   - 管理费用:', totalAdministrativeCost);
  console.log('🔵 ===== 计算完成 =====');

  return Number(total.toFixed(2));
}

/**
 * 仅计算公式结果（不含工序和管理费用）
 * @param formulaReality 公式
 * @param parameterField 参数数组
 * @param purchasePrice 单价
 * @param digit 数量（已废弃）
 * @param record 记录数据
 * @returns 公式结果 × 单价
 */
export function formulaResultCost(
  formulaReality: string,
  parameterField: ParameterField[],
  purchasePrice: number = 1,
  digit: number = 1,
  record: RecordData | object = {},
): number {
  console.log('🟢 ===== 开始计算公式结果成本 =====');
  
  const price = Number(purchasePrice) || 0;
  const hasFormula = Boolean(formulaReality && formulaReality.trim());

  // ✅ 没公式：返回单价
  if (!hasFormula) {
    console.log('📝 无公式，返回单价:', price);
    return Number(price.toFixed(2));
  }

  // 构建参数值映射表
  const valueMap = buildValueMap(parameterField);

  // 计算公式结果
  const formulaResult = calculateFormula(formulaReality, valueMap);

  // 结果 = 公式结果 × 单价
  const result = formulaResult * price;
  
  console.log('💰 结果:', result, '= 公式结果', formulaResult, '× 单价', price);
  console.log('🟢 ===== 计算完成 =====');

  return Number(result.toFixed(2));
}

/**
 * 仅计算公式结果（不含单价）
 * @param formulaReality 公式
 * @param parameterField 参数数组
 * @returns 公式计算结果
 */
export function calculateFormulaOnly(
  formulaReality: string,
  parameterField: ParameterField[],
): number {
  console.log('��� ===== 仅计算公式结果 =====');
  
  const hasFormula = Boolean(formulaReality && formulaReality.trim());

  if (!hasFormula) {
    console.log('📝 无公式，返回 0');
    return 0;
  }

  // 构建参数值映射表
  const valueMap = buildValueMap(parameterField);

  // 计算公式结果
  const result = calculateFormula(formulaReality, valueMap);
  
  console.log('💰 公式结果:', result);
  console.log('🟡 ===== 计算完成 =====');

  return Number(result.toFixed(2));
}

/**
 * 批量计算多个记录
 * @param records 记录数组
 * @param formulaReality 公式
 * @param parameterField 参数数组
 * @param purchasePrice 单价
 * @returns 计算后的记录数组
 */
export function batchCalculate(
  records: RecordData[],
  formulaReality: string,
  parameterField: ParameterField[],
  purchasePrice: number = 1,
): RecordData[] {
  console.log('🔄 ===== 批量计算 =====');
  
  return records.map((record, index) => {
    console.log(`计算第 ${index + 1} 条记录`);
    
    const totalCost = calcByParameterField(
      formulaReality,
      parameterField,
      purchasePrice,
      1,
      record
    );

    return {
      ...record,
      totalCost,
    };
  });
}

/**
 * 验证公式是否合法
 * @param formulaReality 公式
 * @param parameterField 参数数组
 * @returns { valid: boolean, error?: string, result?: number }
 */
export function validateFormula(
  formulaReality: string,
  parameterField: ParameterField[],
): { valid: boolean; error?: string; result?: number } {
  console.log('✔️ ===== 验证公式 =====');
  
  if (!formulaReality || !formulaReality.trim()) {
    return { valid: false, error: '公式不能为空' };
  }

  try {
    // 构建参数值映射表（使用测试值）
    const valueMap: Record<string, number> = {};
    parameterField.forEach((item) => {
      const key = item?.value;
      if (key) {
        valueMap[key] = 10; // 使用测试值 10
      }
    });

    // 替换参数
    let expression = replaceParameters(formulaReality, valueMap);

    // 替换函数
    expression = replaceFunctions(expression);

    // 验证安全性
    if (!validateExpression(expression)) {
      return { valid: false, error: '公式包含不安全字符或函数' };
    }

    // 尝试计算
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${expression}`)();

    if (typeof result !== 'number' || isNaN(result) || !isFinite(result)) {
      return { valid: false, error: '计算结果无效' };
    }

    console.log('✅ 公式验证通过，测试结果:', result);
    return { valid: true, result };
  } catch (error: any) {
    console.error('❌ 公式验证失败:', error);
    return { valid: false, error: error.message || '公式格式错误' };
  }
}