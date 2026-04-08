import React from 'react';

import { Icon } from 'choerodon-ui/pro';

import Icons from 'components/Icons';

const MenuIcon = ({ menu, classPrefix = 'main-menu-item', style }) => {
  const className = React.useMemo(
    () => `${classPrefix}-icon ${classPrefix}-icon-img`,
    [classPrefix]
  );
  const { name, icon, path } = menu;

  return name.includes('choerodon') && path.includes('hlcd') ? (
    <Icon
      type={icon || 'system-management'}
      style={style || { fontSize: '12px' }}
      className={className}
    />
  ) : (
    <Icons type={icon || 'system-management'} className={className} />
  );
};

export default MenuIcon;
