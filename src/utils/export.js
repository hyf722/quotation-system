/**
 * 导出工具函数
 */

/**
 * 导出为 PDF
 * @param {Object} quotationData - 报价数据
 */
export function exportToPDF(quotationData) {
   console.log('导出PDF功能需要集成 jsPDF 库', quotationData)
   // TODO: 实现PDF导出
   // 可以使用 jspdf 或 html2canvas + jspdf
}

/**
 * 导出为 Excel
 * @param {Object} quotationData - 报价数据
 */
export function exportToExcel(quotationData) {
   console.log('导出Excel功能需要集成 xlsx 库', quotationData)
   // TODO: 实现Excel导出
   // 可以使用 xlsx 或 exceljs
}

/**
 * 导出为 Word
 * @param {Object} quotationData - 报价数据
 */
export function exportToWord(quotationData) {
   console.log('导出Word功能需要集成 docx 库', quotationData)
   // TODO: 实现Word导出
   // 可以使用 docxtemplater 或 docx
}

/**
 * 生成报价单HTML
 * @param {Object} data - 报价数据
 * @returns {string} HTML字符串
 */
export function generateQuotationHTML(data) {
   const {
      quoteNo,
      quoteDate,
      validityDate,
      productModel,
      productName,
      customerName,
      customRequirements,
      materials,
      processes,
      totalMaterialCost,
      totalProcessCost,
      totalFixedCost,
      totalCost,
      quoteAmount,
      quoterName,
      approverName
   } = data

   const materialsHTML = materials.map(m => {
      const paramsText = formatParams(m)
      return `
      <tr>
        <td>${m.name}</td>
        <td>${paramsText}</td>
        <td>${m.cost.toFixed(2)}</td>
      </tr>
    `
   }).join('')

   const processesHTML = processes.map(p => {
      return `
      <tr>
        <td>${p.name}</td>
        <td>${p.cost.toFixed(2)}</td>
      </tr>
    `
   }).join('')

   return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>报价单 - ${quoteNo}</title>
  <style>
    body {
      font-family: 'Microsoft YaHei', sans-serif;
      padding: 40px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #1890ff;
      margin: 0;
      font-size: 28px;
    }
    .header p {
      color: #666;
      margin-top: 10px;
    }
    .info {
      margin: 20px 0;
      background: #f5f5f5;
      padding: 20px;
      border-radius: 4px;
    }
    .info-item {
      margin: 8px 0;
      font-size: 14px;
    }
    .info-item strong {
      display: inline-block;
      width: 100px;
      color: #333;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    th, td {
      border: 1px solid #d9d9d9;
      padding: 12px;
      text-align: left;
    }
    th {
      background: #fafafa;
      font-weight: 600;
      color: #333;
    }
    .total {
      text-align: right;
      font-weight: 600;
      color: #ff4d4f;
    }
    .summary {
      background: #fafafa;
      padding: 20px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .summary p {
      margin: 10px 0;
      font-size: 15px;
    }
    .summary h2 {
      color: #1890ff;
      margin-top: 15px;
    }
    .signature {
      display: flex;
      justify-content: space-between;
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px dashed #d9d9d9;
    }
    .signature div {
      text-align: center;
    }
    h3 {
      color: #333;
      border-left: 4px solid #1890ff;
      padding-left: 10px;
      margin-top: 30px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>兴磊金属拉手报价单</h1>
    <p>报价单号: ${quoteNo} | 日期: ${quoteDate} | 有效期至: ${validityDate}</p>
  </div>
  
  <div class="info">
    <div class="info-item"><strong>产品型号:</strong> ${productModel || '-'}</div>
    <div class="info-item"><strong>产品名称:</strong> ${productName || '-'}</div>
    <div class="info-item"><strong>客户名称:</strong> ${customerName || '-'}</div>
    <div class="info-item"><strong>定制要求:</strong> ${customRequirements || '-'}</div>
  </div>
  
  <h3>材料清单</h3>
  <table>
    <thead>
      <tr>
        <th>材料名称</th>
        <th>规格参数</th>
        <th>成本(元)</th>
      </tr>
    </thead>
    <tbody>
      ${materialsHTML}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="2"><strong>合计</strong></td>
        <td class="total">¥${totalMaterialCost.toFixed(2)}</td>
      </tr>
    </tfoot>
  </table>
  
  <h3>工艺清单</h3>
  <table>
    <thead>
      <tr>
        <th>工艺名称</th>
        <th>成本(元)</th>
      </tr>
    </thead>
    <tbody>
      ${processesHTML}
    </tbody>
    <tfoot>
      <tr>
        <td><strong>合计</strong></td>
        <td class="total">¥${totalProcessCost.toFixed(2)}</td>
      </tr>
    </tfoot>
  </table>
  
  <div class="summary">
    <p><strong>材料成本:</strong> ¥${totalMaterialCost.toFixed(2)}</p>
    <p><strong>工艺成本:</strong> ¥${totalProcessCost.toFixed(2)}</p>
    <p><strong>固定成本:</strong> ¥${totalFixedCost.toFixed(2)}</p>
    <p><strong>总成本:</strong> ¥${totalCost.toFixed(2)}</p>
    <h2><strong>报价金额: ¥${quoteAmount.toFixed(2)}</strong></h2>
  </div>
  
  <div class="signature">
    <div>
      <p>报价人: ${quoterName || '_______'}</p>
      <p style="margin-top: 40px;">签名: __________</p>
    </div>
    <div>
      <p>审批人: ${approverName || '_______'}</p>
      <p style="margin-top: 40px;">签名: __________</p>
    </div>
  </div>
</body>
</html>
  `
}

/**
 * 格式化材料参数
 * @param {Object} material - 材料对象
 * @returns {string}
 */
function formatParams(material) {
   const { name, params } = material

   if (name === '铝板') {
      return `${params.param1}×${params.param2}×${params.param3} mm`
   } else if (name === '岩板') {
      return `${params.param1}×${params.param2} mm`
   } else if (name === '底座') {
      return `${params.param1} 个`
   }

   const values = [params.param1, params.param2, params.param3].filter(p => p)
   return values.length > 0 ? values.join(', ') : '-'
}

/**
 * 下载文件
 * @param {string} content - 文件内容
 * @param {string} filename - 文件名
 * @param {string} mimeType - MIME类型
 */
export function downloadFile(content, filename, mimeType = 'text/plain') {
   const blob = new Blob([content], { type: mimeType })
   const url = URL.createObjectURL(blob)
   const link = document.createElement('a')
   link.href = url
   link.download = filename
   link.click()
   URL.revokeObjectURL(url)
}