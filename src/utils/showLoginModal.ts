import { createVNode, render, AppContext, ComponentInternalInstance } from 'vue';
import LoginModal from '@/components/modals/LoginModal.vue';

// 定义容器和组件实例变量
let container: HTMLElement | null = null;
let componentInstance: ComponentInternalInstance | null = null;
let _appContext: AppContext | null = null;

// 用于存储当前的关闭回调函数
let currentAfterClose: (() => void) | null = null;

/**
 * 初始化登录弹窗配置
 * 在 main.js 中调用，用于获取应用上下文
 * @param app Vue 应用实例
 */
export const setupLoginModal = (app: any) => {
  _appContext = app._context;
};

/**
 * 内部使用的关闭回调处理函数
 * 当组件触发 afterClose 事件时调用此函数
 */
const handleAfterClose = () => {
  if (currentAfterClose) {
    try {
      currentAfterClose();
    } catch (e) {
      console.error('Error in afterClose callback:', e);
    }
    // 每次调用后重置回调，避免重复触发（根据需求可选，这里选择重置以保证每次调用的独立性）
    currentAfterClose = null;
  }
};

/**
 * 显示登录弹窗
 * @param options 配置选项，包含 afterClose 回调
 */
export const showLoginModal = (options?: { afterClose?: () => void }) => {
  // 当前登录弹窗会在会话失效时弹出，但是当已经在路由为/login的页面时，不需要再弹出登录弹窗
  if (window.location.pathname === '/login') return;

  // 更新当前的关闭回调
  if (options?.afterClose) {
    currentAfterClose = options.afterClose;
  }

  // 如果容器和实例已存在，直接打开
  if (container && componentInstance) {
    if (componentInstance.exposed && componentInstance.exposed.open) {
      componentInstance.exposed.open();
    }
    return;
  }

  // 创建新的容器节点
  container = document.createElement('div');
  document.body.appendChild(container);

  // 创建虚拟节点，并传入 props
  // 注意：这里传入 onAfterClose 处理函数，它会调用 currentAfterClose
  const vnode = createVNode(LoginModal, {
    onAfterClose: handleAfterClose
  });

  // 如果有应用上下文，挂载到虚拟节点（确保能使用插件如 ant-design-vue）
  if (_appContext) {
    vnode.appContext = _appContext;
  }

  // 渲染虚拟节点到容器
  render(vnode, container);

  // 保存组件实例
  componentInstance = vnode.component;

  // 调用组件暴露的 open 方法
  if (componentInstance && componentInstance.exposed && componentInstance.exposed.open) {
    componentInstance.exposed.open();
  }
};
