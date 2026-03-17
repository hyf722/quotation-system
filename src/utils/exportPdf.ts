import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { message } from 'ant-design-vue';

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
        // 1. 处理图片跨域：将远程域名替换为当前域名（后端已做映射）
        const images = Array.from(clonedDoc.getElementsByTagName('img'));
        const currentOrigin = window.location.origin;
        images.forEach(img => {
          if (img.src && img.src.includes('img.onbus.cn')) {
            // 将 https://img.onbus.cn/xxx 替换为 http://localhost:3000/xxx (或其他生产域名)
            img.src = img.src.replace(/^https?:\/\/img\.onbus\.cn/, currentOrigin);
          }
        });

        // 2. 彻底解决 oklch 报错：遍历所有样式标签
        const styles = Array.from(clonedDoc.getElementsByTagName('style'));
        styles.forEach(s => {
          if (s.innerHTML.includes('oklch')) {
            s.innerHTML = s.innerHTML.replace(/oklch\([^)]+\)/g, '#666');
          }
        });
      }
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    const pageHeight = pdf.internal.pageSize.getHeight();

    let heightLeft = pdfHeight;
    let position = 0;

    // 第一页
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

    // 复制到剪贴板
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        if (navigator.clipboard && window.ClipboardItem) {
          const item = new ClipboardItem({ 'image/png': blob });
          await navigator.clipboard.write([item]);
          message.success('报价单图片已复制到剪贴板');
        } else {
          console.warn('浏览器不支持 ClipboardItem API');
        }
      }, 'image/png');
    } catch (clipError) {
      console.error('复制到剪贴板失败:', clipError);
    }

  } catch (error) {
    console.error('导出 PDF 失败:', error);
    throw error;
  }
}
