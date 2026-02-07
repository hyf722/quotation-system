/*
 * @Description:
 * @Date: 2026-01-17 15:19:19
 * @LastEditTime: 2026-02-07 11:08:48
 * @FilePath: \quotation-system\src\utils\computedBomProcessesRowPrice.ts
 */

import { getParameterGroupApi } from '@/api/quotation';
import { message } from 'ant-design-vue';

/* ---------- 1️⃣ 公式缓存 ---------- */
const formulaCache = new Map<number, string>();

/* ---------- 2️⃣ 并发中的请求缓存 ---------- */
const pendingRequests = new Map<number, Promise<string>>();

/**
 * 计算 BOM / 工序 行价格
 * 规则：
 * - 有公式：basePrice × 公式结果
 * - 没公式：basePrice × useDigit
 */
export async function computedBomProcessesRowPrice(
  row: any,
  parameterField: any[],
): Promise<any> {
  if (!row || !row.parameterGroupId || row.parameterGroupId === 0) {
    return row;
  }

  const groupId = row.parameterGroupId;
  const useDigit = Number(row.useDigit ?? 1);

  try {
    /* ---------- 3️⃣ 获取公式（缓存 + 并发去重） ---------- */
    let formulaReality = formulaCache.get(groupId);

    if (!formulaReality) {
      if (pendingRequests.has(groupId)) {
        formulaReality = await pendingRequests.get(groupId)!;
      } else {
        const fetchPromise = (async () => {
          try {
            const res: any = await getParameterGroupApi({
              parameterGroupId: groupId,
            });
            const formula = res?.list?.formulaReality || '';
            if (formula) {
              formulaCache.set(groupId, formula);
            }
            return formula;
          } catch {
            return '';
          } finally {
            pendingRequests.delete(groupId);
          }
        })();

        pendingRequests.set(groupId, fetchPromise);
        formulaReality = await fetchPromise;
      }
    }

    /* ---------- 4️⃣ 锁定 basePrice（防指数级增长） ---------- */
    const basePrice = row.basePrice ?? row.price;
    row.basePrice = basePrice;

    /* =====================================================
       5️⃣ 没公式 → 单价 × 数量
    ===================================================== */
    if (!formulaReality) {
      row.price = basePrice * useDigit;
      if (Array.isArray(row.select)) {
        row.select.forEach((opt: any) => {
          const optBase = opt.basePrice ?? opt.price;
          opt.basePrice = optBase;
          opt.price = optBase * useDigit;
        });
      }

      return row;
    }

    /* =====================================================
       6️⃣ 有公式 → 解析公式
    ===================================================== */
    const valueMap: Record<string, number> = {};
    (parameterField || []).forEach((item) => {
      if (item?.value) {
        valueMap[item.value] = Number(item[item.value]) || 0;
      }
    });

    let expression = formulaReality;
    Object.keys(valueMap).forEach((key) => {
      expression = expression.replace(
        new RegExp(`\\b${key}\\b`, 'g'),
        String(valueMap[key]),
      );
    });

    // 安全校验
    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
      console.warn('公式包含非法字符:', expression);
      return row;
    }

    let multiplier = 1;
    try {
      // eslint-disable-next-line no-new-func
      multiplier = Number(new Function(`return ${expression}`)());
    } catch (err) {
      console.error('公式执行失败:', err);
      return row;
    }

    if (Number.isNaN(multiplier) || !isFinite(multiplier)) {
      return row;
    }

    /* ---------- 7️⃣ 应用公式结果 ---------- */
    row.price = basePrice * multiplier;

    if (Array.isArray(row.select)) {
      row.select.forEach((opt: any) => {
        const optBase = opt.basePrice ?? opt.price;
        opt.basePrice = optBase;
        opt.price = optBase * multiplier;
      });
    }
  } catch (err) {
    console.error('工序公式计算异常:', err);
    // message.error('公式计算异常，请检查参数匹配情况');
  }

  return row;
}
