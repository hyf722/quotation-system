/*
 * @Description: 公式缓存管理模块
 * @Date: 2026-03-02 11:00:00
 * @FilePath: \quotation-system\src\utils\formula\cache.ts
 */

import { getParameterGroupApi } from '@/api/quotation';

/* ==================== 接口定义 ==================== */

/**
 * 公式缓存项
 */
interface FormulaCacheItem {
  formula: string;
  timestamp: number;
}

/* ==================== 常量定义 ==================== */

/**
 * 缓存过期时间（30分钟）
 */
const CACHE_EXPIRE_TIME = 30 * 60 * 1000;

/* ==================== 缓存存储 ==================== */

/**
 * 公式缓存（带过期时间）
 */
const formulaCache = new Map<number, FormulaCacheItem>();

/**
 * 并发请求缓存
 */
const pendingRequests = new Map<number, Promise<string>>();

/* ==================== 缓存管理函数 ==================== */

/**
 * 清理过期缓存
 */
export function clearExpiredCache(): void {
  const now = Date.now();
  const keysToDelete: number[] = [];

  formulaCache.forEach((item, key) => {
    if (now - item.timestamp > CACHE_EXPIRE_TIME) {
      keysToDelete.push(key);
    }
  });

  keysToDelete.forEach((key) => {
    formulaCache.delete(key);
  });

  if (keysToDelete.length > 0) {
    console.log(`🗑️ 清理了 ${keysToDelete.length} 个过期缓存`);
  }
}

/**
 * 定期清理过期缓存（每10分钟）
 */
setInterval(clearExpiredCache, 10 * 60 * 1000);

/**
 * 获取公式（带缓存和并发控制）
 * @param groupId 参数组 ID
 * @returns 公式字符串
 */
export async function getFormula(groupId: number): Promise<string> {
  // 1. 检查缓存
  const cached = formulaCache.get(groupId);
  if (cached) {
    const now = Date.now();
    if (now - cached.timestamp < CACHE_EXPIRE_TIME) {
      console.log('📦 使用缓存公式，groupId:', groupId);
      return cached.formula;
    } else {
      // 缓存过期，删除
      formulaCache.delete(groupId);
    }
  }

  // 2. 检查是否有正在进行的请求
  if (pendingRequests.has(groupId)) {
    console.log('⏳ 等待已有请求，groupId:', groupId);
    return await pendingRequests.get(groupId)!;
  }

  // 3. 发起新请求
  const fetchPromise = (async () => {
    try {
      console.log('🌐 请求公式，groupId:', groupId);
      const res: any = await getParameterGroupApi({
        parameterGroupId: groupId,
      });

      const formula = res?.list?.formulaReality || '';
      
      if (formula) {
        // 保存到缓存
        formulaCache.set(groupId, {
          formula,
          timestamp: Date.now(),
        });
        console.log('✅ 公式已缓存，groupId:', groupId, '公式:', formula);
      } else {
        console.log('ℹ️ 未找到公式，groupId:', groupId);
      }

      return formula;
    } catch (error) {
      console.error('❌ 获取公式失败，groupId:', groupId, error);
      return '';
    } finally {
      // 清理并发请求缓存
      pendingRequests.delete(groupId);
    }
  })();

  pendingRequests.set(groupId, fetchPromise);
  return await fetchPromise;
}

/**
 * 清空公式缓存
 */
export function clearFormulaCache(): void {
  const size = formulaCache.size;
  formulaCache.clear();
  pendingRequests.clear();
  console.log(`🗑️ 已清空 ${size} 个公式缓存`);
}

/**
 * 获取缓存信息
 */
export function getCacheInfo(): {
  cacheSize: number;
  pendingRequests: number;
  cachedGroupIds: number[];
} {
  return {
    cacheSize: formulaCache.size,
    pendingRequests: pendingRequests.size,
    cachedGroupIds: Array.from(formulaCache.keys()),
  };
}

/**
 * 预加载公式
 * @param groupIds 参数组 ID 数组
 */
export async function preloadFormulas(groupIds: number[]): Promise<void> {
  console.log('🚀 预加载公式:', groupIds);
  
  await Promise.all(
    groupIds.map((groupId) => getFormula(groupId))
  );
  
  console.log('✅ 公式预加载完成');
}