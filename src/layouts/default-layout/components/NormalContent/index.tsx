import React from 'react';
import SwitchTabs from '../SwitchTabs';

const NormalContent = ({ getClassName: getContentClassName, children, tabsExtra }: any) => {
  // const routerData = useModel('hzeroLayout', state => state.routerData);
  // const getRoutes = useModel('hzeroLayout', state => state.getRoutes);

  // const routes = useMemo(() => getRoutes(), [routerData]);

  // TODO DefaultSuspensionBall Feedback 迁移
  return (
    <div className={getContentClassName('container')}>
      {/* TODO */}
      {/* <Feedback /> */}
      <SwitchTabs
        // originalRoutes={routes}
        tabsExtra={tabsExtra}
        persistent={{
          cacheName: 'use-switch-tabs-state',
        }}
      >
        {children}
      </SwitchTabs>
    </div>
  );
};

export default NormalContent;
