/*
 * @Description: 
 * @Date: 2025-12-23 17:44:11
 * @LastEditTime: 2025-12-24 14:15:30
 * @FilePath: \quotation-system\src\api\quotation.ts
 */
import request from '../utils/axios';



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