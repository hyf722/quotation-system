/*
 * @Description: 
 * @Date: 2026-02-02 21:38:58
 * @LastEditTime: 2026-02-27 08:57:23
 * @FilePath: \quotation-system\src\utils\adaptToCascaderOptions.ts
 */

export function adaptToCascaderOptions(data: any[] = []) {
  if (!Array.isArray(data)) return [];

  const loop = (list: any[]): any[] => {
    return list.map(item => {
      const isLeaf = !item.children || item.children.length === 0;

      const option: any = {
        label: isLeaf
          ? `${item.matCode} ${item.matName}`
          : item.matGroupName || item.matName,
        value: item.matCode || item.matGroup,
      };

      if (Array.isArray(item.children) && item.children.length > 0) {
        option.children = loop(item.children);
      }

      return option;
    });
  };

  return loop(data);
}


export const filter = (inputValue: any, path: any) => {
  return path.some(
    (option: any) =>
      option.label.toLowerCase().indexOf(inputValue?.toLowerCase()) > -1
  );
};
