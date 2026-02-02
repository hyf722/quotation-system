/*
 * @Description: 
 * @Date: 2026-01-09 18:18:35
 * @LastEditTime: 2026-02-01 18:46:31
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
  digit:  number = 1,
  record: RecordData | object = {}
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
  const useDigit = record?.useDigit || 1 ;
  // 附加工序费用
  const processes = (record as any).processes?.reduce((sum: number, proc: any) => {
    if (proc.checked) {
      return sum + (Number(proc.price) || 0);
    }
    return sum;
  }, 0) || 0;
const processesCost  = processes * useDigit;
const formulaResultCost = formulaResult * useDigit;
const totalCost = formulaResultCost * price + processesCost;
const administrativeCost = (record as any).administrativeCost?.reduce((sum: number, admin: any) => {
    if (admin.isCalculatedBasedOnTheCostRate) {
      return sum + (Number(admin.defaultValue * totalCost) || 0);
    }
    return sum + (Number(admin.defaultValue) || 0);
  }, 0) || 0;
  
  const priceWithExtras =   formulaResultCost * price + processesCost + administrativeCost;
  // debugger
  const total = priceWithExtras;
  // const total = priceWithExtras *  digit;
  // console.log('administrativeCost', administrativeCost,processesCost);
  // console.log('单价',price);
  // console.log('总', total);
  // console.log('计算公式:', expression);
  // console.log('公式结果',formulaResultCost);
  // console.log('价格加附加费用',priceWithExtras);
  // console.log('加工序费用',processesCost);
  // console.log('管理费用',administrativeCost);
  
  
  
  
  /* 6️⃣ 保留两位小数（财务场景建议） */
  return Number(total.toFixed(2));
}
