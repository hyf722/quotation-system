<template>
  <div class="basic-settings">
    <a-row :gutter="24">
      <a-col :xs="24" :lg="12">
        <a-card title="客户管理" :bordered="false" style="margin-bottom: 24px">
          <template #extra>
            <a-button type="primary" size="small" @click="showAddCustomer = true">
              <template #icon><PlusOutlined /></template>
              添加客户
            </a-button>
          </template>
          
          <a-list
            :data-source="customers"
            :loading="loading"
          >
            <template #renderItem="{ item }">
              <a-list-item>
                <template #actions>
                  <a @click="handleEditCustomer(item)">编辑</a>
                  <a @click="handleDeleteCustomer(item)" style="color: #ff4d4f">删除</a>
                </template>
                <a-list-item-meta>
                  <template #title>{{ item.name }}</template>
                  <template #description>
                    联系人: {{ item.contact }} | 电话: {{ item.phone }}
                  </template>
                </a-list-item-meta>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>
      
      <a-col :xs="24" :lg="12">
        <a-card title="材料库管理" :bordered="false" style="margin-bottom: 24px">
          <template #extra>
            <a-button type="primary" size="small" @click="showAddMaterial = true">
              <template #icon><PlusOutlined /></template>
              添加材料
            </a-button>
          </template>
          
          <a-list
            :data-source="materialLibrary"
            :loading="loading"
          >
            <template #renderItem="{ item }">
              <a-list-item>
                <template #actions>
                  <a @click="handleEditMaterial(item)">编辑</a>
                  <a @click="handleDeleteMaterial(item)" style="color: #ff4d4f">删除</a>
                </template>
                <a-list-item-meta>
                  <template #title>{{ item.name }}</template>
                  <template #description>
                    默认单价: ¥{{ item.defaultPrice }}
                  </template>
                </a-list-item-meta>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>
    </a-row>
    
    <a-card title="系统设置" :bordered="false">
      <a-form layout="vertical" style="max-width: 600px">
        <a-form-item label="公司名称">
          <a-input v-model:value="companyName" />
        </a-form-item>
        
        <a-form-item label="公司地址">
          <a-input v-model:value="companyAddress" />
        </a-form-item>
        
        <a-form-item label="联系电话">
          <a-input v-model:value="companyPhone" />
        </a-form-item>
        
        <a-form-item label="默认有效期(天)">
          <a-input-number v-model:value="defaultValidity" :min="1" style="width: 100%" />
        </a-form-item>
        
        <a-form-item label="默认利润率(%)">
          <a-input-number v-model:value="defaultProfitRate" :min="0" :max="100" style="width: 100%" />
        </a-form-item>
        
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="handleSaveSettings">
              保存设置
            </a-button>
            <a-button @click="handleResetSettings">
              重置
            </a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </a-card>
    
    <!-- 添加客户弹窗 -->
    <a-modal
      v-model:open="showAddCustomer"
      title="添加客户"
      @ok="handleAddCustomer"
    >
      <a-form layout="vertical">
        <a-form-item label="客户名称">
          <a-input v-model:value="newCustomer.name" />
        </a-form-item>
        <a-form-item label="联系人">
          <a-input v-model:value="newCustomer.contact" />
        </a-form-item>
        <a-form-item label="联系电话">
          <a-input v-model:value="newCustomer.phone" />
        </a-form-item>
      </a-form>
    </a-modal>
    
    <!-- 添加材料弹窗 -->
    <a-modal
      v-model:open="showAddMaterial"
      title="添加材料"
      @ok="handleAddMaterial"
    >
      <a-form layout="vertical">
        <a-form-item label="材料名称">
          <a-input v-model:value="newMaterial.name" />
        </a-form-item>
        <a-form-item label="默认单价">
          <a-input-number v-model:value="newMaterial.defaultPrice" :min="0" style="width: 100%" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'

const loading = ref(false)
const showAddCustomer = ref(false)
const showAddMaterial = ref(false)

const customers = ref([
  { id: 1, name: '客户A', contact: '张三', phone: '13800138000' },
  { id: 2, name: '客户B', contact: '李四', phone: '13900139000' }
])

const materialLibrary = ref([
  { id: 1, name: '铝板', defaultPrice: 2.7 },
  { id: 2, name: '岩板', defaultPrice: 150 },
  { id: 3, name: '底座', defaultPrice: 5 }
])

const newCustomer = reactive({
  name: '',
  contact: '',
  phone: ''
})

const newMaterial = reactive({
  name: '',
  defaultPrice: 0
})

const companyName = ref('兴磊金属制品有限公司')
const companyAddress = ref('广东省深圳市')
const companyPhone = ref('0755-12345678')
const defaultValidity = ref(30)
const defaultProfitRate = ref(15)

const handleAddCustomer = () => {
  customers.value.push({
    id: customers.value.length + 1,
    ...newCustomer
  })
  message.success('客户添加成功')
  showAddCustomer.value = false
  Object.assign(newCustomer, { name: '', contact: '', phone: '' })
}

const handleEditCustomer = (item) => {
  message.info(`编辑客户: ${item.name}`)
}

const handleDeleteCustomer = (item) => {
  const index = customers.value.findIndex(c => c.id === item.id)
  customers.value.splice(index, 1)
  message.success('删除成功')
}

const handleAddMaterial = () => {
  materialLibrary.value.push({
    id: materialLibrary.value.length + 1,
    ...newMaterial
  })
  message.success('材料添加成功')
  showAddMaterial.value = false
  Object.assign(newMaterial, { name: '', defaultPrice: 0 })
}

const handleEditMaterial = (item) => {
  message.info(`编辑材料: ${item.name}`)
}

const handleDeleteMaterial = (item) => {
  const index = materialLibrary.value.findIndex(m => m.id === item.id)
  materialLibrary.value.splice(index, 1)
  message.success('删除成功')
}

const handleSaveSettings = () => {
  message.success('设置已保存')
}

const handleResetSettings = () => {
  companyName.value = '兴磊金属制品有限公司'
  companyAddress.value = '广东省深圳市'
  companyPhone.value = '0755-12345678'
  defaultValidity.value = 30
  defaultProfitRate.value = 15
  message.info('已重置为默认设置')
}
</script>

<style scoped>
.basic-settings {
  padding: 24px;
}
</style>