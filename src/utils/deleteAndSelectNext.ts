import { Ref } from "vue";
import { message } from "ant-design-vue";

/**
 * 删除列表项并选中“被删位置后的下一项”（若无则选前一项；若列表为空则置空）
 * @param params.listRef - 列表的 Ref（会被原地修改）
 * @param params.activeKeyRef - 当前选中 key 的 Ref，会被更新为新的 key 或 null
 * @param params.keyField - 列表项用于比较的字段名，默认 "key"
 * @param params.getApiId - 从列表项获取传给 deleteApi 的 id （可返回 falsy 表示无需调用 API）
 * @param params.deleteApi - (apiId) => Promise<any> ，用于调用后端删除（如果 getApiId 返回值存在，则会调用）
 * @param params.confirmMsg - 提示框内容（可选），若提供会弹出确认框后再删除（默认不弹）
 * @returns Promise<string|null> 返回更新后的 activeKey（字符串或 null）
 */
export async function deleteAndSelectNext<T>(params: {
  listRef: Ref<T[]>;
  activeKeyRef: Ref<string | null>;
  keyField?: string;
  getApiId?: (item: T) => any;
  deleteApi?: (apiId: any) => Promise<any>;
  confirmMsg?: string; // 如需在删除前弹 confirm，则提供
}): Promise<string | null> {
  const {
    listRef,
    activeKeyRef,
    keyField = "key",
    getApiId,
    deleteApi,
    confirmMsg,
  } = params;

  const doDelete = async () => {
    const activeKey = activeKeyRef.value;
    if (!activeKey) {
      message.error("请选择要删除的项");
      return null;
    }

    // 以字符串比较 key，避免类型问题
    const idx = listRef.value.findIndex(
      (r: any) => String((r as any)[keyField]) === String(activeKey)
    );

    // 如果没找到，用 filter 兜底并选中第一个或置空
    if (idx === -1) {
      // 兜底删除（按 keyField）
      const prevLen = listRef.value.length;
      listRef.value = listRef.value.filter(
        (r: any) => String((r as any)[keyField]) !== String(activeKey)
      );
      if (listRef.value.length === 0) {
        activeKeyRef.value = null;
        return null;
      }
      activeKeyRef.value = listRef.value[0] ? String((listRef.value[0] as any)[keyField]) : null;
      return activeKeyRef.value;
    }

    const target = listRef.value[idx];
    const apiId = getApiId ? getApiId(target) : undefined;

    // 如果需要调用后端删除但没有提供 deleteApi 则抛错
    if (apiId && !deleteApi) {
      message.error("未提供后端删除方法(deleteApi)");
      return null;
    }

    try {
      if (apiId) {
        // 调用后端删除
        await deleteApi!(apiId);
      }
      // 删除本地项
      listRef.value.splice(idx, 1);

      // 选择逻辑：优先选原位置的下一项（splice 后当前 idx 对应原下一个）；若不存在则选前一项
      let newIndex: number;
      if (idx < listRef.value.length) {
        newIndex = idx;
      } else {
        newIndex = listRef.value.length - 1;
      }

      if (newIndex >= 0) {
        activeKeyRef.value = String((listRef.value[newIndex] as any)[keyField]);
      } else {
        activeKeyRef.value = null;
      }

      message.success("删除成功");
      return activeKeyRef.value;
    } catch (err) {
      console.error(err);
      message.error("删除失败");
      return null;
    }
  };

  if (confirmMsg) {
    // 弹出确认框
    return new Promise((resolve) => {
      // 使用浏览器 confirm 做简单示例；你可替换为 AntD Modal.confirm
      if (window.confirm(confirmMsg)) {
        doDelete().then((v) => resolve(v));
      } else {
        resolve(null);
      }
    });
  } else {
    return doDelete();
  }
}