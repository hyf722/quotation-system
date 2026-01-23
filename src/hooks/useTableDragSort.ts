/*
 * @Description: 
 * @Date: 2026-01-23 11:10:02
 * @LastEditTime: 2026-01-23 15:37:09
 * @FilePath: \quotation-system\src\hooks\useTableDragSort.ts
 */
import Sortable from 'sortablejs';
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';

interface Options {
  source: () => any[];
  tableRef: () => any;
  sortField?: string;
  step?: number;
  handle?: string;
}

export function useAntdTableDragSort(options: Options) {
  const {
    source,
    tableRef,
    sortField = 'sortBy',
    step = 10,
    handle = ".drag-handle",
  } = options;

  const tableData = ref<any[]>([]);
  let sortable: Sortable | null = null;

  /* ================= 工具函数 ================= */

  const genUid = () =>
    crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`;

  const ensureUid = () => {
    tableData.value.forEach(item => {
      if (!item._uid) item._uid = genUid();
    });
  };

  const resetSortBy = () => {
    tableData.value.forEach((item, index) => {
      item[sortField] = (index + 1) * step;
    });
  };

  /* ================= 拖拽 ================= */

  const initSortable = async () => {
    await nextTick();
    const tableVm = tableRef()?.$el;
    if (!tableVm) return;

    const tbody = tableVm.querySelector(
      ".ant-table-tbody",
    ) as HTMLElement;

    if (!tbody) return;

    sortable?.destroy();

    sortable = Sortable.create(tbody, {
      animation: 150,
      onEnd({ oldIndex, newIndex }) {
        if (
          oldIndex == null ||
          newIndex == null ||
          oldIndex === newIndex
        ) return;


        const moved = tableData.value.splice(oldIndex, 1)[0];
        tableData.value.splice(newIndex, 0, moved);

        resetSortBy();
      },
    });
  };

  /* ================= 数据同步 ================= */

  watch(
    () => source(),
    (val) => {
      if (!Array.isArray(val)) return;
      console.log(val,tableData.value,"---useTableDragSort---");
      tableData.value = val.map(item => ({ ...item }));
      ensureUid();
      initSortable();
    },
    { immediate: true, deep: true }
  );

  onMounted(initSortable);
  onUnmounted(() => sortable?.destroy());

  /* ================= ⭐ 提交数据（重点） ================= */

  const submitData = computed(() =>
    tableData.value.map(({ _uid, ...rest }) => ({ ...rest }))
  );

  return {
    tableData,   // 👉 给 a-table / 拖拽用
    submitData,  // 👉 直接提交，已清理 _uid
  };
}
