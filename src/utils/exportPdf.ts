import html2canvas from 'html2canvas-pro';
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
    // html2canvas-pro 原生支持 oklch 等现代 CSS 特性，无需手动转换颜色，能够 100% 还原网页色彩
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        // 替换图片域名处理图片跨域，目前后端已处理
        // const images = Array.from(clonedDoc.getElementsByTagName('img'));
        // const currentOrigin = window.location.origin;
        // images.forEach(img => {
        //   if (img.src && img.src.includes('img.onbus.cn')) {
        //     img.src = img.src.replace(/^https?:\/\/img\.onbus\.cn/, currentOrigin);
        //   }
        // });
      }
    });

    // 使用 JPEG 格式并设置 0.9 的压缩率以减小体积
    const imgData = canvas.toDataURL('image/jpeg', 0.9);
    const pdf = new jsPDF('p', 'mm', 'a4');

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    const pageHeight = pdf.internal.pageSize.getHeight();

    let heightLeft = pdfHeight;
    let position = 0;

    // 第一页
    pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
    heightLeft -= pageHeight;

    // 分页处理
    while (heightLeft > 0) {
      position = heightLeft - pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(filename);

    // 复制到剪贴板
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        if (navigator.clipboard && window.ClipboardItem) {
          // 多数浏览器 ClipboardItem 支持 image/png，部分支持 image/jpeg
          const type = 'image/png';
          const item = new ClipboardItem({ [type]: blob });
          await navigator.clipboard.write([item]);
          message.success('报价单图片已复制到剪贴板');
        }
      }, 'image/png');
    } catch (clipError) {
      console.warn('复制到剪贴板失败:', clipError);
    }

  } catch (error) {
    console.error('导出 PDF 失败:', error);
    throw error;
  }
}
