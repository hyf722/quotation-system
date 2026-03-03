/*
 * @Description: 公式计算工具统一导出
 * @Date: 2026-03-02 11:00:00
 * @FilePath: \quotation-system\src\utils\formula\index.ts
 */

// 核心函数
export {
  calculateFormula,
  validateFormula,
  replaceFunctions,
  buildValueMap,
  replaceParameters,
  validateExpression,
  SUPPORTED_FUNCTIONS,
  type ParameterField,
  type CalculationResult,
} from './core';

// 缓存管理
export {
  getFormula,
  clearFormulaCache,
  clearExpiredCache,
  getCacheInfo,
  preloadFormulas,
} from './cache';

// 计算器函数
export {
  calculateFormulaOnly,
  formulaResultCost,
  calcByParameterField,
  calcByParameterFieldWithBreakdown,
  computedBomProcessesRowPrice,
  batchComputedBomProcessesRowPrice,
  type RecordData,
  type RowData,
  type CostBreakdown,
} from './calculator';