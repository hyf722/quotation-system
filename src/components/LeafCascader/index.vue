<!-- LeafCascader.vue -->
<template>
  <a-cascader
    v-model:value="internalValue"
    :options="normalizedOptions"
    :fieldNames="fieldNames"
    expand-trigger="hover"
    :changeOnSelect="changeOnSelect"
    :placeholder="placeholder"
    :style="style"
    :size="size"
    :display-render="({ labels }) => labels[labels.length - 1]"
    allow-clear
    show-search
    @change="changeFn"
    @focus="focusFn"
  />
</template>

<script setup>
import { ref, computed, watch } from "vue";

const props = defineProps({
  modelValue: [Number, String, null],
  options: { type: Array, default: () => [] },
  fieldNames: {
    type: Object,
    default: () => ({
      label: "name",
      value: "id",
      children: "children",
    }),
  },
  placeholder: { type: String, default: "请选择" },
  size: { type: String, default: "small" },
  style: { type: Object, default: () => ({ width: "250px" }) },
  showChildren: { type: Boolean, default: true }, // ✅ 父组件控制子节点显示
  changeOnSelect: { type: Boolean, default: false },
});

const emit = defineEmits(["update:modelValue", "change", "focus"]);

const pathMap = ref(new Map());

const valueKey = props.fieldNames.value;
const childrenKey = props.fieldNames.children;

/** 构建 id -> path 映射 */
const buildPathMap = (tree, path = []) => {
  tree.forEach((node) => {
    const newPath = [...path, node[valueKey]];
    pathMap.value.set(node[valueKey], newPath);
    if (node[childrenKey]) buildPathMap(node[childrenKey], newPath);
  });
};

/** 监听 options 构建索引 */
watch(
  () => props.options,
  (val) => {
    pathMap.value.clear();
    if (val?.length) buildPathMap(val);
  },
  { immediate: true },
);

/** 规范化树，根据 showChildren 决定是否隐藏子节点 */
const normalizeTree = (tree) =>
  tree.map((node) => {
    const newNode = { ...node };
    if (node[childrenKey]?.length) {
      // 父组件决定是否显示子节点
      newNode.children = props.showChildren
        ? normalizeTree(node[childrenKey])
        : undefined;
    }
    return newNode;
  });

const normalizedOptions = computed(() => normalizeTree(props.options));

/** 内部 v-model，Cascader 使用路径；对外永远输出最后一级 id */
const internalValue = computed({
  get() {
    if (props.modelValue === null || props.modelValue === undefined) {
      return [];
    }
    return pathMap.value.get(props.modelValue) || [];
  },
  set(val) {
    if (!val?.length) {
      emit("update:modelValue", null);
      return;
    }
    emit("update:modelValue", val[val.length - 1]);
  },
});

const changeFn = (val = [], selectedOptions = []) => {
  const value = val && val.length > 0 ? val[val.length - 1] : null;

  const label =
    selectedOptions && selectedOptions.length > 0
      ? selectedOptions[selectedOptions.length - 1][props.fieldNames.label]
      : null;

  const labels = selectedOptions.map((item) => item[props.fieldNames.label]);

  const values = val || [];

  emit("change", {
    value,
    label,
    path: values,
    labels,
    nodes: selectedOptions,
  });
};

const focusFn = ($event) => {
  const val = internalValue.value;
  const value = val && val.length > 0 ? val[val.length - 1] : null;
  emit("focus", {
    value,
  });
};
</script>
