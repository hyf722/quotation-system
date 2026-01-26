
export function adaptToCascaderOptions(data = []) {
  if (!Array.isArray(data)) return [];

  return data.map((group: any) => {
    const option = {
      label: group.matGroupName,
      value: group.matGroup,
      children: [],
    };

    if (Array.isArray(group.children)) {
      option.children = group.children.map((item: any) => ({
        label:item.matCode + item.matName,
        value: item.matCode,
      }));
    }

    return option;
  });
}

export const filter = (inputValue: any, path: any) => {
  return path.some(
    (option: any) =>
      option.label.toLowerCase().indexOf(inputValue.toLowerCase()) > -1
  );
};
