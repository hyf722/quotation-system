import { defineStore } from 'pinia';

interface QuotationEditInfo {
  docCode: string | null;
  type: 'add' | 'edit' | 'view' | 'copy';
}

const STORAGE_KEY = 'quotation_edit_info';

/**
 * 从 localStorage 读取初始状态
 */
function loadFromStorage(): QuotationEditInfo {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      
      // 检查是否过期（24小时）
      const hours24 = 24 * 60 * 60 * 1000;
      const isExpired = data.timestamp && (Date.now() - data.timestamp > hours24);
      
      if (!isExpired) {
        console.log('📥 从 localStorage 恢复编辑信息:', data);
        return data;
      } else {
        console.log('⏰ localStorage 中的数据已过期，清除');
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  } catch (err) {
    console.error('从 localStorage 恢复失败:', err);
    localStorage.removeItem(STORAGE_KEY);
  }
  
  return {
    docCode: null,
    type: 'add',
  };
}

/**
 * 保存到 localStorage
 */
function saveToStorage(state: QuotationEditInfo) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    console.log('💾 保存到 localStorage');
  } catch (err) {
    console.error('保存到 localStorage 失败:', err);
  }
}

export const useQuotationEditStore = defineStore('quotationEdit', {
  // ✅ 初始化时自动从 localStorage 加载
  state: (): QuotationEditInfo => loadFromStorage(),

  getters: {
    isEditMode: (state) => state.type === 'edit',
    isViewMode: (state) => state.type === 'view',
    isAddMode: (state) => state.type === 'add',
    isCopyMode: (state) => state.type === 'copy',
  },

  actions: {

    getDocCode() {
      return this.docCode;
    },
    getType() {
      return this.type;
    },
    /**
     * 设置编辑信息（自动保存到 localStorage）
     */
    setEditInfo(docCode: string | null, type: 'add' | 'edit' | 'view' | 'copy', rowData?: any) {
      this.docCode = docCode;
      this.type = type;

      console.log('💾 设置编辑信息:', {
        docCode: this.docCode,
        type: this.type,
      });

      // ✅ 自动保存到 localStorage
      saveToStorage(this.$state);
    },

    /**
     * 更新 docCode（自动保存）
     */
    updateDocCode(docCode: string) {
      this.docCode = docCode;
      if (this.type === 'add') {
        this.type = 'edit';
      }
      this.timestamp = Date.now();
      
      console.log('🔄 更新 docCode:', docCode);
      
      // ✅ 自动保存
      saveToStorage(this.$state);
    },

    updateType(type: 'add' | 'edit' | 'view' | 'copy') {
      this.type = type;
      this.timestamp = Date.now();
      console.log('🔄 更新 type:', type);
      saveToStorage(this.$state);

    },

    /**
     * 清除编辑信息（自动清除 localStorage）
     */
    clear() {
      this.docCode = null;
      this.type = 'add';
      
      // ✅ 清除 localStorage
      localStorage.removeItem(STORAGE_KEY);
      console.log('🗑️ 清除编辑信息');
    },

    /**
     * 检查并清除过期数据
     */
    checkAndClearExpired() {
      if (this.isExpired) {
        console.log('⏰ 数据已过期，自动清除');
        this.clear();
        return true;
      }
      return false;
    },

    /**
     * 手动重新加载（可选）
     */
    reload() {
      const data = loadFromStorage();
      this.docCode = data.docCode;
      this.type = data.type;
      console.log('🔄 重新加载编辑信息');
    }
  }
});