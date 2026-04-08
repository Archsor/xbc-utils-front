import React from 'react';
import { configure } from 'choerodon-ui';

// 初始化
export const appInit = () => {
  console.log('appInit');
  configure({ prefixCls: 'c7n' });
}