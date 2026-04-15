import { ref, nextTick } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { getQuotationDetailsApi } from "@/api/quotation";
import { useGetRead } from "./useGetRead";
import { useTableColumns } from "./useTableColumns";



const {  generateDynamicColumns } = useTableColumns();

export function useQuotationLoad() {
  const store = useQuotationStore();
  const loading = ref(false);
  const isSettingUpdate = ref(false);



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
          
          const { applyUpdate } = useGetRead(index);
          nextTick(() => {
            applyUpdate(data);
          });
        }
      });
      console.log(store.products);
      generateDynamicColumns()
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
        customerCategory: res.list.cltType || "",
        industry: res.list.industry || "",
        ccCode: res.list.ccCode,
        cltNameValue: res.list.cltName || "",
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