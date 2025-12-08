#app')
   ```

4. **Create Vue components**:
   Now, let's convert the existing HTML content into Vue components. Create a new file named `QuotationSystem.vue` in the `src/components` directory and add the following content:

   <src/components/QuotationSystem.vue>
   <template>
     <div class="quotation-system">
       <a-layout>
         <a-layout-header>
           <div class="logo">兴磊金属拉手报价系统</div>
           <a-menu theme="dark" mode="horizontal">
             <a-menu-item key="1">报价录入</a-menu-item>
             <a-menu-item key="2">模板管理</a-menu-item>
             <a-menu-item key="3">报价记录</a-menu-item>
             <a-menu-item key="4">基础设置</a-menu-item>
           </a-menu>
         </a-layout-header>
         <a-layout-content>
           <div class="content">
             <a-card title="产品基础信息">
               <a-form>
                 <a-form-item label="产品型号">
                   <a-input placeholder="如：XL-B146" />
                 </a-form-item>
                 <a-form-item label="产品名称">
                   <a-input placeholder="如：实心扇形镶嵌拉手" />
                 </a-form-item>
                 <a-form-item label="客户名称">
                   <a-select placeholder="请选择客户">
                     <a-select-option value="customer1">客户1</a-select-option>
                     <a-select-option value="customer2">客户2</a-select-option>
                   </a-select>
                 </a-form-item>
                 <a-form-item label="报价日期">
                   <a-date-picker />
                 </a-form-item>
                 <a-form-item label="报价有效期">
                   <a-select>
                     <a-select-option value="7">7天</a-select-option>
                     <a-select-option value="30">30天</a-select-option>
                   </a-select>
                 </a-form-item>
                 <a-form-item label="定制要求">
                   <a-textarea placeholder="请详细描述客户定制需求" />
                 </a-form-item>
               </a-form>
             </a-card>
           </div>
         </a-layout-content>
       </a-layout>
     </div>
   </template>

   <script>
   export default {
     name: 'QuotationSystem',
   }
   </script>

   <style scoped>
   .quotation-system {
     padding: 20px;
   }
   </style>

5. **Update App.vue**:
   Replace the content of `App.vue` to include the new component:
   <src/App.vue>
   <template>
     <QuotationSystem />
   </template>

   <script>
   import QuotationSystem from './components/QuotationSystem.vue'

   export default {
     name: 'App',
     components: {
       QuotationSystem,
     },
   }
   </script>

6. **Run the project**:
   Finally, run the project using:
   ```
   npm run dev
   ```

This will set up a new Vue 3 project with Ant Design Vue and convert the existing HTML content into a Vue component. You can further expand the `QuotationSystem.vue` component to include all the features from your original HTML.