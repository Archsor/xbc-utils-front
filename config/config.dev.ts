import { IConfig } from 'umi'; // ref: https://umijs.org/config/

// 如果使用显示的 联邦依赖 , 可以解开下面注释
// process.env.SKIP_BUILD_CMF = 'true'; // 跳过编译本地联邦组件库依赖

export default {
  define: {
    'process.env': {
      
      // 这里修改成网关服务器后端地址
      API_HOST: 'http://172.18.15.129:8080',
      WEBSOCKET_HOST: 'http://172.18.15.129:8080/hpfm/sock-js',
      BASE_PATH: '/',
      PUBLIC_URL: '/',
      PLATFORM_VERSION: 'SAAS',
      CLIENT_ID: 'hzero-front-dev',
    },
  },
} as IConfig;
