<template>
  <div
    class="w-full min-w-[1000px] h-[calc(100vh-120px)] flex"
    :style="{
      borderRadius: token.borderRadius + 'px',
      background: token.colorBgContainer,
      fontFamily: `AlibabaPuHuiTi, ${token.fontFamily}, sans-serif`,
    }"
  >
    <div
      class="w-[280px] h-full flex flex-col"
      :style="{ background: token.colorBgLayout + '80' }"
    >
      <!-- 🌟 Logo -->
      <div class="flex h-[72px] items-center justify-start px-6 box-border">
        <span
          class="inline-block mx-2 font-bold text-[16px]"
          :style="{ color: token.colorText }"
        >
          巴士软件AI助手
        </span>
      </div>

      <!-- 🌟 添加会话 -->
      <Button
        type="link"
        class="bg-[#1677ff0f] border border-[#1677ff34] w-[calc(100%-24px)] mx-3 mb-6 flex items-center justify-center"
        :disabled="isChatBusy"
        @click="onAddConversation"
      >
        <PlusOutlined/>
        新建对话
      </Button>

      <!-- 🌟 会话管理 -->
      <Conversations
        :items="conversationsItems"
        class="px-3 flex-1 overflow-y-auto"
        :class="{ 'pointer-events-none opacity-50': isChatBusy }"
        :active-key="activeKey"
        @active-change="onConversationClick"
      />
    </div>
    <div
      class="h-full w-full mx-auto box-border flex flex-col gap-4  py-[20px] px-[10px]"
    >
      <!-- 使用 BubbleList 内部插槽进行头部、底部及自定义呈现增强 -->
      <Bubble.List ref="listRef" :items="items" :roles="roles" class="flex-1 px-[10vw]">
        <template #header="{ item }">
          <div v-if="item.role === 'ai' && item.classifyEvent" class="flex items-center text-gray-400 mb-1 ml-2 text-xm">
            <span class="font-bold text-[#1677ff] mr-2">{{ item.classifyEvent.agent_name }}</span>
            <span class="flex-1">{{ item.classifyEvent.reason }}</span>
          </div>
        </template>
        <template #footer="{ item }">
          <div v-if="item.role === 'ai' && item.suggestionsEvent && item.suggestionsEvent.suggestions" class="flex flex-col gap-2 mt-2 ml-2">
            <Button
              v-for="(suggestion, idx) in item.suggestionsEvent.suggestions"
              :key="idx"
              size="large"
              shape="round"
              class="!text-xm text-[#1677ff] bg-blue-50 border-blue-200 hover:bg-blue-100"
              @click="onSubmit(suggestion)"
            >
              {{ suggestion }}
            </Button>
          </div>
        </template>
      </Bubble.List>

      <div class="w-full px-[10vw]">
        <Sender
          :value="inputValue"
          :style="{ boxShadow: token.boxShadow }"
          :loading="agentRequestLoading || isAiTyping"
          @submit="onSubmit"
          @change="setInputValue"
          @cancel="onCancel"
          @paste-file="onPasteFile"
        >
          <template #header>
            <Sender.Header
              title="上传文件"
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
                :maxCount="maxCount"
                :placeholder="
                (type) =>
                  type === 'drop'
                    ? { title: '拖动文件到此区域' }
                    : {
                        icon: h(CloudUploadOutlined),
                        title: '上传文件',
                        description: '点击 / 拖拽 / 粘贴上传 (最多5张图片)',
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
import type {VNode} from 'vue';
import {CloudUploadOutlined, PaperClipOutlined, PlusOutlined, DownloadOutlined, LoadingOutlined, SearchOutlined} from '@ant-design/icons-vue';
import {Button, message, Space, theme, Image as AImage, Spin} from 'ant-design-vue';
import {Bubble, Conversations, Sender, useXAgent, useXChat, Welcome} from 'ant-design-x-vue';
import {computed, h, ref, watch} from 'vue';
import {aiHttp} from '@/utils/axiosSSE';
import {marked} from 'marked';
import headerImg from '@/assets/images/fmt.webp';
import {getFriendlyErrorMessage, buildUUID, getBase64} from '@/utils/tools';
import { useRouter } from 'vue-router';

const props = defineProps(['search']);
const router = useRouter();

watch(
  () => props.search,
  (val) => {
    // onSubmit(val);
    if (val) {
      console.log('props.search', val);
      onSubmit(decodeURIComponent(val));
    }
  },
  {deep: true},
);

const {token} = theme.useToken();

defineOptions({name: 'PlaygroundIndependentSetup'});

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
const listRef = ref(null);
const inputValue = ref(''); // 输入框内容
const conversationsItems = ref<ConversationInfo[]>(defaultConversationsItems);
const activeKey = ref(defaultConversationsItems[0].key);
const agentRequestLoading = ref(false);
const errorMsg = ref(''); // 错误信息
const attachmentsRef = ref<InstanceType<typeof Attachments>>(null); // 附件组件实例
const attachmentsOpen = ref(false); // 附件面板是否打开
// const autoScroll = ref(true); // 是否自动滚动
const files = ref<Attachment[]>([]);
const base64Files = ref<string[]>([]);  //
const maxCount = ref(5); // 最多上传文件数量

const onPasteFile = (_: File, files: FileList) => {
  console.log('onPasteFile', _, files);
  for (const file of Array.from(files)) {
    attachmentsRef.value?.upload(file);
  }
  attachmentsOpen.value = true;
};

const onFilesChange = async ({fileList}) => {
  // 基础更新
  files.value = [...fileList];

  try {
    // 遍历文件列表，为没有 url 的图片生成 Base64 预览图
    const base64Promises = files.value.map(async (item) => {
      if (!item.url && item.originFileObj) {
        const base64 = await getBase64(item.originFileObj as File);
        item.url = base64; // 将 Base64 赋给 url 以实现高清预览
        return base64;
      }
      return item.url || '';
    });

    const results = await Promise.all(base64Promises);
    // 过滤掉可能的空字符串，仅保留有效的 base64 用于提交
    base64Files.value = results.filter(s => s.startsWith('data:image'));

    // 强制触发响应式更新，确保预览图生效
    files.value = [...files.value];
  } catch (error) {
    console.error('Base64 conversion or preview update failed:', error);
    message.error('图片处理失败，请重试');
  }

  // console.log('onFilesChange - base64Files', base64Files.value);
};


let currentAbortController: (() => void) | null = null;

const handleDownload = (url: string, filename: string) => {
  if (url.startsWith('data:')) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    return;
  }
  fetch(url)
    .then((res) => res.blob())
    .then((blob) => {
      const a = document.createElement('a');
      const objectUrl = URL.createObjectURL(blob);
      a.href = objectUrl;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(objectUrl);
    })
    .catch((e) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.target = '_blank';
      a.click();
    });
};

// ==================== Runtime ====================
const customRequest = async (info: any, callbacks: any) => {
  const {onUpdate, onSuccess, onError, onStream} = callbacks;
  const {message, session_id, images} = info;
  let fullEvents: any[] = [];
  let fullText = '';
  // console.log('message info', info);

  try {
    const controller = aiHttp.postStream(
      {
        // url: '/api/v1/qcc/bizcard',
        url: '/api/v1/smart-nav/stream',
        data: {
          message: message,
          session_id: session_id,
          images: images || [],
        },
      },
      {
        onStart: () => {
          onUpdate('');
        },
        onMessage: (chunk: string) => {
          try {
            const eventData = JSON.parse(chunk);
            fullEvents.push(eventData);
            if (eventData.event === 'content' && eventData.content) {
              fullText += eventData.content;
            }
            onUpdate({
              events: [...fullEvents],
              text: fullText
            });
          } catch (e) {
            console.warn('Parse chunk error', e, chunk);
            fullText += chunk;
            onUpdate({
              events: [...fullEvents],
              text: fullText
            });
          }
        },
        onDone: () => {
          console.warn('onDone', fullText);
          onSuccess({
            events: [...fullEvents],
            text: fullText
          });
          currentAbortController = null;
          agentRequestLoading.value = false;
          scrollTo(); // 滚动到底部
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

const {onRequest, messages, setMessages} = useXChat({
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
  {immediate: true},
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
  {deep: true},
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
  attachmentsOpen.value = false;
  try {
    const currentImages = [...base64Files.value];
    onRequest({
      images: currentImages,
      message: nextContent,
      session_id: sessionId,
    });

    // 修复：useXChat 会将 onRequest 传入的对象的 message 字段提取为纯文本字符串保存
    // 因此我们需要取出最新生成的一条 local 请求，将其强制重写为附带图片数据的对象
    const lastMsg = messages.value[messages.value.length - 1];
    if (lastMsg && lastMsg.status === 'local') {
      lastMsg.message = {
        message: nextContent,
        images: currentImages
      };
    }

    // 提交后重置文件列表
    files.value = [];
    base64Files.value = [];
  } catch (e) {
    // onRequest 自身抛出异常时兜底重置状态
    agentRequestLoading.value = false;
  }
}


function scrollTo(targetKey?: string | number) {
  if (targetKey) {
    // 定位到指定 key
    listRef.value?.scrollTo({key: targetKey, block: 'start', behavior: 'smooth'});
    return;
  }
  if (messages.value.length > 0) {
    // 默认定位到最后一条（对话底部）
    const lastKey = messages.value[messages.value.length - 1].id;
    // console.warn('scrollTo lastKey', lastKey);
    listRef.value?.scrollTo({key: lastKey, block: 'end', behavior: 'smooth'});
    return;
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
  h(Space, {direction: 'vertical', size: 16, class: 'pt-8 text-left flex-1'}, () => [
    h(Welcome, {
      variant: 'borderless',
      icon: h('img', {src: headerImg}),
      title: '您好，我是巴士软件AI助手',
      description:
        '有什么可以帮助您的吗？我可以与您聊天，并能生成图像和视频~',
      styles: { description: {fontSize: '16px'} },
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
      class: 'text-[#ff4d4f] py-2 px-3 rounded-[8px] bg-[#fff2f0] border border-[#ffccc7] text-[14px] leading-[1.6]',
    },
    `⚠️ ${content}`,
  );
}

const items = computed<BubbleListProps['items']>(() => {
  if (messages.value.length === 0) {
    return [{ content: placeholderNode.value, variant: 'borderless' }];
  }

  // 找到最后一条 AI 消息的索引 (status 不为 'local' 的最后一条)
  const lastAiIndex = messages.value.map(m => m.status).lastIndexOf('local') === messages.value.length - 1
    ? messages.value.slice(0, -1).findLastIndex(m => m.status !== 'local')
    : messages.value.findLastIndex(m => m.status !== 'local');

  // 直接找全列表最后一条非 local 索引
  const finalLastAiIndex = messages.value.findLastIndex(m => m.status !== 'local');

  return messages.value.map(({ id, message: msgData, status }, index) => {
    const isLocal = status === 'local';

    let aiText = '';
    let aiEvents: any[] = [];

    if (!isLocal && typeof msgData === 'object' && msgData !== null) {
        aiEvents = msgData.events || [];
        aiText = msgData.text || '';
        if (status === 'error' && typeof msgData === 'string') {
            aiText = msgData;
        } else if (status === 'error') {
            aiText = msgData.text || msgData.message || (typeof msgData === 'string' ? msgData : '系统发生错误');
        }
    } else if (!isLocal && typeof msgData === 'string') {
        aiText = msgData;
    }

    const classifyEvent = aiEvents.find(e => e.event === 'classify');
    const videoStatusEvent = [...aiEvents].reverse().find(e => e.event === 'video_status');
    const imageEvent = aiEvents.find(e => e.event === 'image');
    // 仅在最后一条 AI 消息时才获取 suggestionsEvent
    const suggestionsEvent = index === finalLastAiIndex ? aiEvents.find(e => e.event === 'suggestions') : undefined;

    return {
      key: id,
      loading: status === 'loading' && !aiText && !imageEvent && !videoStatusEvent,
      role: isLocal ? 'local' : 'ai',
      content: isLocal ? (msgData?.message || msgData) : aiText,


      classifyEvent,
      suggestionsEvent,

      typing: status === 'loading' && aiText ? {step: 2, interval: 20} : undefined,

      messageRender: (argContent: string) => {
        if (isLocal) {
          const localImages = isLocal && (typeof msgData === 'object') ? (msgData.images || []) : [];
          const children: VNode[] = [];
          if (localImages && localImages.length > 0) {
            children.push(
              h('div', {class: 'flex gap-2 flex-wrap mb-2 justify-end'},
                localImages.map((img: string) =>
                  h('div', {class: ' w-[100px] h-[100px] rounded-md user-img overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100'}, [
                    h(AImage, {src: img, style: {objectFit: 'cover', width: '100%', height: '100%'}})
                  ])
                )
              )
            );
          }
          if (argContent) {
            children.push(h('div', {class: 'break-all whitespace-pre-wrap'}, argContent));
          }
          return h('div', {class: 'flex flex-col text-right text-base'}, children);
        } else {
          if (status === 'error') {
            return renderErrorVNode(argContent);
          }

          const children: VNode[] = [renderMarkdownVNode(argContent || '')];

          // console.warn('imageEvent && imageEvent.image_base64',imageEvent , imageEvent?.image_base64)

          // if (imageEvent){
          //   const loadingBlock = h('div', { class: 'mt-3 flex items-center gap-2 text-[#1677ff] bg-[#e6f4ff] px-3 py-2 rounded-md w-fit' }, [
          //     h(Spin, { indicator: h(LoadingOutlined, { style: { fontSize: '18px' }, spin: true }) }),
          //     h('span', { class: 'text-sm' }, '图片生成中...')
          //   ]);
          //   children.push(loadingBlock);
          // }
          if (imageEvent && imageEvent.image_url) {
            // console.log('imageEvent && imageEvent.image_base64',imageEvent , imageEvent?.image_base64)
            // const imgSrc = imageEvent.image_base64.startsWith('data:image')
            //   ? imageEvent.image_base64
            //   : 'data:image/png;base64,' + imageEvent.image_base64;

            const imgBlock = h('div', {class: 'relative mt-3 inline-block group'}, [
              h(AImage, {
                src: imageEvent.image_url,
                class: 'rounded-lg max-w-full shadow-sm',
                style: {maxWidth: '300px'}
              }),
              h(Button, {
                type: 'primary',
                shape: 'circle',
                size: 'small',
                class: 'absolute right-10 top-2 opacity-0 group-hover:opacity-100 transition-opacity',
                icon: h(SearchOutlined),
                title: '搜索相似商品',
                onClick: () => {
                  const route = router.resolve({
                     path: '/taobao-search',
                     query: { url: encodeURIComponent(imageEvent.image_url) }
                   });
                  window.open(route.href, '_blank');
                }
              }),
              h(Button, {
                type: 'primary',
                shape: 'circle',
                size: 'small',
                class: 'absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity',
                icon: h(DownloadOutlined),
                onClick: () => handleDownload(imageEvent.image_url, 'generated_image.png')
              })
            ]);
            children.push(imgBlock);
          }

          if (videoStatusEvent) {
            if (videoStatusEvent.status === 'created' || videoStatusEvent.status === 'polling') {
              const loadingBlock = h('div', {class: 'mt-3 flex items-center gap-2 text-[#1677ff] bg-[#e6f4ff] px-3 py-2 rounded-md w-fit'}, [
                h(Spin, {indicator: h(LoadingOutlined, {style: {fontSize: '18px'}, spin: true})}),
                h('span', {class: 'text-sm'}, '视频生成中...')
              ]);
              children.push(loadingBlock);
            } else if (videoStatusEvent.status === 'completed' && videoStatusEvent.video_url) {
              const vidBlock = h('div', {class: 'relative mt-3 inline-block group'}, [
                h('video', {
                  src: videoStatusEvent.video_url,
                  controls: true,
                  class: 'rounded-lg shadow-sm',
                  style: {maxWidth: '400px'}
                }),
                h(Button, {
                  type: 'primary',
                  shape: 'circle',
                  size: 'small',
                  class: 'absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity z-10',
                  icon: h(DownloadOutlined),
                  onClick: () => handleDownload(videoStatusEvent.video_url, 'generated_video.mp4')
                })
              ]);
              children.push(vidBlock);
            }
          }
          return h('div', {class: 'flex flex-col text-left text-base'}, children);
        }
      }
    };
  });
});
</script>

<style scoped>
:deep(.user-img .ant-image) {
  height: 100%;
  width: 100%;
}
</style>
