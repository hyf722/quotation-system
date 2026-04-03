<template>
  <div :style="styles.layout">
    <div :style="styles.menu">
      <!-- 🌟 Logo -->
      <div :style="styles.logo">
        <span :style="styles['logo-span']">巴士软件企业背调专家</span>
      </div>

      <!-- 🌟 添加会话 -->
      <Button type="link" :style="styles.addBtn" :disabled="isChatBusy" @click="onAddConversation">
        <PlusOutlined />
        新建对话
      </Button>

      <!-- 🌟 会话管理 -->
      <Conversations
        :items="conversationsItems"
        :style="conversationsStyle"
        :active-key="activeKey"
        @active-change="onConversationClick"
      />
    </div>

    <div :style="styles.chat">
      <!-- 不使用 #message slot，保持 content 为字符串以启用 Bubble 内置打字机效果 -->
      <Bubble.List :items="items" :roles="roles" :style="styles.messages">
        <!--                <template #message="{ item }"> {{ item }} </template>-->
      </Bubble.List>
      <Sender
        :value="inputValue"
        :style="styles.sender"
        :loading="agentRequestLoading || isAiTyping"
        @submit="onSubmit"
        @change="setInputValue"
        @cancel="onCancel"
        @paste-file="onPasteFile"
      >
        <template #header>
          <Sender.Header
            title="Upload File"
            :styles="{ content: { padding: 0 } }"
            :open="attachmentsOpen"
            force-render
            @open-change="(val) => (attachmentsOpen = val)"
          >
            <Attachments
              ref="attachmentsRef"
              :before-upload="() => false"
              :items="files"
              :multiple="true"
              :placeholder="
                (type) =>
                  type === 'drop'
                    ? { title: 'Drop file here' }
                    : {
                        icon: h(CloudUploadOutlined),
                        title: 'Upload files',
                        description: 'Click or drag files to this area to upload',
                      }
              "
              @change="onFilesChange"
            />
          </Sender.Header>
        </template>
        <template #prefix>
          <Button
            type="text"
            :icon="h(PaperClipOutlined, { style: { fontSize: '18px' } })"
            @click="attachmentsOpen = !attachmentsOpen"
          />
        </template>
      </Sender>
    </div>
  </div>
</template>

<script setup lang="ts">
  import {
    type Attachment,
    Attachments,
    AttachmentsProps,
    BubbleListProps,
    ConversationsProps,
    PromptsProps,
  } from 'ant-design-x-vue';
  import type { VNode } from 'vue';
  import { CloudUploadOutlined, PaperClipOutlined, PlusOutlined } from '@ant-design/icons-vue';
  import { Button, Space, theme } from 'ant-design-vue';
  import { Bubble, Conversations, Sender, useXAgent, useXChat, Welcome } from 'ant-design-x-vue';
  import { computed, h, ref, watch } from 'vue';
  import { aiHttp } from '@/utils/axiosSSE';
  import { marked } from 'marked';
  import headerImg from '@/assets/images/fmt.webp';
  import { getFriendlyErrorMessage,buildUUID } from '@/utils/tools';

  const props = defineProps(['search']);

  watch(
    () => props.search,
    (val) => {
      // onSubmit(val);
      if (val) {
        console.log('props.search', val);
        onSubmit(decodeURIComponent(val));
      }
    },
    { deep: true },
  );

  const { token } = theme.useToken();

  const styles = computed(() => {
    return {
      layout: {
        width: '100%',
        'min-width': '970px',
        height: 'calc( 100vh - 200px )',
        'border-radius': `${token.value.borderRadius}px`,
        display: 'flex',
        background: `${token.value.colorBgContainer}`,
        'font-family': `AlibabaPuHuiTi, ${token.value.fontFamily}, sans-serif`,
      },
      menu: {
        background: `${token.value.colorBgLayout}80`,
        width: '280px',
        height: '100%',
        display: 'flex',
        'flex-direction': 'column',
      },
      conversations: {
        padding: '0 12px',
        flex: 1,
        'overflow-y': 'auto',
      },
      chat: {
        height: '100%',
        width: '100%',
        'max-width': '700px',
        margin: '0 auto',
        'box-sizing': 'border-box',
        display: 'flex',
        'flex-direction': 'column',
        padding: `${token.value.paddingLG}px`,
        gap: '16px',
      },
      messages: {
        flex: 1,
      },
      placeholder: {
        'padding-top': '32px',
        'text-align': 'left',
        flex: 1,
      },
      sender: {
        'box-shadow': token.value.boxShadow,
      },
      logo: {
        display: 'flex',
        height: '72px',
        'align-items': 'center',
        'justify-content': 'start',
        padding: '0 24px',
        'box-sizing': 'border-box',
      },
      'logo-img': {
        width: '24px',
        height: '24px',
        display: 'inline-block',
      },
      'logo-span': {
        display: 'inline-block',
        margin: '0 8px',
        'font-weight': 'bold',
        color: token.value.colorText,
        'font-size': '16px',
      },
      addBtn: {
        background: '#1677ff0f',
        border: '1px solid #1677ff34',
        width: 'calc(100% - 24px)',
        margin: '0 12px 24px 12px',
      },
    } as const;
  });

  defineOptions({ name: 'PlaygroundIndependentSetup' });

  interface ConversationInfo {
    key: string;
    label: string;
    messages: any[];
    sessionId: string;
  }

  const defaultConversationsItems: ConversationInfo[] = [
    {
      key: '0',
      label: '新的对话',
      messages: [],
      sessionId: buildUUID(true),
    },
  ];

  const roles: BubbleListProps['roles'] = {
    ai: {
      placement: 'start',
      styles: {
        content: {
          borderRadius: '16px',
        },
      },
    },
    local: {
      placement: 'end',
      variant: 'shadow',
    },
  };

  // ==================== State ====================
  const inputValue = ref(''); // 输入框内容
  const conversationsItems = ref<ConversationInfo[]>(defaultConversationsItems);
  const activeKey = ref(defaultConversationsItems[0].key);
  const agentRequestLoading = ref(false);
  const errorMsg = ref(''); // 错误信息
  const attachmentsRef = ref<InstanceType<typeof Attachments>>(null); // 附件组件实例
  const attachmentsOpen = ref(false); // 附件面板是否打开
  const files = ref<Attachment[]>([]);

  const onPasteFile = (_: File, files: FileList) => {
    for (const file of Array.from(files)) {
      attachmentsRef.value?.upload(file);
    }
    attachmentsOpen.value = true;
  };

  const onFilesChange = ({ fileList }) => {
    console.log('onFilesChange', fileList);
    files.value = fileList;
  };

  let currentAbortController: (() => void) | null = null;
  // ==================== Runtime ====================
  const customRequest = async (info: any, callbacks: any) => {
    const { onUpdate, onSuccess, onError, onStream } = callbacks;
    const { message, session_id } = info;
    let fullMessage = '';

    try {
      const controller = aiHttp.postStream(
        {
          url: '/api/v1/qcc/bizcard',
          data: {
            message: message,
            session_id: session_id,
            stream: true,
          },
        },
        {
          onStart: () => {
            onUpdate('');
          },
          onMessage: (chunk: string) => {
            fullMessage += chunk;
            onUpdate(fullMessage);
          },
          onDone: () => {
            console.warn('onDone', fullMessage);
            onSuccess(fullMessage);
            currentAbortController = null;
            agentRequestLoading.value = false;
          },
          onError: (err: any) => {
            errorMsg.value = getFriendlyErrorMessage(err);
            console.log('errorMsg', errorMsg);
            onError(new Error(errorMsg.value));
            currentAbortController = null;
            agentRequestLoading.value = false;
          },
        },
      );
      currentAbortController = controller.abort;
    } catch (err) {
      // 兜底：流式请求初始化阶段的异常
      errorMsg.value = getFriendlyErrorMessage(err);
      console.log('catch errorMsg', errorMsg);
      onError(new Error(errorMsg.value));
      currentAbortController = null;
      agentRequestLoading.value = false;
    }
  };

  const [generateAiBizCardApi] = useXAgent({
    request: customRequest,
  });

  const { onRequest, messages, setMessages } = useXChat({
    agent: generateAiBizCardApi.value,
    requestFallback: (err) => {
      // console.log('requestFallback', err);
      return errorMsg.value;
    },
  });

  // 状态计算：是否有AI正在生成内容
  const isAiTyping = computed(() => {
    return messages.value.some((m) => m.status === 'loading');
  });

  // 是否正在聊天中（流式输出或请求发送中），用于禁止切换对话
  const isChatBusy = computed(() => agentRequestLoading.value || isAiTyping.value);

  // 会话列表样式：在忙碌时禁用交互并降低透明度
  const conversationsStyle = computed(() => ({
    ...styles.value.conversations,
    ...(isChatBusy.value ? { pointerEvents: 'none' as const, opacity: '0.5' } : {}),
  }));

  watch(
    activeKey,
    (newKey, oldKey) => {
      // 切换走的时候，将当前 messages 保存到旧的会话中
      if (oldKey) {
        const oldConv = conversationsItems.value.find((c) => c.key === oldKey);
        if (oldConv) {
          oldConv.messages = [...messages.value];
        }
      }
      // 切换进来时，恢复新会话的消息
      if (newKey) {
        const newConv = conversationsItems.value.find((c) => c.key === newKey);
        if (newConv) {
          setMessages(newConv.messages || []);
        } else {
          setMessages([]);
        }
      }
    },
    { immediate: true },
  );

  // 监听当前消息列表的变化，实时同步到对应的会话中
  watch(
    messages,
    (newMessages) => {
      const currentConv = conversationsItems.value.find((c) => c.key === activeKey.value);
      if (currentConv) {
        currentConv.messages = [...newMessages];
      }
    },
    { deep: true },
  );

  // ==================== Event ====================
  async function onSubmit(nextContent: string) {
    if (!nextContent.trim()) return;

    const currentConv = conversationsItems.value.find((c) => c.key === activeKey.value);

    // 如果是新建对话且未命名，发第一条消息时自动修改对话标题
    if (currentConv && currentConv.label === '新的对话' && currentConv.messages.length === 0) {
      currentConv.label = nextContent.length > 10 ? nextContent.slice(0, 10) + '...' : nextContent;
    }

    const sessionId = currentConv?.sessionId || buildUUID(true);
    setInputValue('');

    agentRequestLoading.value = true;
    try {
      await onRequest({
        stream: true,
        message: nextContent,
        session_id: sessionId,
      });
    } catch (e) {
      // onRequest 自身抛出异常时兜底重置状态
      agentRequestLoading.value = false;
    }
  }

  function renderMarkdown(content: string) {
    if (!content) return '';
    return marked(content) as string;
  }

  const setInputValue = (v: string) => {
    inputValue.value = v;
  };

  const onCancel = () => {
    if (currentAbortController) {
      currentAbortController();
      currentAbortController = null;
    }
    agentRequestLoading.value = false;
  };

  function onAddConversation() {
    // 正在聊天时禁止新建对话，防止流式输出内容串台
    if (isChatBusy.value) return;
    const newKey = buildUUID(true);
    conversationsItems.value = [
      ...conversationsItems.value,
      {
        key: newKey,
        label: `新的对话`,
        messages: [],
        sessionId: buildUUID(true),
      },
    ];
    activeKey.value = newKey;
  }

  const onConversationClick: ConversationsProps['onActiveChange'] = (key) => {
    // 正在聊天时禁止切换对话，防止流式输出混入新对话
    if (isChatBusy.value) return;
    activeKey.value = key;
  };

  // const handleFileChange: AttachmentsProps['onChange'] = (info) =>
  //   (attachedFiles.value = info.fileList);

  // ==================== Nodes ====================
  const placeholderNode = computed(() =>
    h(Space, { direction: 'vertical', size: 16, style: styles.value.placeholder }, () => [
      h(Welcome, {
        variant: 'borderless',
        icon: h('img', { src: headerImg }),
        title: '你好，我是巴士软件AI企业背调助手',
        description:
          '基于企业大数据，为您提供全方位的企业背景调查与分析报告，请输入您想查询的企业名称或相关问题~',
      }),
    ]),
  );

  /**
   * 渲染 markdown 内容为 VNode
   * 用于 Bubble 的 messageRender，在打字效果截取字符串后再做渲染
   */
  function renderMarkdownVNode(content: string) {
    return h('div', {
      class: 'markdown-body',
      innerHTML: renderMarkdown(content as string),
    });
  }

  /**
   * 渲染错误消息的 VNode，使用醒目的红色样式提示用户
   */
  function renderErrorVNode(content: string) {
    return h(
      'div',
      {
        style: {
          color: '#ff4d4f',
          padding: '8px 12px',
          borderRadius: '8px',
          backgroundColor: '#fff2f0',
          border: '1px solid #ffccc7',
          fontSize: '14px',
          lineHeight: '1.6',
        },
      },
      `⚠️ ${content}`,
    );
  }

  const items = computed<BubbleListProps['items']>(() => {
    if (messages.value.length === 0) {
      return [{ content: placeholderNode, variant: 'borderless' }];
    }
    // console.warn('messages.value=', messages.value);
    return messages.value.map(({ id, message, status }) => ({
      key: id,
      // 仅在 loading 状态且尚无消息内容时显示加载动画
      // 一旦 onUpdate 写入了第一段内容，loading 变 false，Bubble 开始渲染实际内容
      loading: status === 'loading' && !message,
      role: status === 'local' ? 'local' : 'ai',
      content: message,
      // 仅对流式输出中的消息启用打字机效果，已完成的历史消息直接全量显示
      typing: status === 'loading' && message ? { step: 2, interval: 20 } : undefined,
      // 使用 messageRender 代替 #message slot 做 markdown 渲染
      // messageRender 在打字效果处理之后被调用，接收截取后的部分字符串
      messageRender:
        status !== 'local'
          ? (typedContent: string) => {
              // 错误状态使用醒目的红色样式渲染
              // console.warn('status==', status);
              if (status === 'error') {
                return renderErrorVNode(typedContent);
              }
              return renderMarkdownVNode(typedContent);
            }
          : undefined,
    }));
  });
</script>
