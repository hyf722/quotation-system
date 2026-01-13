export function fixSort(record: any) {
  const val = Number(record.sortBy);

  if (Number.isNaN(val)) {
    record.sortBy = 0;
    return;
  }

  // 向下取 10 的倍数
  record.sortBy = Math.floor(val / 10) * 10;
}