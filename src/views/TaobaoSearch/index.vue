<template>
  <div class="taobao-search-container w-full h-full min-h-screen bg-gray-50 flex flex-col">
    <!-- Header / 搜索条 -->
    <div class="bg-white shadow-sm py-6 px-10 flex items-center justify-center sticky top-0 z-10">
      <div class="w-full max-w-4xl flex items-center gap-4">
        <div class="text-2xl font-bold text-[#ff5000] shrink-0">淘宝商品搜索</div>

        <div class="flex-1 relative flex items-center">
          <template v-if="searchType === 'image'">
            <!-- 图片搜索模式 -->
            <div class="w-full flex items-center border-2 border-[#ff5000] rounded-full overflow-hidden h-[46px] bg-gray-100 px-4">
              <span class="text-gray-500 mr-2 text-sm shrink-0">搜同款：</span>
              <div class="relative h-8 w-8 shrink-0 rounded overflow-hidden border border-gray-200">
                <a-image :src="imageUrl" class="w-full h-full object-cover" />
              </div>
              <div class="flex-1"></div>
              <a-button type="text" shape="circle" @click="onClearImage" class="shrink-0">
                <template #icon><CloseOutlined class="text-gray-500" /></template>
              </a-button>
            </div>
          </template>
          <template v-else>
            <!-- 关键字搜索模式 -->
            <a-input-search
              v-model:value="keyword"
              placeholder="请输入您要搜索的商品关键字"
              enter-button="搜索"
              size="large"
              @search="onSearchKeyword"
              class="w-full search-input-custom"
            />
          </template>
        </div>
      </div>
    </div>

    <!-- Results Area -->
    <div class="flex-1 w-full max-w-7xl mx-auto py-6 px-4">
      <div v-if="loading" class="flex justify-center items-center py-20">
        <a-spin size="large" tip="正在搜索相似商品，请稍候..." />
      </div>

      <div v-else-if="items.length > 0">
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          <div
            v-for="(item, index) in items"
            :key="item.num_iid || index"
            class="bg-white rounded-lg overflow-hidden border border-gray-200 hover:border-[#ff5000] hover:shadow-md transition-all cursor-pointer group flex flex-col"
            @click="openDetail(item.detail_url)"
          >
            <!-- Product Image -->
            <div class="w-full aspect-square relative bg-gray-100 overflow-hidden">
              <img :src="normalizePicUrl(item.pic_url)" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <!-- Product Info -->
            <div class="p-3 flex flex-col flex-1">
              <div class="text-[13px] text-gray-800 line-clamp-2 leading-tight mb-2 group-hover:text-[#ff5000] transition-colors" :title="item.title">
                <span v-if="item.is_tmall === 1 || item.is_tmall === '1'" class="text-xs bg-red-500 text-white px-1 rounded-sm mr-1">天猫</span>
                {{ item.title }}
              </div>
              <div class="mt-auto">
                <div class="flex items-baseline mb-1">
                  <span class="text-[#ff5000] text-sm">¥</span>
                  <span class="text-[#ff5000] text-lg font-bold ml-[2px]">{{ item.promotion_price || item.price }}</span>
                  <span v-if="item.promotion_price && item.promotion_price !== item.price" class="text-gray-400 text-xs line-through ml-2">¥{{ item.price }}</span>
                </div>
                <div class="flex justify-between items-center text-xs text-gray-500 mt-1">
                  <span class="truncate max-w-[60%]" :title="item.shop_title || item.seller_nick">{{ item.shop_title || item.seller_nick || '' }}</span>
                  <span>{{ item.sales ? `销量 ${item.sales}` : '' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination (Only for keyword search) -->
        <div v-if="searchType === 'keyword'" class="flex justify-center mt-8 pb-8">
          <div class="flex gap-4">
            <a-button :disabled="page <= 1" @click="changePage(page - 1)">上一页</a-button>
            <span class="leading-8 px-4 text-gray-600">第 {{ page }} 页</span>
            <a-button :disabled="items.length < pageSize" @click="changePage(page + 1)">下一页</a-button>
          </div>
        </div>
      </div>

      <div v-else-if="!loading && hasSearched" class="py-20 flex justify-center">
        <a-empty description="抱歉，没有找到相关商品" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { CloseOutlined } from '@ant-design/icons-vue';
import { getTaobaoSearchApi } from '@/api/quotation/ai-chat';

const route = useRoute();
const router = useRouter();

const searchType = ref<'keyword' | 'image'>('keyword');
const keyword = ref('');
const imageUrl = ref('');
const loading = ref(false);
const items = ref<any[]>([]);
const hasSearched = ref(false);
const page = ref(1);
const pageSize = ref(40);

onMounted(() => {
  const urlParam = route.query.url as string;
  if (urlParam) {
    searchType.value = 'image';
    imageUrl.value = decodeURIComponent(urlParam);
    doSearch(imageUrl.value, 1, 'image');
  }
});

const onClearImage = () => {
  searchType.value = 'keyword';
  imageUrl.value = '';
  keyword.value = '';
  items.value = [];
  hasSearched.value = false;

  // Update URL to remove query param without refreshing
  router.replace({ path: '/taobao-search' });
};

const onSearchKeyword = (value: string) => {
  if (!value.trim()) {
    message.warning('请输入搜索关键字');
    return;
  }
  searchType.value = 'keyword';
  page.value = 1;
  doSearch(value.trim(), page.value, 'keyword');
};

const changePage = (newPage: number) => {
  if (newPage < 1) return;
  page.value = newPage;
  doSearch(keyword.value.trim(), page.value, 'keyword');
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const doSearch = async (queryParam: string, currentPage: number, type: 'keyword' | 'image') => {
  if (!queryParam) return;

  loading.value = true;
  hasSearched.value = true;
  items.value = [];

  try {
    const payload: any = {
      q: queryParam,
      lang: 'cn'
    };

    if (type === 'keyword') {
      payload.page = currentPage;
    }

    const res: any = await getTaobaoSearchApi(payload);

    if (res) {
      if (res.error_code && res.error_code !== '0000') {
        message.error(`${res.error_code}: ${res.reason || '接口返回错误'}`);
        return;
      }

      if (res.items && res.items.item && Array.isArray(res.items.item)) {
        items.value = res.items.item;
        if (res.items.page_size) {
          pageSize.value = res.items.page_size;
        }
      } else {
        items.value = [];
      }
    }
  } catch (error: any) {
    console.error('Search error:', error);
    // aiAxios interceptor normally shows the error, but we can do a fallback
  } finally {
    loading.value = false;
  }
};

const normalizePicUrl = (url: string): string => {
  if (!url) return '';
  if (url.startsWith('//')) return 'https:' + url;
  if (url.startsWith('http')) return url;
  return 'https://' + url;
};

const openDetail = (url: string) => {
  if (!url) return;
  const targetUrl = url.startsWith('http') ? url : `https://${url.replace(/^\/\//, '')}`;
  window.open(targetUrl, '_blank');
};
</script>

<style scoped>
.search-input-custom :deep(.ant-input-search-button) {
  background-color: #ff5000 !important;
  border-color: #ff5000 !important;
  color: white !important;
}

.search-input-custom :deep(.ant-input-search-button:hover) {
  background-color: #f34700 !important;
  border-color: #f34700 !important;
}

.search-input-custom :deep(.ant-input-affix-wrapper:hover),
.search-input-custom :deep(.ant-input-affix-wrapper-focused) {
  border-color: #ff5000 !important;
  box-shadow: 0 0 0 2px rgba(255, 80, 0, 0.1) !important;
}

.search-input-custom :deep(.ant-input) {
  border-color: #ff5000 !important;
}
.search-input-custom :deep(.ant-input:focus) {
  box-shadow: none !important;
}
</style>
