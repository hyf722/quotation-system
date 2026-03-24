/*
 * @Description: 
 * @Date: 2026-03-16 17:09:29
 * @LastEditTime: 2026-03-24 10:49:19
 * @FilePath: \quotation-system\src\api\quotation\login.ts
 */
import request from '@/utils/axios.ts';

import { JSEncrypt } from 'jsencrypt';
enum Api {
  GET_SYS = '/getDateDemo.do',
  Login = '/againLogin.do', // 过期时重登录
  EXIT = '/quotation/base/loginOut/exit.do', // 退出登录
}

/**
 * @description: user login api
 */
export function loginApi(params) {
  console.log('登录参数',params);
  let rsakey={
    pubkey:"MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAkRupiYcKVGGUtDBDoR1t/1zm3ZtZgnte39iTJW6hlqjdY0UagKjpNiIv7J6XjtgfX7SgsR4AWnivqQHAICIvdPKfGZZzIs62OQ19MqrDTMoB/LvK5teNWhClv23WMUfRbP+EHgprT6hTw8U5apw1IB6i/y57NkLav792wiYBYRU4X45NoTaT+aiTSLFEflbfm94EXnhSS3vFkBmrZGy5BRNI8gmzafroslGx2Hk90CqlNdeKYxgZQ6xtvj+u33yrszWvPT6F9fsJT8aMjtvH050iYKRVct+x6Q7VRJgCI4MgvAexnTKdxW54YzvXCuO5bDiy5la7CgerWkTAq9dzXwIDAQAB"
  };
  let encrypt = new JSEncrypt();
  encrypt.setPublicKey(rsakey.pubkey);
  let encryptPwd = encrypt.encrypt(params.password);
  let encryptUser = encrypt.encrypt(params.usercode);
  // console.log('加密后的密码',encryptPwd,'加密后的用户名',encryptUser);

  params = {
    usercode:encryptUser,
    password:encryptPwd,
    dbid: params.dataName || 6769,
    dbstr: params.dbstr, //"广东兴磊金属制品有限公司", //params.dbstr ||
    domain: params.domain,//"gdxinglei.onbus.cn:9010", //params.domain ||
  };
  return request(
    {
      url: Api.Login,
      method: "post",
      params,
      // headers: {
      //   'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      // }
    },
  );
}

export function getSysMode(params) {
  params = {
    id: 82,
    dataBaseDis: '盈晨豪华版',
    version:''
  };
  return request(
    {
      url: Api.GET_SYS,
      method: "post",
      params,
    },
  );
}

// 退出登录
export function loginOutApi() {
  return request(
    {
      url: Api.EXIT,
      method: "get",
    },
  );
}



export function getLogoApi(params: any) {
  return request({
    url: "/quotation/base/import/getLogo.do",
    method: "get",
    params,
  });
}
