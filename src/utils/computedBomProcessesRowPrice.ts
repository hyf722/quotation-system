/*
 * @Description: 
 * @Date: 2026-01-17 15:19:19
 * @LastEditTime: 2026-02-01 00:31:53
 * @FilePath: \quotation-system\src\utils\computedBomProcessesRowPrice.ts
 */
  
  import { getParameterGroupApi } from "@/api/quotation"
  import { message } from 'ant-design-vue'
  export async function computedBomProcessesRowPrice(row:any, parameterField: any[]): Promise<any> {
      // 如果 parameterGroupId 为 0，直接返回，不做处理
      if (row.parameterGroupId === 0) return row;

      try {
         const res:any = await getParameterGroupApi({ parameterGroupId: row.parameterGroupId });

         // 构建 valueMap
         const valueMap = parameterField.reduce((map, item) => {
            const key = item?.value;
            if (key) map[key] = Number(item[key]) || 0;
            return map;
         }, {});

         // 获取公式并替换公式中的变量
         let expression = res.list?.formulaReality || '';
         if (!expression) {
            console.error('未找到公式');
            return row;
         }

         console.log(valueMap,'valueMap');
         
// debugger
         // 替换公式中的变量
         Object.keys(valueMap).forEach((key) => {
            const reg = new RegExp(`\\b${key}\\b`, 'g');
            expression = expression.replace(reg, valueMap[key].toString());
         });

         // 安全校验：检查公式是否符合规则
         if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
            console.error('非法公式表达式:', expression);
            return row;
         }

         // 计算公式结果
         const formulaResult = new Function('return ' + expression)();


         console.log(formulaResult,'u4u4u4u4u44u4u',expression,row,res);
         
         // 更新 row.price，确保公式计算后的值与原始值相乘
         row.price = formulaResult* row.price || row.price;
         if(row.select){
            row.select.forEach((item:any) => {
                item.price = formulaResult* item.price || item.price;
                
            });
         }
      } catch (err) {
         console.error('公式计算失败:', err);
         message.error('公式计算失败，请检查工序绑定的计算方式是否与材料参数匹配');
      }

      return row;
   }