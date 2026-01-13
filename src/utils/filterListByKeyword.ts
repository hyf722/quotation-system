/**
 * 根据关键字过滤列表
 * @param list 原始数组
 * @param keyword 搜索关键字
 * @param field 需要匹配的字段名
 */
export function filterListByKeyword<T extends Record<string, any>>(
  list: T[],
  keyword: string,
  field: keyof T
): T[] {
  if (!Array.isArray(list)) return []

  const key = keyword.trim().toLowerCase()
  if (!key) return list

  return list.filter(item =>
    String(item[field] ?? '').toLowerCase().includes(key)
  )
}
