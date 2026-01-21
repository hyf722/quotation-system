/*
 * @Description: 
 * @Date: 2025-09-17 11:25:06
 * @LastEditTime: 2025-09-17 16:14:02
 * @FilePath: \chat-v2\src\utils\utils.js
 */
export function getFileExtension(fileName) {
    const parts = fileName.split(".");
    return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

export function getIconHref(type) {
    switch (type) {
        case 'jpg':
        case 'image':
        case 'png':
            return '#icon-tupian';
        case 'pdf':
            return '#icon-PDF';
        case 'word':
        case 'doc':
        case 'docx':
            return '#icon-word';
        case 'excel':
        case 'xls':
        case 'xlsx':
            return '#icon-excel';
        case 'zip':
        case 'rar':
            return '#icon-yasuobao';
        case 'ppt':
        case 'pptx':
            return '#icon-PPT';
        case 'txt':
            return '#icon-TXT';
        case 'download':
            return '#icon-download';
        default:
            return '#icon-wenjianjia'; // 默认图标
    }
};


export function formatFileSize(bytes) {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const size = bytes / Math.pow(k, i);
    return `${size.toFixed(size < 10 ? 2 : 0)} ${sizes[i]}`;
}
export function isImage(type) {
    const imageTypes = ["image", "jpg", "jpeg", "png", "gif", "bmp", "webp"];
    return imageTypes.includes((type || "").toLowerCase());
}

export function fileTypeToIcon(file) {
    const fileType = getFileExtension(file.name || file.fileName);
    switch (fileType) {
        case 'doc':
        case 'docx':
            return '<i class="bi bi-filetype-doc" style="color: #3b93e7"></i>';
        case 'xls':
        case 'xlsx':
            return '<i class="bi bi-filetype-exe" style="color: #479347"></i>';
        case 'ppt':
        case 'pptx':
            return '<i class="bi bi-filetype-ppt" style="color: #ea500a"></i>';
        case 'pdf':
            return '<i class="bi bi-filetype-pdf" style="color: red"></i>';
        case 'zip':
        case 'rar':
            return '<i class="bi bi-file-earmark-zip" style="color: #2a7e77"></i>';
        case 'htm':
        case 'html':
            return '<i class="bi bi-filetype-html" style="color: #369584"></i>';
        case 'txt':
            return '<i class="bi bi-filetype-txt" style="color: #5d5a5a"></i>';
        case 'mov':
        case 'mp4':
            return '<i class="bi bi-film"></i>';
        case 'mp3':
        case 'wav':
            return '<i class="bi bi-filetype-mp3"></i>';
        default:
            return '<i class="bi bi-file-earmark"></i>'; // 默认图标
    }
}


/**
 * 微信风格时间格式化
 */
export function formatWechatTime(date) {
    const now = new Date();
    const isToday = now.toDateString() === date.toDateString();

    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = yesterday.toDateString() === date.toDateString();

    const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const period = hours < 12 ? '上午' : '下午';
    const displayHour = hours % 12 === 0 ? 12 : hours % 12;

    const timeStr = `${period} ${displayHour}:${minutes}`;

    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (isToday) return timeStr;
    if (isYesterday) return `昨天 ${timeStr}`;
    if (diffDays < 7) return `${weekDays[date.getDay()]} ${timeStr}`;
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${timeStr}`;
}

/**
 * 整理聊天记录并插入微信风格的系统时间节点
 * @param {Array} messages - 原始聊天记录（需含 createTime）
 * @param {number} gapMinutes - 相邻消息间隔时间（分钟）超过此值插入系统时间
 * @returns {Array} - 处理后的聊天记录
 */
export function insertSystemTimes(messages, gapMinutes = 5) {
    const sorted = messages.slice().sort((a, b) => new Date(a.createTime) - new Date(b.createTime));
    const result = [];
    let lastTime = null;

    for (const msg of sorted) {
        const current = new Date(msg.createTime);
        if (!lastTime || (current.getTime() - lastTime.getTime()) / (1000 * 60) > gapMinutes) {
            result.push({
                system: true,
                text: formatWechatTime(current),
            });
            lastTime = current;
        }
        result.push(msg);
    }

    return result;
}