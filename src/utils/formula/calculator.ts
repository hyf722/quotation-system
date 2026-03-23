/*
 * @Description: 公式计算器（统一入口）
 * @Date: 2026-03-02 11:00:00
 * @FilePath: \quotation-system\src\utils\formula\calculator.ts
 */

import {
  calculateFormula,
  type ParameterField,
  type CalculationResult,
} from "./core";
import { getFormula } from "./cache";
import { useAdditionalCosts } from "@/hooks/useAdditionalCosts.ts";

/* ==================== 接口定义 ==================== */

/**
 * 记录数据接口
 */
export interface RecordData {
  useDigit?: number;
  processes?: Array<{
    checked: boolean;
    price: number;
    name?: string;
  }>;
  administrativeCost?: Array<{
    isCalculatedBasedOnTheCostRate: boolean;
    defaultValue: number;
    name?: string;
    cost?: number;
    administrativeMinAmount?: number;
    sumCost?: number;
  }>;
  [key: string]: any;
}

/**
 * 行数据接口（BOM/工序）
 */
export interface RowData {
  parameterGroupId?: number;
  useDigit?: number;
  basePrice?: number;
  price: number;
  select?: Array<{
    basePrice?: number;
    price: number;
    [key: string]: any;
  }>;
  [key: string]: any;
}

/**
 * 成本明细接口
 */
export interface CostBreakdown {
  baseCost: number; // 基础成本
  processesCost: number; // 工序费用
  administrativeCost: number; // 管理费用
  totalCost: number; // 总成本
}

/* ==================== 计算函数 ==================== */

/**
 * 计算公式结果（纯公式计算，不含单价）
 * @param formulaReality 公式
 * @param parameterField 参数字段数组
 * @returns 公式计算结果
 */
export function calculateFormulaOnly(
  formulaReality: string,
  parameterField: ParameterField[],
): number {
  if (!formulaReality || !formulaReality.trim()) {
    return 0;
  }

  const result = calculateFormula(formulaReality, parameterField);
  return result.success ? Number(result.result.toFixed(4)) : 0;
}

/**
 * 计算公式结果成本（公式结果 × 单价）
 * @param formulaReality 公式
 * @param parameterField 参数字段数组
 * @param purchasePrice 单价
 * @returns 公式结果 × 单价
 */
export function formulaResultCost(
  formulaReality: string,
  parameterField: ParameterField[],
  purchasePrice: number = 1,
  record: any,
): number {
  const minSalesPrice = Number(record?.minSalesPrice) || 0;

  const applyMinSalesPrice = (val: number) =>
    minSalesPrice > 0 ? Math.max(val, minSalesPrice) : val;

  const round4 = (val: number) => Number(val.toFixed(4));

  // 无公式：直接用采购价（或传入的 purchasePrice）作为基础价
  if (!formulaReality || !formulaReality.trim()) {
    const base = Number(purchasePrice) || 0;
    return round4(applyMinSalesPrice(base));
  }

  // 有公式：按你原逻辑，purchasePrice 不参与（乘数固定为 1）
  const { totalAdditionalCosts } = useAdditionalCosts(parameterField);
  const { result } = calculateFormula(formulaReality, parameterField);

  const salesPrice = applyMinSalesPrice(Number(result) || 0);
  const formulaResult = salesPrice ? salesPrice + (Number(totalAdditionalCosts.value) || 0) : 0;

  return round4(formulaResult); // * 1
}

/**
 * 计算总成本（包含基础成本、工序费用、管理费用）
 * @param formulaReality 公式
 * @param parameterField 参数字段数组
 * @param purchasePrice 单价
 * @param digit 数量（已废弃，使用 record.useDigit）
 * @param record 记录数据
 * @returns 总成本
 */
export function calcByParameterField(
  formulaReality: string,
  parameterField: ParameterField[],
  purchasePrice: number = 1,
  digit: number = 1,
  record: RecordData = {},
): number {
  console.log("🔵 ===== 开始计算总成本 =====");

  let price = Number(purchasePrice) || 0;
  const useDigit = record.useDigit || digit || 1;
  const hasFormula = Boolean(formulaReality && formulaReality.trim());

  let baseCost = 0;

  const minSalesPrice = Number(record?.minSalesPrice) || 0;
  const applyMinSalesPrice = (val: number) =>
    minSalesPrice > 0 ? Math.max(val, minSalesPrice) : val;
  if (hasFormula) {
    console.log("📝 使用公式计算基础成本");
    const result = calculateFormula(formulaReality, parameterField);
    const { totalAdditionalCosts } = useAdditionalCosts(parameterField);

    const formulaResult = result.success
      ? (Number(result.result) || 0) + (Number(totalAdditionalCosts.value) || 0)
      : 0;
    const unitBase = applyMinSalesPrice(formulaResult);
    baseCost = unitBase * useDigit;

    console.log("📊 公式结果(单件):", formulaResult, "兜底后(单件):", unitBase, "基础成本:", baseCost);
  } else {
    console.log("📝 无公式，使用单价计算");
    const unitBase = applyMinSalesPrice(price);
    baseCost = unitBase * useDigit;

    console.log("📊 单价(单件):", price, "兜底后(单件):", unitBase, "基础成本:", baseCost);
  }

  /* ================== 2️⃣ 工序费用 ================== */
  const processes = record.processes || [];
  console.log(processes, "工序列表:");

  const processesCost = processes.reduce((sum, proc) => {
    if (proc.checked) {
      const procPrice = Number(proc.price) || 0;
      console.log("  ✅ 工序:", proc.name || "未命名", "价格:", procPrice);
      return sum + procPrice;
    }
    return sum;
  }, 0);

  const totalProcessesCost = processesCost * useDigit;
  console.log("🔧 工序总费用:", totalProcessesCost);

  /* ================== 3️⃣ 管理费用 ================== */
  const administrativeCost = record.administrativeCost || [];
  const totalAdministrativeCost = administrativeCost.reduce((sum, admin) => {
    const defaultValue = Number(admin.defaultValue) || 0;

    if (admin.isCalculatedBasedOnTheCostRate) {
      let cost = defaultValue * baseCost;
      console.log(
        "  💼 管理费（比率）:",
        admin.name || "未命名",
        "比率:",
        defaultValue,
        "成本:",
        cost,
      );
      if(admin.administrativeMinAmount){
        cost =  Math.max(cost, admin.administrativeMinAmount)
      }
      admin.sumCost = sum + cost;
      return sum + cost;
    } else {
      console.log(
        "  💼 管理费（固定）:",
        admin.name || "未命名",
        "金额:",
        defaultValue,
      );
      admin.sumCost = sum + defaultValue;
      return sum + defaultValue;
    }
  }, 0);

  console.log("💼 管理费总计:", totalAdministrativeCost);
  const { totalAdditionalCosts } = useAdditionalCosts(parameterField);
  /* ================== 4️⃣ 合计 ================== */
  const total = baseCost + totalProcessesCost + totalAdministrativeCost;
  console.log("💰 总成本:", total);
  console.log("🔵 ===== 计算完成 =====");

  return Number(total.toFixed(4));
}

/**
 * 应用公式倍数到价格
 * @param row 行数据
 * @param multiplier 倍数
 */
function applyPriceMultiplier(row: RowData, multiplier: number): void {
  // 1. 锁定 basePrice
  const basePrice = row.basePrice ?? row.price;
  row.basePrice = basePrice;

  // 2. 计算主价格
  row.price = basePrice * multiplier;

  // 3. 计算下拉选项价格
  if (Array.isArray(row.select)) {
    row.select.forEach((opt) => {
      const optBase = opt.basePrice ?? opt.price;
      opt.basePrice = optBase;
      opt.price = optBase * multiplier;
    });
  }
}

/**
 * 计算 BOM/工序行价格
 * @param row 行数据
 * @param parameterField 参数字段数组
 * @returns 计算后的行数据
 */
export async function computedBomProcessesRowPrice(
  row: RowData,
  parameterField: ParameterField[],
): Promise<RowData> {
  if (!row || !row.parameterGroupId || row.parameterGroupId === 0) {
    return row;
  }

  const groupId = row.parameterGroupId;
  const useDigit = Number(row.useDigit ?? 1);

  console.log(`🔵 ===== 计算行价格 =====`);
  console.log("参数组 ID:", groupId);
  console.log("数量:", useDigit);

  try {
    // 获取公式
    const formulaReality = await getFormula(groupId);

    // 无公式：使用数量作为倍数
    if (!formulaReality) {
      console.log("📝 无公式，使用数量:", useDigit);
      applyPriceMultiplier(row, useDigit);
      console.log("💰 计算后价格:", row.price);
      console.log("🔵 ===== 计算完成 =====");
      return row;
    }

    // 有公式：计算公式结果作为倍数
    console.log("📝 使用公式:", formulaReality);
    const result = calculateFormula(formulaReality, parameterField);

    const multiplier = result.success ? result.result : 1;
    console.log("📊 公式结果（倍数）:", multiplier);
    
    applyPriceMultiplier(row, multiplier);
    console.log("💰 计算后价格:", row.price);
    console.log("🔵 ===== 计算完成 =====");
  } catch (err) {
    console.error("❌ 行价格计算异常:", err);
  }

  return row;
}

/**
 * 批量计算 BOM/工序行价格
 * @param rows 行数据数组
 * @param parameterField 参数字段数组
 * @returns 计算后的行数据数组
 */
export async function batchComputedBomProcessesRowPrice(
  rows: RowData[],
  parameterField: ParameterField[],
): Promise<RowData[]> {
  console.log("🔄 批量计算行价格，共", rows.length, "行");

  const results = await Promise.all(
    rows.map((row) => computedBomProcessesRowPrice(row, parameterField)),
  );

  console.log("✅ 批量计算完成");
  return results;
}
