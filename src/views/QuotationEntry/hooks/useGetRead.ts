import { ref } from "vue";
import { useQuotationStore } from "@/stores/quotation";
import { getCostBaseApi, listRoutingApi } from "@/api/quotation/index";

export function useGetRead(
  productIndex: number,
) {
  const store = useQuotationStore();
  const product = store.products[productIndex];

  const operationField = ref<any[]>([]);
  const operationData = ref<any[]>([]);
  const listData = ref<any>({});

  let isUpdatingFromApi = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let reqSeq = 0;

  // ---- 核心请求 ----
  async function getRead(productData: any): Promise<void> {
    console.log(productData,'productData-------');
    
    if (!productData?.matCode) return;

    const mySeq = ++reqSeq;

    try {
      isUpdatingFromApi = true;

      const data = {
        matCode: productData.matCode,
        routingId: productData.routingId,
        special: productData.special,
        useDigit: productData.useDigit,
        salesUom: productData.salesUom,
        baseUom: productData.baseUom,
      };

      const res: any = await getCostBaseApi(data);

      if (mySeq !== reqSeq) return;

      listData.value = res.list;
      // debugger
      applyUpdate(res.list);
    } finally {
      if (mySeq === reqSeq) {
        queueMicrotask(() => {
          isUpdatingFromApi = false;
        });
      }
    }
  }

  // ---- 防抖版 getRead（用于 watch 触发场景）----
  function getReadDebounced(productData: any, delay = 1000): void {
    if (isUpdatingFromApi) return;
    if (!productData?.matCode) return;

    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => {
      const mySeq = ++reqSeq;
      try {
        isUpdatingFromApi = true;
        const data = {
          matCode: productData.matCode,
          routingId: productData.routingId,
          special: productData.special,
          useDigit: productData.useDigit,
          salesUom: productData.salesUom,
          baseUom: productData.baseUom,
        };
        const res: any = await getCostBaseApi(data);
        if (mySeq !== reqSeq) return;
        listData.value = res.list;
        applyUpdate(res.list);
      } catch (e) {
        if (mySeq !== reqSeq) return;
        throw e;
      } finally {
        if (mySeq === reqSeq) {
          queueMicrotask(() => { isUpdatingFromApi = false; });
        }
      }
    }, delay);
  }

  // ---- 数据落地（原 setUpdate）----
  function applyUpdate(data: any): void {
    if (!data?.product) return;
    operationField.value = data.product?.operationField || [];
    operationData.value = data.product?.data || [];

    if (product) {
      product.matCode = data.product?.matCode || null;
      product.matName = data.product?.matName || null;
    }
    data?.bom.forEach((record: any) => {
      const cost = product.materialCost
        ? product.materialCost(record)
        : calculateMaterialCost(record);
      record.cost = cost;
      
    });
    store.setRoutingOptions(
      data.product,
      productIndex,
      data.product?.routingSelect,
    );
    store.setProduct(data.product, productIndex);
    store.setMaterials(data.bom, productIndex);
    store.setBomProcesses(productIndex);
    store.setProcesses(operationField.value, productIndex, product?.routingId);
    store.setSpecialOptions(productIndex);
    store.setManagementCostList(productIndex, product?.routingId);
    store.setProductRoutingOptions(productIndex);
    // const bomCost =  product.totalCostFn();
    // console.log(bomCost,'bomCost-------');
  }

  return {
    listData,
    operationField,
    operationData,
    getRead,
    getReadDebounced,
    applyUpdate,
    isUpdatingFromApi: () => isUpdatingFromApi,
  };
}