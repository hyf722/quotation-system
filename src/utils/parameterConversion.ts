import { useSelectStore } from "@/stores/select.js";
const selectStore = useSelectStore();

export function getParameterValue(id: number) {
 const matParameterOptionsList =  selectStore.getMatModelOptions
  const row = (matParameterOptionsList || []).filter(
    (p: any) => p.fieldId === id,
  );
  return row[0]?.label || "";
}