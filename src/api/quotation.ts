/*
 * @Description: 
 * @Date: 2025-12-23 17:44:11
 * @LastEditTime: 2026-01-04 14:18:42
 * @FilePath: \quotation-system\src\api\quotation.ts
 */
import request from '../utils/axios';


/**
 * 获取选择API数据
 * 该函数用于调用后端接口获取物料模型选择数据
 * 
 * @param data - 请求参数对象，包含查询条件等信息
 * @returns 返回API请求的响应结果
 */
export function getSelectApi(data: any) {
  return request({
    url: "/quotation/base/matModel/getSelect.do",
    method: "get",
    data,
  });
}



// 
/**
 * 保存操作API接口
 * 用于向服务器发送保存操作请求
 * @param data - 请求数据，包含需要保存的操作相关信息
 * @returns 返回请求结果的Promise对象
 */
export function saveOperationApi(data: any) {
  return request({
    url: "/quotation/base/operation/save.do",
    method: "post",
    data,
  });
}


/**
 * 获取操作列表API
 * 用于请求获取基础操作列表数据
 * 
 * @param data - 请求参数对象，包含查询条件等信息
 * @returns 返回API请求的Promise对象
 */
export function listOperationApi(data: any) {
  return request({
    url: "/quotation/base/operation/list.do",
    method: "get",
    data,
  });
}




/**
 * 获取操作API数据
 * 该函数用于调用后端接口获取报价基础操作相关数据
 * 
 * @param params - 请求参数对象，包含查询条件
 * @returns 返回请求的Promise结果
 */
export function getOperationApi(params: any) {
    return request({
        url: "/quotation/base/operation/get.do",
        method: "get",
        params,
    });
}

/**
 * 删除操作API接口
 * 调用后端接口执行删除操作
 * 
 * @param params - 请求参数对象，包含删除操作所需的相关参数
 * @returns 返回请求的Promise结果，具体返回类型取决于request函数的实现
 */
export function deleteOperationApi(params: any) {
    return request({
        url: "/quotation/base/operation/delete.do",
        method: "get",
        params,
    });
}


/**
 * 保存路由API数据
 * @param data - 要保存的路由数据，可以是任意类型的数据对象
 * @returns 返回请求的Promise结果，包含API响应数据
 */
export function saveRoutingApi(data: any) {
  return request({
    url: "/quotation/base/routing/save.do",
    method: "post",
    data,
  });
}


/**
 * 获取路由列表API
 * 用于调用后端接口获取路由基础信息列表
 * 
 * @param params - 请求参数对象，包含查询条件
 * @returns 返回API请求的Promise结果
 */
export function listRoutingApi(params: any) {
    return request({
        url: "/quotation/base/routing/list.do",
        method: "get",
        params,
    });
}


/**
 * 获取路由API数据
 * 该函数用于调用后端路由相关的API接口，获取基础报价路由信息
 * @param params - 请求参数对象，包含调用API所需的各种参数
 * @returns 返回API请求的响应结果
 */
export function getRoutingApi(params: any) {
    return request({
        url: "/quotation/base/routing/get.do",
        method: "get",
        params,
    });
}

/**
 * 删除路由API
 * 该函数用于调用后端API删除路由配置
 * 
 * @param params - 请求参数对象，包含删除操作所需的相关参数
 * @returns 返回请求的Promise结果，具体返回类型取决于request函数的实现
 */
export function deleteRoutingApi(params: any) {
    return request({
        url: "/quotation/base/routing/delete.do",
        method: "get",
        params,
    });
}



/**
 * 获取材料模型列表API
 * 用于请求获取材料模型的基础数据列表
 * @param params - 请求参数对象，包含查询条件
 * @returns 返回API请求的Promise对象
 */
export function listMatModelApi(params: any) {
    return request({
        url: "/quotation/base/matModel/list.do",
        method: "get",
        params,
    });
}

/**
 * 保存材料模型API接口
 * 调用后端接口保存材料模型数据
 * 
 * @param data - 要保存的材料模型数据，类型为any
 * @returns 返回API请求的响应结果
 */
export function saveMatModelApi(data: any) {
  return request({
    url: "/quotation/base/matModel/saveModel.do",
    method: "post",
    data,
  });
}


/**
 * 获取材料模型API数据
 * 该函数用于调用后端接口获取材料模型相关数据
 * 
 * @param params - 请求参数对象，包含查询条件
 * @returns 返回请求结果的Promise对象
 */
export function getMatModelApi(params: any) {
    return request({
        url: "/quotation/base/matModel/get.do",
        method: "get",
        params,
    });
}


/**
 * 删除材料模型API接口
 * 用于调用后端删除材料模型的接口
 * 
 * @param params - 删除材料模型所需的参数对象
 * @returns 返回API请求的响应结果
 */
export function deleteMatModelApi(params: any) {
    return request({
        url: "/quotation/base/matModel/delete.do",
        method: "get",
        params,
    });
}




/**
 * 获取材料分组列表API
 * 调用后端接口获取材料分组信息列表
 * @param params - 请求参数对象，包含查询条件
 * @returns 返回请求结果的Promise对象
 */
export function matGroupListApi(params: any) {
    return request({
        url: "/quotation/base/matGroup/matGroupList.do",
        method: "get",
        params,
    });
}

/**
 * 保存材料组API接口
 * 调用后端接口保存材料组信息
 * @param data - 需要保存的材料组数据
 * @returns 返回API请求的响应结果
 */
export function saveMatGroupApi(data: any) {
  return request({
    url: "/quotation/base/matGroup/saveMatGroup.do",
    method: "post",
    data,
  });
}

/**
 * 删除材料组API接口
 * 调用后端接口删除指定的材料组信息
 * 
 * @param params - 请求参数对象，包含删除操作所需的相关参数
 * @returns 返回请求结果的Promise对象
 */
export function deleteMatGroupApi(params: any) {
    return request({
        url: "/quotation/base/matGroup/deleteMatGroup.do",
        method: "get",
        params,
    });
}


/**
 * 获取材料编码列表API
 * 用于请求材料基础信息中的材料编码列表数据
 * @param params - 请求参数对象，包含查询条件
 * @returns 返回API请求的Promise对象
 */
export function matCodeListApi(params: any) {
    return request({
        url: "/quotation/base/material/matCodeList.do",
        method: "get",
        params,
    });
}


/**
 * 获取材料编码API接口
 * 调用后端接口获取材料编码相关信息
 * 
 * @param params - 请求参数对象，包含查询条件
 * @returns 返回API请求的Promise结果
 */
export function getMatCodeApi(params: any) {
    return request({
        url: "/quotation/base/material/getMatCode.do",
        method: "get",
        params,
    });
}


/**
 * 删除材料编码API接口
 * 调用后端接口删除指定的材料编码信息
 * 
 * @param params - 请求参数对象，包含需要删除的材料编码相关信息
 * @returns 返回API请求的响应结果
 */
export function deleteMatCodeApi(params: any) {
    return request({
        url: "/quotation/base/material/deleteMatCode.do",
        method: "get",
        params,
    });
}



export function saveMatCodeApi(data: any) {
  return request({
    url: "/quotation/base/material/saveMatCode.do",
    method: "post",
    data,
  });
}


export function getMatGroupTreeApi(data: any) {
  return request({
    url: "/quotation/base/matGroup/MatGroupTree.do",
    method: "get",
    data,
  });
}



export function getMatBaseUomListApi(data: any) {
  return request({
    url: "/quotation/base/material/matBaseUomList.do",
    method: "get",
    data,
  });
}



export function getMatFiltrationListApi(data: any) {
  return request({
    url: "/quotation/base/matGroup/MatFiltrationList.do",
    method: "get",
    data,
  });
}



export function getReadApi(params: any) {
  return request({
    url: "/quotation/form/config/getRead.do",
    method: "get",
    params,
  });
}


export function getMatCodeSelectApi(params: any) {
  return request({
    url: "/quotation/base/material/matCodeSelect.do",
    method: "get",
    params,
  });
}


export function getBaseSelectApi(params: any) {
  return request({
    url: "/quotation/base/material/getBaseSelect.do",
    method: "get",
    params,
  });
}



export function getCostBaseListApi(params: any) {
  return request({
    url: "/quotation/base/costBase/list.do",
    method: "get",
    params,
  });
}


export function getCostBaseSaveApi(data: any) {
  return request({
    url: "/quotation/base/costBase/save.do",
    method: "post",
    data,
  });
}
