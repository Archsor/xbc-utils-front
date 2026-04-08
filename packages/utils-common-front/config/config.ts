import { extendParentConfig } from '@hzerojs/plugin-micro';

export default extendParentConfig({
  webpack5:{},
  // 开启fastRefresh此配置，每次修改config文件都需要重新启动dev server
  // fastRefresh: {},
  routes: [
    
    {
      path: '/test/blank',
      name: 'blank2',
      title: 'blank2',
      icon: 'smile',
      authorized: true,
      fff: 33,
      component: './blank2',
    },
  ],
  hash: true,
  hzeroMicro: {
    microConfig: {
      'registerRegex': '\\/.*',
    }
  },
  // 如果存在发布 lib 包需求,可以解开该配置，对应 babelrc 中的内容
  // 注意若父模块与子模块都配置了module-resolver插件,请保证数组的第三个参数不能为同一个字符串或者都为空
  // extraBabelPlugins: [
  //   [
  //     'module-resolver',
  //     {
  //       root: ['./'],
  //       alias: {
  //         '@': './src',
  //       },
  //     },
  //   ],
  // ],
});
