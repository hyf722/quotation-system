/*
 * @Description: 
 * @Date: 2026-04-14 10:25:42
 * @LastEditTime: 2026-04-14 14:28:31
 * @FilePath: \quotation-system\src\views\QuotationEntry\hooks\useProductActions.ts
 */
import { ref, nextTick } from "vue";
import { message } from "ant-design-vue";
import { useQuotationStore } from "@/stores/quotation";

export function useProductActions() {
  const store = useQuotationStore();

  const drawerVisible = ref(false);
  const selectedProductIndex = ref<number | null>(null);
  const detailTabKey = ref("basic");
  const productInfoRef = ref<any>(null);

  async function addProduct() {
    await store.addProduct();
    selectedProductIndex.value = store.products.length - 1;
    // drawerVisible.value = true;
  }

  function editProduct(record: any, index: number,isUpdate?: boolean) {
    selectedProductIndex.value = index;
    detailTabKey.value = "basic";
    if (isUpdate) {
      drawerVisible.value = true;
    }
  
    nextTick(() => {
      productInfoRef.value?.applyUpdate?.(store.products[index]);
    });
  }

  function deleteProduct(index: number, total: number) {
    if (total === 1) {
      message.warning("至少需要保留一个产品");
      return;
    }
    store.removeProduct(index);
    message.success("已删除产品");
  }

  function onDrawerClose() {
    drawerVisible.value = false;
    selectedProductIndex.value = null;
    detailTabKey.value = "basic";
  }

  function saveProductDetail() {
    message.success("产品详情已保存");
    onDrawerClose();
  }

  return {
    drawerVisible,
    selectedProductIndex,
    detailTabKey,
    productInfoRef,
    addProduct,
    editProduct,
    deleteProduct,
    onDrawerClose,
    saveProductDetail,
  };
}