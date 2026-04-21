/*
 * @Description: 
 * @Date: 2026-04-20 16:28:52
 * @LastEditTime: 2026-04-20 16:29:01
 * @FilePath: \quotation-system\src\hooks\useFormDisabled.ts
 */
import { storeToRefs } from "pinia";
import { useFormStore } from "@/stores/form";

export function useFormDisabled() {
  const formStore = useFormStore();
  return storeToRefs(formStore);
}