/*
 * @Description: 
 * @Date: 2026-01-17 15:19:19
 * @LastEditTime: 2026-02-02 21:17:37
 * @FilePath: \quotation-system\src\utils\computedBomProcessesRowPrice.ts
 */
  
  import { getParameterGroupApi } from "@/api/quotation"
  import { message } from 'ant-design-vue'
  const formulaCache = new Map<number, string>()

// 2. 状态记录：记录正在请求中的 Promise，防止并发重复请求
const pendingRequests = new Map<number, Promise<string>>();

export async function computedBomProcessesRowPrice(
  row: any,
  parameterField: any[]
): Promise<any> {
  // 基础校验
  if (!row || !row.parameterGroupId || row.parameterGroupId === 0) return row;

  const groupId = row.parameterGroupId;

  try {
    /* ---------- 1. 获取公式（核心去重逻辑） ---------- */
    let formulaReality = formulaCache.get(groupId);

    if (!formulaReality) {
      // 检查是否已经有一个请求在路上了
      if (pendingRequests.has(groupId)) {
        // 如果有，直接等待那个已经存在的请求结果
        formulaReality = await pendingRequests.get(groupId)!;
      } else {
        // 如果没有，开启新请求并记录到 pending 队列中
        const fetchPromise = (async () => {
          try {
            const res: any = await getParameterGroupApi({ parameterGroupId: groupId });
            const formula = res?.list?.formulaReality || '';
            if (formula) {
              formulaCache.set(groupId, formula); // 存入结果缓存
            }
            return formula;
          } catch (err) {
            return '';
          } finally {
            // 请求完成（无论成功失败），从正在请求列表中移除
            pendingRequests.delete(groupId);
          }
        })();

        pendingRequests.set(groupId, fetchPromise);
        formulaReality = await fetchPromise;
      }
    }

    // 如果最终没拿到公式，直接返回原数据
    if (!formulaReality) return row;

    /* ---------- 2. 构建参数映射 ---------- */
    const valueMap: Record<string, number> = {};
    (parameterField || []).forEach((item) => {
      if (item?.value) {
        valueMap[item.value] = Number(item[item.value]) || 0;
      }
    });

    /* ---------- 3. 替换变量并执行计算 ---------- */
    let expression = formulaReality;
    Object.keys(valueMap).forEach((key) => {
      // 使用正则 \b 确保精确匹配变量名
      expression = expression.replace(
        new RegExp(`\\b${key}\\b`, 'g'),
        String(valueMap[key])
      );
    });

    // 安全校验：只允许数字和运算符
    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
      console.warn('公式包含非法字符:', expression);
      return row;
    }

    // 执行数学运算
    const multiplier = Number(new Function(`return ${expression}`)());
    if (Number.isNaN(multiplier) || !isFinite(multiplier)) return row;

    /* ---------- 4. 更新价格逻辑 ---------- */
    // 锁定基准价 (basePrice)，防止多次重复乘算导致价格指数级增长
    const basePrice = row.basePrice ?? row.price;
    row.basePrice = basePrice;
    row.price = basePrice * multiplier;

    // 如果有下拉选项，同步更新选项价格
    if (Array.isArray(row.select)) {
      row.select.forEach((opt: any) => {
        const optBase = opt.basePrice ?? opt.price;
        opt.basePrice = optBase;
        opt.price = optBase * multiplier;
      });
    }
  } catch (err) {
    console.error('工序公式计算异常:', err);
    // 只有在非并发冲突的真实错误下才提示用户
    // message.error('公式计算异常，请检查参数匹配情况');
  }

  return row;
}

