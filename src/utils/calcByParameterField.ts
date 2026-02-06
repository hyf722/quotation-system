/*
 * @Description: 
 * @Date: 2026-01-09 18:18:35
 * @LastEditTime: 2026-02-06 17:49:39
 * @FilePath: \quotation-system\src\utils\calcByParameterField.ts
 */


/**
 * 根据公式 + 参数字段 + 单价计算结果
 * @param formulaReality 公式，如 "cv1*cv2"
 * @param parameterField 参数数组
 * @param purchasePrice 单价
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
  [key: string]: any; // 支持其他任意属性
}
export function calcByParameterField(
  formulaReality: string,
  parameterField: any[],
  purchasePrice: number = 1,
  digit: number = 1,
  record: RecordData | object = {},
): number {
  const price = Number(purchasePrice) || 0;
  const useDigit = (record as any)?.useDigit || 1;
  const hasFormula = Boolean(formulaReality && formulaReality.trim());

  let baseCost = 0;

  /* ================== 1️⃣ 基础成本 ================== */
  if (hasFormula) {
    // 👉 有公式：算公式
    if (!Array.isArray(parameterField)) return 0;

    const valueMap: Record<string, number> = {};

    parameterField.forEach((item) => {
      const key = item?.value;
      if (!key) return;
      valueMap[key] = Number(item[key]) || 0;
    });

    let expression = formulaReality;
    Object.keys(valueMap).forEach((key) => {
      expression = expression.replace(
        new RegExp(`\\b${key}\\b`, 'g'),
        valueMap[key].toString(),
      );
    });

    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
      console.error('非法公式表达式:', expression);
      return 0;
    }

    let formulaResult = 0;
    try {
      // eslint-disable-next-line no-new-func
      formulaResult = new Function(`return ${expression}`)();
    } catch (e) {
      console.error('公式计算失败:', e);
      return 0;
    }

    baseCost = formulaResult * price * useDigit;
  } else {
    // 👉 没公式：单价 × 数量
    baseCost = price * useDigit;
  }

  /* ================== 2️⃣ 加工序费用 ================== */
  const processesCost =
    (record as any).processes?.reduce(
      (sum: number, proc: any) =>
        proc.checked ? sum + (Number(proc.price) || 0) : sum,
      0,
    ) || 0;

  const totalProcessesCost = processesCost * useDigit;

  /* ================== 3️⃣ 管理费用 ================== */
  const administrativeCost =
    (record as any).administrativeCost?.reduce((sum: number, admin: any) => {
      if (admin.isCalculatedBasedOnTheCostRate) {
        return sum + (Number(admin.defaultValue) || 0) * baseCost;
      }
      return sum + (Number(admin.defaultValue) || 0);
    }, 0) || 0;

  /* ================== 4️⃣ 合计 ================== */
  const total = baseCost + totalProcessesCost + administrativeCost;

  return Number(total.toFixed(2));
}

export function formulaResultCost(
  formulaReality: string,
  parameterField: any[],
  purchasePrice: number = 1,
  digit: number = 1,
  record: RecordData | object = {},
): number {
  const useDigit = (record as any)?.useDigit || 1;
  const price = Number(purchasePrice) || 0;
  const hasFormula = Boolean(formulaReality && formulaReality.trim());

  // ✅ 没公式：单价 * 数量
  if (!hasFormula) {
    return Number((price * useDigit).toFixed(2));
  }

  // 有公式但参数不合法
  if (!Array.isArray(parameterField)) return 0;

  const valueMap: Record<string, number> = {};

  parameterField.forEach((item) => {
    const key = item?.value;
    if (!key) return;
    valueMap[key] = Number(item[key]) || 0;
  });

  let expression = formulaReality;
  Object.keys(valueMap).forEach((key) => {
    expression = expression.replace(
      new RegExp(`\\b${key}\\b`, 'g'),
      valueMap[key].toString(),
    );
  });

  if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
    console.error('非法公式:', expression);
    return 0;
  }

  try {
    // eslint-disable-next-line no-new-func
    const result = new Function(`return ${expression}`)();
    return Number((result * useDigit).toFixed(2));
  } catch (e) {
    console.error('公式计算失败:', e);
    return 0;
  }
}

