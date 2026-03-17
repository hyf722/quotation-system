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
        // 1. 处理图片跨域
        const images = Array.from(clonedDoc.getElementsByTagName('img'));
        const currentOrigin = window.location.origin;
        images.forEach(img => {
          if (img.src && img.src.includes('img.onbus.cn')) {
            img.src = img.src.replace(/^https?:\/\/img\.onbus\.cn/, currentOrigin);
          }
        });

        // 2. 改进 oklch 颜色处理：html2canvas 不支持 oklch，会导致颜色丢失或报错
        // 之前的逻辑将其统一转为 #666 导致彩色变黑，现在改为更接近主题色的蓝色 fallback (#60a5fa)
        // 并且只针对可能存在的 oklch 进行替换，尽量保留原意
        const styles = Array.from(clonedDoc.getElementsByTagName('style'));
        styles.forEach(s => {
          if (s.innerHTML.includes('oklch')) {
            // 将常用的蓝色系 oklch 替换为标准的 Hex 蓝色，避免全部变黑
            s.innerHTML = s.innerHTML.replace(/oklch\(0\.5882\s+0\.158\s+251\.52\)/g, '#60a5fa');
            s.innerHTML = s.innerHTML.replace(/oklch\(0\.4459\s+0\.202\s+251\.52\)/g, '#2563eb');
            // 其他通用的 oklch 替换为一个相对中性的颜色，而不是深黑色
            s.innerHTML = s.innerHTML.replace(/oklch\([^)]+\)/g, '#60a5fa');
          }
        });
      }
    });

    // 使用 JPEG 格式并设置 0.8 的压缩率以减小体积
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

    // 复制到剪贴板 (剪贴板通常对 PNG 支持更好，这里保持 PNG 或尝试 JPEG)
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
