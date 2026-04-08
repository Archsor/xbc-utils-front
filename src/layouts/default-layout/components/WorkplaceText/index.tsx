import React from 'react';
import { shallowEqual, useSelector } from 'dva';
import WorkplaceText from './workplaceText';

const Index = () => {
  const multiTabFlag = useSelector(
    (state: any) =>
      state?.user?.currentUser?.userThemeConfig?.multiTabFlag === undefined
        ? 1
        : state?.user?.currentUser?.userThemeConfig?.multiTabFlag,
    shallowEqual
  );
  if (!multiTabFlag) {
    return <WorkplaceText />;
  }
  return null;
};
export default Index;
