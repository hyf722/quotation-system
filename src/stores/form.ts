/*
 * @Description: 
 * @Date: 2026-04-20 16:27:47
 * @LastEditTime: 2026-04-20 16:27:55
 * @FilePath: \quotation-system\src\stores\form.ts
 */
import { defineStore } from "pinia";

export const useFormStore = defineStore("form", {
  state: () => ({
    formDisabled: false,
  }),

  actions: {
    setDisabled(value: boolean) {
      this.formDisabled = value;
    },

    enable() {
      this.formDisabled = false;
    },

    disable() {
      this.formDisabled = true;
    },
  },
});