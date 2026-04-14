import { ref, nextTick } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { getQuotationDetailsApi } from "@/api/quotation";

export function useQuotationLoad() {
  const store = useQuotationStore();
  const loading = ref(false);
  const isSettingUpdate = ref(false);

  function setUpdate(data: any, index: number) {
    if (!data.product) return;
    store.setRoutingOptions(data.product, index, data.product?.routingSelect);
    store.setProduct(data.product, index);
    store.setMaterials(data.bom, index);
    store.setBomProcesses(index);
    store.setProcesses(data.product?.operationField, index, data.routingId);
    store.setSpecialOptions(index);
    store.setManagementCostList(index, data.routingId);
    store.setProductRoutingOptions(index);
  }

  async function syncProductsWithData() {
    const productLen = store.updateProduct?.length || 0;
    if (!productLen) return;

    for (let i = store.products.length; i < productLen; i++) {
      store.addProduct();
    }

    await nextTick();

    if (isSettingUpdate.value) return;
    isSettingUpdate.value = true;

    try {
      store.updateProduct.forEach((data: any, index: number) => {
        if (store.products[index]) {
          setUpdate(data, index);
        }
      });
    } finally {
      isSettingUpdate.value = false;
    }
  }

  async function getQuotationDetails(val: string, operationType: string) {
    if (!val || operationType === "add") return;

    loading.value = true;
    try {
      const res: any = await getQuotationDetailsApi({ docCode: val });
      store.setQuotationData({
        cltName: res.list.cltName,
        cltCode: res.list.cltCode,
        validityPeriod: res.list.effectiveDays,
        product: res.list.costJson,
      });
      await syncProductsWithData();
    } finally {
      loading.value = false;
    }
  }

  return { loading, getQuotationDetails };
}