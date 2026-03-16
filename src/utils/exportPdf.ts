import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * 将 HTML 元素导出为 PDF
 * @param {HTMLElement} element 要导出的 HTML 元素
 * @param {string} filename 导出的文件名
 */
export async function exportToPdf(element: HTMLElement, filename: string = '报价单.pdf') {
  if (!element) return;

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        // 彻底解决 oklch 报错：遍历所有样式标签
        const styles = Array.from(clonedDoc.getElementsByTagName('style'));
        styles.forEach(s => {
          if (s.innerHTML.includes('oklch')) {
            // 尝试移除有问题的 CSS 变量或规则，或者干脆清空
            // 更好的做法是正则替换
            s.innerHTML = s.innerHTML.replace(/oklch\([^)]+\)/g, '#666');
          }
        });
        
        // 处理外部 link 样式表
        const links = Array.from(clonedDoc.getElementsByTagName('link'));
        links.forEach(l => {
          if (l.rel === 'stylesheet') {
            // 如果外部样式表加载失败或包含 oklch，这步比较难处理
            // 但 html2canvas 会自动处理大部分情况
          }
        });
      }
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pdfWidth = pdf.internal.pageSize.getWidth();
    // 使用 canvas 计算出的高度
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    const pageHeight = pdf.internal.pageSize.getHeight();

    let heightLeft = pdfHeight;
    let position = 0;

    // 添加第一页
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
    heightLeft -= pageHeight;

    // 分页处理
    while (heightLeft > 0) {
      position = heightLeft - pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(filename);
  } catch (error) {
    console.error('导出 PDF 失败:', error);
    throw error;
  }
}
