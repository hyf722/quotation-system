/**
 * 树形结构路径查找工具
 */

/**
 * 在树形数据中查找节点的完整路径
 * @param tree 树形数据数组
 * @param targetValue 目标节点的值
 * @returns 从根到目标节点的完整路径数组，如果未找到返回 null
 */
export function findPathInTree(
  tree: any[],
  targetValue: string
): string[] | null {
  
  function dfs(nodes: any[], path: string[]): string[] | null {
    if (!Array.isArray(nodes) || nodes.length === 0) {
      return null;
    }
    
    for (const node of nodes) {
      const currentValue = node.value;
      const currentPath = [...path, currentValue];
      
      // 找到目标
      if (currentValue === targetValue) {
        return currentPath;
      }
      
      // 递归查找子节点
      if (node.children && Array.isArray(node.children) && node.children.length > 0) {
        const result = dfs(node.children, currentPath);
        if (result) {
          return result;
        }
      }
    }
    
    return null;
  }
  
  return dfs(tree, []);
}

/**
 * 批量查找多个节点的路径
 */
export function findMultiplePaths(
  tree: any[],
  targetValues: string[]
): Map<string, string[] | null> {
  const result = new Map<string, string[] | null>();
  
  for (const value of targetValues) {
    result.set(value, findPathInTree(tree, value));
  }
  
  return result;
}

/**
 * 获取节点的所有父节点路径（不包括自己）
 */
export function getParentPath(
  tree: any[],
  targetValue: string
): string[] | null {
  const fullPath = findPathInTree(tree, targetValue);
  return fullPath ? fullPath.slice(0, -1) : null;
}

/**
 * 根据路径查找节点对象
 */
export function findNodeByPath(
  tree: any[],
  path: string[]
): any | null {
  if (!path || path.length === 0) return null;
  
  let currentNodes = tree;
  let currentNode = null;
  
  for (const value of path) {
    currentNode = currentNodes.find(node => node.value === value);
    if (!currentNode) return null;
    currentNodes = currentNode.children || [];
  }
  
  return currentNode;
}

/**
 * 根据值查找单个节点
 */
export function findNodeByValue(
  tree: any[],
  targetValue: string
): any | null {
  for (const node of tree) {
    if (node.value === targetValue) {
      return node;
    }
    
    if (node.children?.length) {
      const found = findNodeByValue(node.children, targetValue);
      if (found) return found;
    }
  }
  
  return null;
}