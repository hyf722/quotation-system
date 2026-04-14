/**
 * 材料成本计算工具函数
 */


// ---------- normalizeFormula ----------
// 按你给定的分段规则：遇到运算符，用该运算符把前面累积的项用 '*' 连接
function normalizeFormula(expr: string) {
   expr = (expr || '').replace(/^!format2\s*/, '').trim();
   if (!expr) return '';

   const tokens = expr.split(/\s+/);
   const ops = ['+', '-', '*', '/'];

   let buffer = [];      // 当前段的数字/变量（array）
   let result = [];      // 完整表达式片段（array）
   let lastOp = null;    // 上一个操作符（字符串）

   for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (!ops.includes(t)) {
         buffer.push(t);
      } else {
         if (buffer.length > 0) {
            const seg = buffer.join('*');
            if (lastOp === null) result.push(seg);
            else result.push(lastOp + seg);
         }
         buffer = [];
         lastOp = t;
      }
   }

   if (buffer.length > 0) {
      const seg = buffer.join('*');
      if (lastOp === null) result.push(seg);
      else result.push(lastOp + seg);
   }

   // 最终结果：去掉多余空格，例如 "2*5 +3" -> "2*5+3"
   return result.join('');
}

// ---------- Tokenizer ----------
// 支持：数字（含小数）、变量名、运算符 + - * /、括号 ( )
function tokenize(expr:any) {
   const tokens = [];
   const re = /\s*([A-Za-z_]\w*|\d+(\.\d+)?|[()+\-*/])\s*/g;
   let m;
   let idx = 0;
   while ((m = re.exec(expr)) !== null) {
      tokens.push(m[1]);
      idx = re.lastIndex;
   }
   // If nothing matched but expr not empty -> invalid characters
   const joined = tokens.join('');
   if (joined.length !== expr.replace(/\s+/g, '').length) {
      throw new Error('公式包含非法字符或格式错误: ' + expr);
   }
   return tokens;
}

// ---------- Shunting-yard to RPN (支持一元负号 u- ) ----------
function toRPN(tokens:any) {
   const output = [];
   const opStack = [];

   const precedence = {
      'u-': 4, // unary minus
      '*': 3,
      '/': 3,
      '+': 2,
      '-': 2
   };
   const rightAssoc = { 'u-': true };

   function isOperator(t:any) { return ['+', '-', '*', '/', 'u-'].includes(t); }

   for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];

      if (/^\d+(\.\d+)?$/.test(t) || /^[A-Za-z_]\w*$/.test(t)) {
         // number or variable
         output.push(t);
      } else if (t === '(') {
         opStack.push(t);
      } else if (t === ')') {
         while (opStack.length && opStack[opStack.length - 1] !== '(') {
            output.push(opStack.pop());
         }
         if (!opStack.length) throw new Error('括号不匹配');
         opStack.pop(); // pop '('
      } else if (['+', '-', '*', '/'].includes(t)) {
         // detect unary minus: if '-' and (it's at start or previous is operator or '(')
         let op = t;
         if (t === '-') {
            const prev = i === 0 ? null : tokens[i - 1];
            if (prev === null || (isOperator(prev) || prev === '(')) {
               op = 'u-';
            }
         }

         while (opStack.length) {
            const top = opStack[opStack.length - 1];
            if (!isOperator(top)) break;
            const pTop = precedence[top], pOp = precedence[op];
            if ((rightAssoc[op] && pOp < pTop) || (!rightAssoc[op] && pOp <= pTop)) {
               output.push(opStack.pop());
            } else break;
         }
         opStack.push(op);
      } else {
         throw new Error('未知 token: ' + t);
      }
   }

   while (opStack.length) {
      const top = opStack.pop();
      if (top === '(' || top === ')') throw new Error('括号不匹配');
      output.push(top);
   }

   return output;
}

// ---------- Evaluate RPN ----------
// context: { varName: number, ... }
// throws on unknown variable or division by zero
function evalRPN(rpn:any, context:any) {
   const stack:any[] = [];

   for (let i = 0; i < rpn.length; i++) {
      const t = rpn[i];
      if (/^\d+(\.\d+)?$/.test(t)) {
         stack.push(parseFloat(t));
      } else if (/^[A-Za-z_]\w*$/.test(t)) {
         if (!(t in context)) throw new Error(`未知变量: ${t}`);
         const v = context[t];
         if (typeof v !== 'number') throw new Error(`变量 ${t} 必须是数字`);
         stack.push(v);
      } else if (t === 'u-') {
         if (stack.length < 1) throw new Error('一元运算缺少操作数');
         const a = stack.pop();
         stack.push(-a);
      } else if (['+', '-', '*', '/'].includes(t)) {
         if (stack.length < 2) throw new Error('二元运算缺少操作数');
         const b = stack.pop();
         const a = stack.pop();
         if (t === '+') stack.push(a + b);
         else if (t === '-') stack.push(a - b);
         else if (t === '*') stack.push(a * b);
         else if (t === '/') {
            if (b === 0) throw new Error('除以零错误');
            stack.push(a / b);
         }
      } else {
         throw new Error('未知 RPN 操作符: ' + t);
      }
   }

   if (stack.length !== 1) throw new Error('表达式无法求值（操作数残留）');
   return stack[0];
}

// ---------- 主函数 calcFormula ----------
// options: { debug: false }
// 如果 debug 为 true，返回 { result, normalized, tokens, rpn }
function calcFormula(expr:any, context:any = {}, options:any = {}) {
   const debug = !!options.debug;
   const normalized = normalizeFormula(expr);
   if (!normalized) {
      if (debug) return { result: null, normalized: '', tokens: [], rpn: [] };
      throw new Error('空公式');
   }

   const tokens = tokenize(normalized);
   const rpn = toRPN(tokens);
   const result = evalRPN(rpn, context);

   if (debug) return { result, normalized, tokens, rpn };
   return result;
}

// 导出（CommonJS / 浏览器均可）
if (typeof module !== 'undefined' && module.exports) {
   module.exports = { normalizeFormula, tokenize, toRPN, evalRPN, calcFormula };
}




/**
 * 计算材料成本
 * @param {Object} material - 材料对象
 * @returns {number} 成本
 */
export function calculateMaterialCost(material:any) {
   const { formula, params, price, method } = material
   
   if (!price || price <= 0) return 0
   try {
      calculateCost(params, price, method, formula)
   } catch (error) {
      console.error('计算材料成本失败:', error)
      return 0
   }
}

function calculateCost(params:any,  price:number, method:string, formula:string) {

   const normalized = calcFormula(formula, {
      ...params,
      price
   })
   return normalized

}

/**
 * 计算固定成本
 * @param {number} subtotal - 小计金额
 * @param {number} cost - 成本值
 * @param {string} type - 类型 'percent' 或 'fixed'
 * @returns {number}
 */
export function calculateFixedCost(subtotal:number, cost:number, type:string) {
   if (type === 'percent') {
      return subtotal * cost / 100
   }
   return cost || 0
}

/**
 * 计算总成本
 * @param {number} materialCost - 材料成本
 * @param {number} processCost - 工艺成本
 * @param {number} fixedCost - 固定成本
 * @returns {number}
 */
export function calculateTotalCost(materialCost:number, processCost:number, fixedCost:number) {
   return (materialCost || 0) + (processCost || 0) + (fixedCost || 0)
}

/**
 * 计算报价金额
 * @param {number} totalCost - 总成本
 * @param {number} profitRate - 利润率
 * @returns {number}
 */
export function calculateQuoteAmount(totalCost:number, profitRate:number) {
   return totalCost * (1 + profitRate / 100)
}

/**
 * 计算实际利润率
 * @param {number} quoteAmount - 报价金额
 * @param {number} totalCost - 总成本
 * @returns {number}
 */
export function calculateActualProfitRate(quoteAmount:number, totalCost:number) {
   if (totalCost === 0) return 0
   return ((quoteAmount - totalCost) / totalCost) * 100
}