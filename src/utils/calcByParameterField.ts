/*
 * @Description: 
 * @Date: 2026-01-09 18:18:35
 * @LastEditTime: 2026-01-14 09:47:35
 * @FilePath: \quotation-system\src\utils\calcByParameterField.ts
 */
/**
 * 根据公式 + 参数字段 + 单价计算结果
 * @param formulaReality 公式，如 "cv1*cv2"
 * @param parameterField 参数数组
 * @param purchasePrice 单价
 */
export function calcByParameterField(
  formulaReality: string,
  parameterField: any[],
  purchasePrice: number = 1,
  digit:  number = 1
): number {
  if (!formulaReality || !Array.isArray(parameterField)) return 0;

  /* 1️⃣ 构建参数映射 { cv1: 1, cv2: 2 } */
  const valueMap: Record<string, number> = {};

  parameterField.forEach((item) => {
    const key = item?.value;
    if (!key) return;

    const rawValue = item[key];
    valueMap[key] = Number(rawValue) || 0;
  });

  /* 2️⃣ 替换公式变量 */
  let expression = formulaReality;

  Object.keys(valueMap).forEach((key) => {
    const reg = new RegExp(`\\b${key}\\b`, "g");
    expression = expression.replace(reg, valueMap[key].toString());
  });

  /* 3️⃣ 安全校验（防止非法代码） */
  if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
    console.error("非法公式表达式:", expression);
    return 0;
  }

  /* 4️⃣ 计算公式结果 */
  let formulaResult = 0;
  try {
    // eslint-disable-next-line no-new-func
    formulaResult = new Function(`return ${expression}`)();
  } catch (err) {
    console.error("公式计算失败:", err);
    return 0;
  }

  /* 5️⃣ 乘以单价 */
  const price = Number(purchasePrice) || 0;
  const total = formulaResult * price *  digit;
  /* 6️⃣ 保留两位小数（财务场景建议） */
  return Number(total.toFixed(2));
}
