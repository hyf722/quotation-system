/*
 * @Description: 
 * @Date: 2026-01-05 10:05:00
 * @LastEditTime: 2026-01-14 17:13:40
 * @FilePath: \quotation-system\src\api\quotation\cost-base.ts
 */
import request from "@/utils/axios.ts";

/** 成本基础列表 */
export function getCostBaseListApi(params: any) {
  return request({
    url: "/quotation/base/costBase/list.do",
    method: "get",
    params,
  });
}

/** 保存成本基础 */
export function costBaseSaveApi(data: any) {
  return request({
    url: "/quotation/base/costBase/save.do",
    method: "post",
    data,
  });
}



// export function getCostBaseApi(data: any) {
//   return request({
//     url: "/quotation/base/costBase/get.do",
//     method: "post",
//     data,
//   });
// }


export function getRateTxtApi(params: any) {
  return request({
    url: "/quotation/base/material/getRateTxt.do",
    method: "get",
    params,
  });
}


export function getCostBaseApi(data: any) {
  // 本地 mock
  return Promise.resolve({
    "code": 0,
    "msg": "获取成功222",
    "list": {
        "product": {
            "matCode": "XL-B58",
            "matName": "彩色龙纹",
            "purchasePrice": 0,
            "parameterField": [
                {
                    "dropDown": [],
                    "InActived": 0,
                    "defaultValue": "1",
                    "dataType": "数字类型",
                    "formulaReality": "cv1*cv2*cv3*2/1000000",
                    "label": "长",
                    "isShowOnSalesQuotationPage": 1,
                    "formulaShow": "长*宽*高*2/1000000",
                    "isReadOnly": 0,
                    "isShowOnCostParameterPage": 1,
                    "sortBy": 0,
                    "value": "cv1",
                    "cv1": "1"
                },
                {
                    "dropDown": [],
                    "InActived": 0,
                    "defaultValue": "1",
                    "dataType": "数字类型",
                    "formulaReality": "cv1*cv2*cv3*2/1000000",
                    "label": "宽",
                    "isShowOnSalesQuotationPage": 1,
                    "formulaShow": "长*宽*高*2/1000000",
                    "isReadOnly": 0,
                    "isShowOnCostParameterPage": 1,
                    "sortBy": 0,
                    "value": "cv2",
                    "cv2": "1"
                },
                {
                    "cv3": "1",
                    "dropDown": [],
                    "InActived": 0,
                    "defaultValue": "1",
                    "dataType": "数字类型",
                    "formulaReality": "cv1*cv2*cv3*2/1000000",
                    "label": "高",
                    "isShowOnSalesQuotationPage": 1,
                    "formulaShow": "长*宽*高*2/1000000",
                    "isReadOnly": 0,
                    "isShowOnCostParameterPage": 1,
                    "sortBy": 0,
                    "value": "cv3"
                },
                {
                    "cv4": "1",
                    "dropDown": [
                        {
                            "dropDownName": "定制",
                            "price": 24,
                            "ItemMemo": "",
                            "ParameterId": 15,
                            "parameterGroupId": 13,
                            "dropDownId": 14
                        },
                        {
                            "dropDownName": "8-20厚",
                            "price": 23.2,
                            "ItemMemo": "",
                            "ParameterId": 15,
                            "parameterGroupId": 13,
                            "dropDownId": 15
                        },
                        {
                            "dropDownName": "5-6厚",
                            "price": 23.8,
                            "ItemMemo": "",
                            "ParameterId": 15,
                            "parameterGroupId": 13,
                            "dropDownId": 16
                        },
                        {
                            "dropDownName": "20-30厚",
                            "price": 23.8,
                            "ItemMemo": "",
                            "ParameterId": 15,
                            "parameterGroupId": 13,
                            "dropDownId": 17
                        },
                        {
                            "dropDownName": "3厚",
                            "price": 24.2,
                            "ItemMemo": "",
                            "ParameterId": 15,
                            "parameterGroupId": 13,
                            "dropDownId": 18
                        }
                    ],
                    "InActived": 0,
                    "defaultValue": "1",
                    "dataType": "下拉类型",
                    "formulaReality": "cv1*cv2*cv3*2/1000000",
                    "label": "系数",
                    "isShowOnSalesQuotationPage": 1,
                    "formulaShow": "长*宽*高*2/1000000",
                    "isReadOnly": 0,
                    "isShowOnCostParameterPage": 1,
                    "sortBy": 0,
                    "value": "cv4"
                },
                {
                    "dropDown": [],
                    "InActived": 0,
                    "defaultValue": "1",
                    "dataType": "数字类型",
                    "formulaReality": "cv1*cv2*cv1*cv5/1000000",
                    "label": "长",
                    "isShowOnSalesQuotationPage": 1,
                    "formulaShow": "长*宽*厚度*密度/1000000",
                    "isReadOnly": 0,
                    "isShowOnCostParameterPage": 1,
                    "sortBy": 0,
                    "value": "cv1",
                    "cv1": "1"
                },
                {
                    "dropDown": [],
                    "InActived": 0,
                    "defaultValue": "1",
                    "dataType": "数字类型",
                    "formulaReality": "cv1*cv2*cv1*cv5/1000000",
                    "label": "宽",
                    "isShowOnSalesQuotationPage": 1,
                    "formulaShow": "长*宽*厚度*密度/1000000",
                    "isReadOnly": 0,
                    "isShowOnCostParameterPage": 1,
                    "sortBy": 0,
                    "value": "cv2",
                    "cv2": "1"
                },
                {
                    "dropDown": [],
                    "cv5": "0",
                    "InActived": 0,
                    "defaultValue": "0",
                    "dataType": "数字类型",
                    "formulaReality": "cv1*cv2*cv1*cv5/1000000",
                    "label": "密度",
                    "isShowOnSalesQuotationPage": 0,
                    "formulaShow": "长*宽*厚度*密度/1000000",
                    "isReadOnly": 1,
                    "isShowOnCostParameterPage": 0,
                    "sortBy": 0,
                    "value": "cv5"
                },
                {
                    "dropDown": [],
                    "InActived": 0,
                    "defaultValue": "1",
                    "dataType": "数字类型",
                    "formulaReality": "cv1*cv2*cv1*cv5/1000000",
                    "label": "厚度",
                    "isShowOnSalesQuotationPage": 1,
                    "formulaShow": "长*宽*厚度*密度/1000000",
                    "isReadOnly": 0,
                    "isShowOnCostParameterPage": 1,
                    "sortBy": 0,
                    "value": "cv1",
                    "cv1": "1"
                }
            ],
            "routingId": 0,
            "operationField": null,
            "administrativeExpenses": [],
            "formulaShow": "长*宽*厚度*密度/1000000",
            "formulaReality": "cv1*cv2*cv1*cv5/1000000"
        },
        "bom": [
            {
                "matCode": "CP-LS-0013333",
                "matName": "铝板",
                "purchasePrice": 12,
                "parameterField": [
                    {
                        "dropDown": [],
                        "InActived": 0,
                        "defaultValue": "1",
                        "dataType": "数字类型",
                        "formulaReality": "cv1*cv2*cv3*2/1000000",
                        "label": "长",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "长*宽*高*2/1000000",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv1",
                        "cv1": "1"
                    },
                    {
                        "dropDown": [],
                        "InActived": 0,
                        "defaultValue": "1",
                        "dataType": "数字类型",
                        "formulaReality": "cv1*cv2*cv3*2/1000000",
                        "label": "宽",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "长*宽*高*2/1000000",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv2",
                        "cv2": "1"
                    },
                    {
                        "cv3": "1",
                        "dropDown": [],
                        "InActived": 0,
                        "defaultValue": "1",
                        "dataType": "数字类型",
                        "formulaReality": "cv1*cv2*cv3*2/1000000",
                        "label": "高",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "长*宽*高*2/1000000",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv3"
                    },
                    {
                        "cv4": "1",
                        "dropDown": [
                            {
                                "dropDownName": "定制",
                                "price": 24,
                                "ItemMemo": "",
                                "ParameterId": 15,
                                "parameterGroupId": 13,
                                "dropDownId": 14
                            },
                            {
                                "dropDownName": "8-20厚",
                                "price": 23.2,
                                "ItemMemo": "",
                                "ParameterId": 15,
                                "parameterGroupId": 13,
                                "dropDownId": 15
                            },
                            {
                                "dropDownName": "5-6厚",
                                "price": 23.8,
                                "ItemMemo": "",
                                "ParameterId": 15,
                                "parameterGroupId": 13,
                                "dropDownId": 16
                            },
                            {
                                "dropDownName": "20-30厚",
                                "price": 23.8,
                                "ItemMemo": "",
                                "ParameterId": 15,
                                "parameterGroupId": 13,
                                "dropDownId": 17
                            },
                            {
                                "dropDownName": "3厚",
                                "price": 24.2,
                                "ItemMemo": "",
                                "ParameterId": 15,
                                "parameterGroupId": 13,
                                "dropDownId": 18
                            }
                        ],
                        "InActived": 0,
                        "defaultValue": "1",
                        "dataType": "下拉类型",
                        "formulaReality": "cv1*cv2*cv3*2/1000000",
                        "label": "系数",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "长*宽*高*2/1000000",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv4"
                    }
                ],
                "routingId": 22,
                "operationField": {
                    "22": [
                        {
                            "35": 0,
                            "isUserInterface": 1,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "铝板雕刻",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 0,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 10,
                            "value": "35"
                        },
                        {
                            "36": 0,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "岩板切割",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 0,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 20,
                            "value": "36"
                        },
                        {
                            "37": 0,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "钻孔攻牙",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 0,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 30,
                            "value": "37"
                        },
                        {
                            "38": 0,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "抛光拉丝",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 0,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 40,
                            "value": "38"
                        },
                        {
                            "39": 0,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "烤漆",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 0,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 50,
                            "value": "39"
                        },
                        {
                            "40": 0,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "岩板/镶嵌",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 0,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 60,
                            "value": "40"
                        },
                        {
                            "33": 10,
                            "isUserInterface": 1,
                            "select": [
                                {
                                    "operationDropDownName": "青古铜",
                                    "isDefaultSelected": 1,
                                    "price": 11,
                                    "sortBy": 10,
                                    "operationDropDownId": 11
                                },
                                {
                                    "operationDropDownName": "红古铜",
                                    "isDefaultSelected": 0,
                                    "price": 12,
                                    "sortBy": 20,
                                    "operationDropDownId": 12
                                }
                            ],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "面板抛光",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 0,
                            "price": 10,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 70,
                            "value": "33"
                        }
                    ]
                },
                "administrativeExpenses": [
                    {
                        "administrativeExpensesId": 6,
                        "itemMemo": "",
                        "inActived": 0,
                        "isCalculatedBasedOnTheCostRate": 0,
                        "administrativeExpensesName": "固定成本",
                        "defaultValue": 15,
                        "key": "administrativeExpensesCost"
                    },
                    {
                        "administrativeExpensesId": 7,
                        "itemMemo": "",
                        "inActived": 0,
                        "isCalculatedBasedOnTheCostRate": 1,
                        "administrativeExpensesName": "管理成本",
                        "defaultValue": 0.12,
                        "key": "administrativeExpensesCost"
                    },
                    {
                        "administrativeExpensesId": 8,
                        "itemMemo": "",
                        "inActived": 0,
                        "isCalculatedBasedOnTheCostRate": 0,
                        "administrativeExpensesName": "其他成本",
                        "defaultValue": 15,
                        "key": "administrativeExpensesCost"
                    }
                ],
                "formulaShow": "长*宽*高*2/1000000",
                "formulaReality": "cv1*cv2*cv3*2/1000000"
            },
            {
                "matCode": "XTY-2",
                "matName": "底座",
                "purchasePrice": 10,
                "parameterField": [],
                "routingId": 0,
                "operationField": null,
                "administrativeExpenses": [],
                "formulaShow": null,
                "formulaReality": null
            }
        ]
    }
});
}
