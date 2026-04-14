/*
 * @Description: 
 * @Date: 2026-01-14 18:07:54
 * @LastEditTime: 2026-01-15 23:24:36
 * @FilePath: \quotation-system\src\stores\tempData.js
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/**
 * 用户状态管理
 */
export const userTempData = defineStore('tempData', () => {
    const userTempData = ref({
        "product": {
            "matCode": "XL-B58",
            "matName": "彩色龙纹",
            "purchasePrice": 0,
            "parameterField": [],
            "routingId": [
                19,
                22
            ],
            "operationField": {
                "19": [
                    {
                        "38": 16,
                        "isUserInterface": 1,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "公式",
                        "label": "抛光拉丝",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 0,
                        "price": 16,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 10,
                        "operationType": 1,
                        "value": "38"
                    },
                    {
                        "39": 17,
                        "isUserInterface": 1,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "",
                        "label": "烤漆",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 0,
                        "price": 17,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 20,
                        "operationType": 1,
                        "value": "39"
                    },
                    {
                        "34": 12,
                        "isUserInterface": 0,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "",
                        "label": "折弯",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 0,
                        "price": 12,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 30,
                        "operationType": 1,
                        "value": "34"
                    }
                ],
                "22": [
                    {
                        "35": 13,
                        "isUserInterface": 1,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "",
                        "label": "铝板雕刻",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 1,
                        "price": 13,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 10,
                        "operationType": 1,
                        "value": "35"
                    },
                    {
                        "36": 14,
                        "isUserInterface": 0,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "",
                        "label": "岩板切割",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 1,
                        "price": 14,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 20,
                        "operationType": 1,
                        "value": "36"
                    },
                    {
                        "37": 15,
                        "isUserInterface": 0,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "",
                        "label": "钻孔攻牙",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 1,
                        "price": 15,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 30,
                        "operationType": 1,
                        "value": "37"
                    },
                    {
                        "38": 16,
                        "isUserInterface": 0,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "",
                        "label": "抛光拉丝",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 1,
                        "price": 16,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 40,
                        "operationType": 1,
                        "value": "38"
                    },
                    {
                        "39": 17,
                        "isUserInterface": 0,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "",
                        "label": "烤漆",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 1,
                        "price": 17,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 50,
                        "operationType": 1,
                        "value": "39"
                    },
                    {
                        "40": 18,
                        "isUserInterface": 0,
                        "select": [],
                        "InActived": 0,
                        "formulaExpression": "",
                        "label": "岩板/镶嵌",
                        "isShowOnSalesQuotationPage": 1,
                        "isReadOnly": 1,
                        "price": 18,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 60,
                        "operationType": 1,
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
                        "operationType": 2,
                        "value": "33"
                    }
                ]
            },
            "data": {
                "19": [
                    {
                        "34": 8,
                        "38": 3.5,
                        "39": 5
                    }
                ],
                "22": [
                    {
                        "33": 0,
                        "35": 5,
                        "36": 12.5,
                        "37": 0.3,
                        "38": 3.5,
                        "39": 5,
                        "40": 10
                    }
                ]
            },
            "administrativeExpenses": {
                "19": [
                    {
                        "administrativeExpensesId": 6,
                        "itemMemo": "",
                        "inActived": 0,
                        "isCalculatedBasedOnTheCostRate": 0,
                        "administrativeExpensesName": "固定成本",
                        "defaultValue": 15,
                        "key": "administrativeExpensesCost"
                    }
                ],
                "22": [
                    {
                        "administrativeExpensesId": 6,
                        "itemMemo": "",
                        "inActived": 0,
                        "isCalculatedBasedOnTheCostRate": 0,
                        "administrativeExpensesName": "固定成本",
                        "defaultValue": 15,
                        "key": "administrativeExpensesCost"
                    }
                ]
            },
            "formulaShow": "",
            "formulaReality": ""
        },
        "bom": [
            {
                "matCode": "XTY-2",
                "matName": "底座",
                "purchasePrice": 10,
                "parameterField": [
                    {
                        "dropDown": [],
                        "InActived": 0,
                        "cv8": "1",
                        "defaultValue": "1",
                        "dataType": "数字类型",
                        "formulaReality": "",
                        "label": "个",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv8"
                    }
                ],
                "routingId": [
                    23
                ],
                "operationField": {},
                "data": {
                    "23": [
                        {
                            "cv4": "",
                            "cv3": "",
                            "cv6": "",
                            "cv5": "",
                            "routingId": 23,
                            "cv8": "",
                            "cv7": "",
                            "cv9": "",
                            "purchasePrice": 10,
                            "matGroup": "001-1",
                            "cv10": "",
                            "matCode": "XTY-2",
                            "cv2": "",
                            "matName": "底座",
                            "cv1": ""
                        }
                    ]
                },
                "administrativeExpenses": {},
                "formulaShow": "",
                "formulaReality": "cv8"
            },
            {
                "matCode": "CP-LS-0013333",
                "matName": "铝板",
                "purchasePrice": 12,
                "parameterField": [
                    {
                        "dropDown": [],
                        "InActived": 0,
                        "defaultValue": "100",
                        "dataType": "数字类型",
                        "formulaReality": "cv1*cv2*cv3*cv4*2/1000000",
                        "label": "长",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "长*宽*高*系数*2/1000000",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv1",
                        "cv1": "100"
                    },
                    {
                        "dropDown": [],
                        "InActived": 0,
                        "defaultValue": "100",
                        "dataType": "数字类型",
                        "formulaReality": "cv1*cv2*cv3*cv4*2/1000000",
                        "label": "宽",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "长*宽*高*系数*2/1000000",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv2",
                        "cv2": "100"
                    },
                    {
                        "dropDown": [],
                        "cv3": "100",
                        "InActived": 0,
                        "defaultValue": "100",
                        "dataType": "数字类型",
                        "formulaReality": "cv1*cv2*cv3*cv4*2/1000000",
                        "label": "高",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "长*宽*高*系数*2/1000000",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv3"
                    },
                    {
                        "cv4": 24,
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
                        "formulaReality": "cv1*cv2*cv3*cv4*2/1000000",
                        "label": "系数",
                        "isShowOnSalesQuotationPage": 1,
                        "formulaShow": "长*宽*高*系数*2/1000000",
                        "isReadOnly": 0,
                        "isShowOnCostParameterPage": 1,
                        "sortBy": 0,
                        "value": "cv4"
                    }
                ],
                "routingId": [
                    22
                ],
                "operationField": {
                    "22": [
                        {
                            "35": 13,
                            "isUserInterface": 1,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "铝板雕刻",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 13,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 10,
                            "operationType": 1,
                            "value": "35"
                        },
                        {
                            "36": 14,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "岩板切割",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 14,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 20,
                            "operationType": 1,
                            "value": "36"
                        },
                        {
                            "37": 15,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "钻孔攻牙",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 15,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 30,
                            "operationType": 1,
                            "value": "37"
                        },
                        {
                            "38": 16,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "抛光拉丝",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 16,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 40,
                            "operationType": 1,
                            "value": "38"
                        },
                        {
                            "39": 17,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "烤漆",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 17,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 50,
                            "operationType": 1,
                            "value": "39"
                        },
                        {
                            "40": 18,
                            "isUserInterface": 0,
                            "select": [],
                            "InActived": 0,
                            "formulaExpression": "",
                            "label": "岩板/镶嵌",
                            "isShowOnSalesQuotationPage": 1,
                            "isReadOnly": 1,
                            "price": 18,
                            "isShowOnCostParameterPage": 1,
                            "sortBy": 60,
                            "operationType": 1,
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
                            "operationType": 2,
                            "value": "33"
                        }
                    ]
                },
                "data": {
                    "22": [
                        {
                            "33": 7.5,
                            "35": 5,
                            "36": 12.5,
                            "37": 0.3,
                            "38": 3.5,
                            "39": 5,
                            "40": 10,
                            "routingId": 22,
                            "purchasePrice": 12,
                            "matGroup": "001-1",
                            "cv2": "",
                            "matName": "铝板",
                            "cv1": "",
                            "cv4": "",
                            "cv3": "",
                            "cv6": "",
                            "cv5": "",
                            "cv8": "",
                            "cv7": "",
                            "cv9": "",
                            "cv10": "",
                            "matCode": "CP-LS-0013333"
                        }
                    ]
                },
                "administrativeExpenses": {
                    "22": [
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
                    ]
                },
                "formulaShow": "长*宽*高*系数*2/1000000",
                "formulaReality": "cv1*cv2*cv3*cv4*2/1000000"
            }
        ]
    })
    // 状态
    return {
        // 状态
        userTempData
    }
})