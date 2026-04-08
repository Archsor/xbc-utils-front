// @ts-ignore
import React, { useContext } from 'react';
import { Icon } from 'choerodon-ui';
import intl from 'utils/intl';

const MenuButton = () => {

  return (
    <>
      <div>
        <Icon type={'gengduo'} key="icon" />
        <span>{intl.get('hzero.common.basicLayout.menu').d('菜单')}</span>
      </div>
    </>
  );
};

export default MenuButton;
