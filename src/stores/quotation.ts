import { defineStore } from "pinia";
import { ref, reactive, computed, nextTick } from "vue";
import dayjs from "dayjs";
import {
  calcByParameterField,
  formulaResultCost,
  computedBomProcessesRowPrice,
} from "@/utils/formula/index.ts";


export const useQuotationStore = defineStore("quotation", () => {
  const cltName = ref("");
  const cltCode = ref("");
  const ccCode = ref('')
  const cltType = ref('')
  const quoteDate = ref(dayjs().format("YYYY-MM-DD"));
  const customerRequirements = ref("");
  const validityPeriod = ref(30);
  const cltNameValue = ref<any>([]);
  const updateEdit = ref(Math.random());
  const updateProduct = ref([]);
  const customerCategory = ref('')
  const industry = ref('')
  const products = ref<any>([]);

  // 工厂函数：创建一个独立产品
  function createProduct(id:any) {
    const product :any = {
      id,
      productModel: ref(""),
      matName: ref(""),
      bom: ref([]),
      digit: ref(1),
      product: ref({ uomRate: 1 }),
      industry: ref("门厂"),
      salesUom: ref(""),
      baseUom: ref(""),
      routingOptions: ref([]),
      specialOptions: ref([]),
      processes: ref([]),
      customProcesses: ref([]),
      managementCost: ref([]),
      managementCostType: ref("percent"),
      depreciationCost: ref(0),
      depreciationType: ref("percent"),
      otherCost: ref(0),
      otherCostType: ref("percent"),
      pointsRate: ref(0.2),
      quoteAmount: ref(0),
      bomItemMatCode: ref([]),

      // ---- 计算 ----
      totalMaterialCost: computed(() => {
        const bomList = product.bom.value;
        let sum = 0;
        for (let i = 0; i < bomList.length; i++) {
          sum += bomList[i].cost || 0;
        }
        return sum;
      }),

      totalProcessCost: computed(() => {
        const customProcs = Array.isArray(product.customProcesses.value)
          ? product.customProcesses.value
          : [];
        let sumCheckedCost = 0;
        for (let i = 0; i < customProcs.length; i++) {
          if (customProcs[i].checked === 1)
            sumCheckedCost += Number(customProcs[i].cost) || 0;
        }
        let sumCheckedPrice = 0;
        for (let i = 0; i < customProcs.length; i++) {
          if (customProcs[i].checked)
            sumCheckedPrice += Number(customProcs[i].price) || 0;
        }
        return sumCheckedPrice * (product.digit.value || 1);
      }),

      subtotal: computed(
        () => product.totalMaterialCost.value + product.totalProcessCost.value,
      ),

      totalFixedCost: computed(() => {
        const subtotal =
          product.totalMaterialCost.value + product.totalProcessCost.value;
        const managementCost = product.managementCost.value || [];
        let total = 0;
        for (let i = 0; i < managementCost.length; i++) {
          const item = managementCost[i];
          if (item.isCalculatedBasedOnTheCostRate) {
            total += subtotal * Number(item[item.key]);
          } else {
            total += Number(item[item.key]) || 0;
          }
        }
        console.log(total, '------88888', subtotal);

        return total * (product.digit.value || 1);
      }),

      totalCost: computed(
        () => {
          const cost = product.totalMaterialCost.value +
            product.totalProcessCost.value +
            product.totalFixedCost.value;
          return Math.ceil(cost);
        }
      ),



      suggestedQuote: computed(() => {
        const profitRate = product.product.value.profitRate || 0;
        const pointsRate = product.pointsRate.value;
        //利润率
        const utilization = product.totalCost.value +
          product.totalCost.value * pointsRate;
        const price = utilization * profitRate
        // debugger
        const quoteUnitPrice = price / (product.useDigit || 1);
        let suggestedQuote = Math.ceil(quoteUnitPrice) * (product.useDigit || 1);
        // 向上取整到整数
        const formulaReality = product.product.value.formulaReality
          if(!formulaReality && suggestedQuote == 0){
            suggestedQuote =   Math.ceil(product.product.value.purchasePrice) * (product.useDigit || 1)
          }
          console.log(product.useDigit,suggestedQuote,'========================');
          
        return Math.ceil(suggestedQuote);
      }),


      //报价单价
      quoteUnitPrice: computed(() => {
        const profitRate = product.product.value.profitRate || 0;
        const pointsRate = product.pointsRate.value;
        //利润率
        const utilization = product.totalCost.value +
          product.totalCost.value * pointsRate;
        const price = utilization * profitRate
        // debugger
        const quoteUnitPrice = price / (product.useDigit || 1);
        return Math.ceil(quoteUnitPrice);
      }),

      materialCost(record:any) {
        return calcByParameterField(
          record.formulaReality,
          record.parameterField,
          record.purchasePrice,
          product.digit.value,
          record,
        );
      },

      bomMaterialCost(record:any) {
        return formulaResultCost(
          record.formulaReality,
          record.parameterField,
          record.purchasePrice,
          record,
        );
      },

      addMaterial(material:any) {
        const newId = Math.max(...product.bom.value.map((m:any) => m.id), 0) + 1;
        product.bom.value.push({ id: newId, ...material });
      },

      removeMaterial(index:any) {
        if (index >= 0) product.bom.value.splice(index, 1);
        product.bomItemMatCode.value.splice(index, 1);
      },

      copyMaterial(id:any) {
        const item = product.bom.value.find((m:any) => m.id === id);
        if (!item) return;
        const newId = Math.max(...product.bom.value.map((m:any) => m.id), 0) + 1;
        product.bom.value.push({ ...item, id: newId });
      },

      updateMaterial(index:any, data:any) {
        const item = product.bom.value[index];
        if (item) Object.assign(item, data);
      },

      addCustomProcess(proc:any) {
        const newId =
          Math.max(...product.customProcesses.value.map((p:any) => p.id), 0) + 1;
        product.customProcesses.value.push({ id: newId, ...proc });
      },

      removeCustomProcess(id:any) {
        const idx = product.customProcesses.value.findIndex((p:any) => p.id === id);
        if (idx >= 0) product.customProcesses.value.splice(idx, 1);
      },

      reset() {
        product.productModel.value = "";
        product.matName.value = "";
        product.bom.value = [];
        product.processes.value = [];
        product.customProcesses.value = [];
        product.managementCost.value = 0;
        product.depreciationCost.value = 0;
        product.otherCost.value = 0;
        product.pointsRate.value = 15;
        product.quoteAmount.value = 0;
      },
    };
    return product;
  }

  // ---- 多产品管理 ----
  function setRoutingOptions(product:any, index:any, routingList:any[]) {
    if (!product) return;
    let routingOptions = routingList || []
    if (routingOptions?.length === 0) {
      routingOptions = product.routingSelect
    }
    products.value[index].productRouting = routingOptions;
    products.value[index].routingId = product.routingId
  }

  function setProductRoutingOptions(index:any) {
    const product:any = products.value[index].product;
    products.value[index].productRouting = product?.routingSelect || [];
  }

  function setSpecialOptions(index:any) {
    const productItem:any = products.value[index];
    const source:any = productItem?.product;
    if (!Array.isArray(source?.specialList)) {
      productItem.specialList = [];
      productItem.special = undefined;
      return;
    }
    productItem.specialList = source.specialList.map((item:any) => ({
      label: item,
      value: item,
    }));
    productItem.special = source.special;
  }



  function bomUpdateProcessesDefaultValue(row:any, index:any, rowIndex:any) {
    const product:any = products.value[index];
    if (!product) return;
    const digit = Number(product.digit?.value ?? product.digit) || 1;
    const bomItem = product.bom?.[rowIndex];
    if (!bomItem) return;
    if (Array.isArray(bomItem.processes)) {
      for (let i = 0; i < bomItem.processes.length; i++) {
        const proc = bomItem.processes[i];
        const key = proc.value;
        if (!key) continue;
        const rawValue = Number(row[key]) || 0;
        proc[key] = rawValue;
        proc.cost = rawValue * digit;
      }
    }
    if (Array.isArray(bomItem.parameterField)) {
      for (let i = 0; i < bomItem.parameterField.length; i++) {
        const param = bomItem.parameterField[i];
        const key = param.value;
        if (!key) continue;
        param[key] = row[key] || param.defaultValue || 0;
        if (param.dataType === "下拉类型") {
          for (let j = 0; j < param.dropDown.length; j++) {
            if (param.dropDown[j].dropDownId == param.dropDownId) {
              param[key] = param.dropDown[j].price;
            }
          }
        }

      }
    }
  }

  async function setBomProcesses(indexRow:any) {
    const product:any = products.value[indexRow];
    product.bomItemMatCode = [];
    if (!product?.bom) return;
    const bomTemp = await Promise.all(
      product.bom.map(async (item:any, bomIndex:any) => {
        if (!item?.operationField)
          return item;
        const routingKey = item.routingId;
        //   if (!routingKey) return item;
        const operationField = item.operationField[routingKey] || [];
        const parameterField = item.parameterField || [];
        product.bomItemMatCode.push(item.matCode || "");
        operationField.forEach((p:any) => {
          p.checked = Number(p.isKeyInput) === 1;
        });
        const processes = await Promise.all(
          operationField.map(async (proc:any) => {
            const row = await computedBomProcessesRowPrice(
              proc,
              parameterField,
            );
            if (row.operationType === 2) {
              row.price =
                row?.select?.find(
                  (d) => d.operationDropDownId === row.operationDropDownId,
                )?.price || 0;
            }
            return { ...row, };
          }),
        );
        const specialOptions =
          item.specialList?.map((s:any) => ({ label: s, value: s })) || [];


        const selectedRow = item.specialData?.[item.special] || item.data[routingKey];

        if (selectedRow)
          bomUpdateProcessesDefaultValue(selectedRow, indexRow, bomIndex);
        const administrativeCost =
          item.administrativeExpenses?.[routingKey]?.map((i:any) => ({
            ...i,
            defaultValue: i.defaultValue || i.amount || 0,
            sumCost: 0
          })) || [];
        return {
          ...item,
          id: Math.random().toString(36).substring(2),
          processes,
          administrativeCost,
          specialOptions,
        };
      }),
    );
    product.bom.value = bomTemp || [];
  }

  async function updateItemBomProcesses(item:any, indexRow:any, itemIndex:any) {
    if (!item?.operationField)
      return item;
    const routingKey = item.routingId;
    //   if (!routingKey) return item;
    const operationField = item.operationField[routingKey] || [];
    const parameterField = item.parameterField || [];
    operationField.forEach((p:any) => {
      p.checked = Number(p.isKeyInput) === 1;
    });
    const processes = await Promise.all(
      operationField.map(async (proc:any) => {
        const row = await computedBomProcessesRowPrice(
          proc,
          parameterField,
        );
        if (row.operationType === 2) {
          row.price =
            row?.select?.find(
              (d) => d.operationDropDownId === row.operationDropDownId,
            )?.price || 0;
        }
        return { ...row, };
      }),
    );
    const specialOptions =
      item.specialList?.map((s:any) => ({ label: s, value: s })) || [];


    const selectedRow = item.specialData?.[item.special] || item.data[routingKey];

    if (selectedRow)
      bomUpdateProcessesDefaultValue(selectedRow, indexRow, itemIndex);
    const administrativeCost =
      item.administrativeExpenses?.[routingKey]?.map((i:any) => ({
        ...i,
        defaultValue: i.defaultValue || i.amount || 0,
        sumCost: 0
      })) || [];
    return {
      ...item,
      id: Math.random().toString(36).substring(2),
      processes,
      administrativeCost,
      specialOptions,
    };

  }



  function setProcesses(operationField:any, index:any, routingId:any) {
    if (!operationField) return;
    const processes:any = operationField[routingId] || [];
    const parameterField = products.value[index].product?.parameterField || [];
    for (let i = 0; i < processes.length; i++) {
      const proc = processes[i];
      if (proc.operationType === 2) {
        proc.price =
          proc?.select?.find(
            (d:any) => d.operationDropDownId === proc.operationDropDownId,
          )?.price || 0;
      }
      proc.cost = proc.defaultValue || 0;
      computedBomProcessesRowPrice(proc, parameterField).then((row:any) =>
        Object.assign(proc, row, {
          checked: proc.isKeyInput === 1 ? true : false,
        }),
      );
    }
    products.value[index].customProcesses = processes;
  }

  function setManagementCostList(index:any, routingId:any) {
    const product:any = products.value[index].product;
    if (!routingId) return;
    const apiList = product.administrativeExpenses?.[routingId] || [];
    if (!Array.isArray(apiList)) return;
    products.value[index].managementCost = apiList.map((item) => {
      const value = item.defaultValue ?? item.amount ?? 0;

      return {
        ...item,
        [item.key]: value,
        defaultValue: value,
        sumCost: 0,
      };
    });
  }

  function setMaterials(apiList:any, index:any) {
    if (!apiList || !Array.isArray(apiList)) return;
    products.value[index].bom = apiList;
  }

  function setProduct(row:any, index:any) {
    if (!row) {
      products.value[index].product = null;
      products.value[index].baseUom = "";
      products.value[index].salesUom = "";
      products.value[index].baseDigit = 1;
      // products.value[index].useDigit = 1;
      return;
    }
    products.value[index].product = row;
    products.value[index].baseUom = row.baseUom;
    products.value[index].salesUom = row.salesUom;
    products.value[index].baseDigit = row.baseDigit || 1;
    products.value[index].useDigit = row.useDigit || 1;
  }

  function setCustomProcesses(apiList:any, index:any) {
    products.value[index].customProcesses = apiList;
  }

  function addProduct() {
    const newId = Math.max(...products.value.map((p:any) => p.id), 0) + 1;
    products.value.push(createProduct(newId));
  }

  const quoteNo = computed(
    () =>
      `XL-${dayjs(quoteDate.value).format("YYYYMMDD")}${Math.floor(
        Math.random() * 1000,
      )
        .toString()
        .padStart(3, "0")}`,
  );
  const validityDate = computed(() =>
    dayjs(quoteDate.value)
      .add(validityPeriod.value, "day")
      .format("YYYY-MM-DD"),
  );

  function resetAll() {
    cltName.value = "";
    cltNameValue.value = null;
    cltCode.value = "";
    customerRequirements.value = "";
    validityPeriod.value = 30;
    quoteDate.value = dayjs().format("YYYY-MM-DD");
    products.value.forEach((product:any) => {
      product.productModel = [];
      product.routingId = null;
      product.matCode = null;
      product.special = null;
      product.processes = [];
      product.customProcesses = [];
      product.bom = [];
      product.managementCost = [];
      product.routingOptions = [];
      product.pointsRate = 12.5;
      product.quoteAmount = 0;
      product.digit = 1;
    });
    products.value = [createProduct(1)];
  }

  function setQuotationData(data:any) {
    cltName.value = data.cltName || "";
    cltCode.value = data.cltCode || "";
    customerCategory.value = data.customerCategory || "";
    industry.value = data.industry || "";
    ccCode.value = data.ccCode;
    customerRequirements.value = data.customerRequirements || "";
    validityPeriod.value = data.validityPeriod || 30;
    cltNameValue.value = data.cltName ? [...data.cltName] : null;
    updateProduct.value = data.product?.map((item:any) => ({ ...item })) || [];
    updateEdit.value = Math.random();
  }

  async function updateBomItem(index:any, itemIndex:any, itemId:any, newData:any) {
    const product:any = products.value[index];
    if (!product?.bom) return;
    const row = await updateItemBomProcesses(newData, index, itemIndex);
    if (itemIndex === -1) return;
    product.bom[itemIndex] = Object.assign(product.bom[itemIndex], row);
  }


  function updateBomUseDigit(listData:any, index:any) {
    const bom = listData.bom || [];
    // 强制更新
    const product:any = products.value[index];
    product.product.profitRate = listData?.product?.profitRate;
    product.baseDigit = listData?.product?.baseDigit;
    products.value[index].digit = listData?.product?.baseDigit;
    //根据bom,判断条件是matCode相同，更新product.bom的useDigit
    if (!product?.bom) return;
    product.bom.forEach((item:any, i:any) => {
      product.bom[i].useDigit = bom[i].useDigit;
    });
    console.log('---5050-33');

  }


  function resetProduct(product:any) {
    // 基础字段
    product.matCode = "";
    product.matName = "";
    product.special = ''
    product.routingId = null
    // 数组（必须 .value）
    product.product = [];
    product.bom = [];
    product.processes = [];
    product.customProcesses = [];
    product.managementCost = [];
    product.routingOptions.value = [];
    product.specialOptions.value = [];
  }


  function removeProduct(index:any) {
    // 找到索引
    products.value.splice(index, 1);
    updateProduct.value.splice(index, 1);
    console.log(products.value);

  }


  function clearProducts() {
    cltName.value = "";
    cltCode.value = "";
    customerRequirements.value = "";
    validityPeriod.value = 30;
    quoteDate.value = dayjs().format("YYYY-MM-DD");
    cltNameValue.value = [];
    // 👇 核心：直接重建 products
    products.value = [createProduct(1)];
  }
  return {
    products,
    addProduct,
    removeProduct,
    cltName,
    cltCode,
    ccCode,
    customerCategory,
    industry,
    quoteDate,
    cltNameValue,
    customerRequirements,
    validityPeriod,
    quoteNo,
    validityDate,
    setMaterials,
    setCustomProcesses,
    setProcesses,
    setRoutingOptions,
    setSpecialOptions,
    setManagementCostList,
    setBomProcesses,
    setProduct,
    computedBomProcessesRowPrice,
    setProductRoutingOptions,
    bomUpdateProcessesDefaultValue,
    createProduct,
    resetAll,
    setQuotationData,
    updateProduct,
    updateEdit,
    updateBomItem,
    updateBomUseDigit,
    resetProduct,
    clearProducts,
  };
});
