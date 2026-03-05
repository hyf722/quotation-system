/*
 * @Description: 
 * @Date: 2026-01-05 10:03:25
 * @LastEditTime: 2026-01-13 13:45:48
 * @FilePath: \quotation-system\src\api\quotation\parameter-group.ts
 */
import request from "@/utils/axios.ts";


/** 获取选择API数据 */
export function getSelectApi(data: any) {
  return request({
    url: "/quotation/base/parameterGroup/getSelect.do",
    method: "get",
    data,
  });
}

/** 材料模型列表 */
export function parameterGroupListApi(params: any) {
  return request({
    url: "/quotation/base/parameterGroup/list.do",
    method: "get",
    params,
  });
}

/** 保存材料模型 */
export function saveModelParameterGroupApi(data: any) {
  return request({
    url: "/quotation/base/parameterGroup/saveParameterGroup.do",
    method: "post",
    data,
  });
}

/** 获取材料模型 */
export function getParameterGroupApi(params: any) {
  return request({
    url: "/quotation/base/parameterGroup/get.do",
    method: "get",
    params,
  });
}

/** 删除材料模型 */
export function deleteParameterGroupApi(params: any) {
  return request({
    url: "/quotation/base/parameterGroup/delete.do",
    method: "get",
    params,
  });
}



export function saveSelectParameterGroupApi(data: any) {
  return request({
    url: "/quotation/base/parameterGroup/saveSelect.do",
    method: "post",
    data,
  });
}


export function saveDropDownParameterGroupApi(data: any) {
  return request({
    url: "/quotation/base/parameterGroup/saveDropDown.do",
    method: "post",
    data,
  });
}

export function deleteDropDownParameterGroupApi(params: any) {
  return request({
    url: "/quotation/base/parameterGroup/deleteDropDown.do",
    method: "get",
    params,
  });
}



export function deleteSelectParameterGroupApi(params: any) {
  return request({
    url: "/quotation/base/parameterGroup/deleteSelect.do",
    method: "get",
    params,
  });
}
