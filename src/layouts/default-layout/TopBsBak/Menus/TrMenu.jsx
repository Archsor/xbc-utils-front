/**
 * @date: 2020-10-12
 * @author: jmy <mingyang.jin@hand-china.com>
 * @copyright Copyright (c) 2020, Hand
 */

import React from 'react';
import { Icon, Tooltip } from 'choerodon-ui';
import classNames from 'classnames';

import { defaultGetClassName } from '../utils';

import MenuIcon from './MenuIcon';
import { openMenu } from '../../components/DefaultMenu/utils';
import { findMenuIndex } from './utils';
import intl from 'utils/intl';

const TrMenuItem = props => {
  const { item, getClassName } = props;
  const [tooltipShow, setTooltipShow] = React.useState(false);
  return (
    <Tooltip
      title={item.name && intl.get(item.name).d(item.name)}
      visible={tooltipShow}
    >
      <span
        className={getClassName('menu-tr-content-title')}
        onMouseEnter={event => {
          // 当clientWidth与scrollWidth不相等时 说明文本长度超出可展示长度 已触发text-overflow:ellipsis
          setTooltipShow(
            !(
              event.currentTarget.clientWidth ===
              event.currentTarget.scrollWidth
            ),
          );
        }}
        onMouseLeave={() => {
          setTooltipShow(false);
        }}
      >
        {(item.name && intl.get(item.name).d(item.name)) || '...'}
      </span>
    </Tooltip>
  );
};
const TrMenu = props => {
  const {
    getClassName = defaultGetClassName,
    menu,
    updateUserDbd,
    userDbdMenus,
    activeMenus,
    handlePlaneMenuTrigger,
  } = props;

  const handleClickMenuItem = item => {
    handlePlaneMenuTrigger(false);
    openMenu(item);
  };

  const handleUpdateList = (e, item) => {
    e.stopPropagation();
    updateUserDbd(
      userDbdMenus.findIndex(temp => temp.menuId === item.id) === -1
        ? userDbdMenus
            .concat({ menuId: item.id })
            .map(tem => ({ menuId: tem.menuId }))
        : userDbdMenus
            .filter(temp => temp.menuId !== item.id)
            .map(tem => ({ menuId: tem.menuId })),
    );
  };

  return (
    <>
      {(menu?.children || []).map(item => {
        return (
          <div key={item.id}>
            <div className={getClassName('menu-tr')}>
              <div
                className={classNames({
                  [getClassName('menu-tr-content-active')]:
                    findMenuIndex(activeMenus, item) !== -1,
                  [getClassName('menu-tr-content-un-active')]:
                    findMenuIndex(activeMenus, item) === -1,
                })}
                onClick={() => handleClickMenuItem(item)}
              >
                <Icon
                  style={
                    userDbdMenus.findIndex(temp => temp.menuId === item.id) !==
                    -1
                      ? { opacity: 1 }
                      : {}
                  }
                  type="star"
                  className={classNames(getClassName('menu-tr-content-icon'), {
                    [getClassName('menu-tr-content-icon-active')]:
                      userDbdMenus.findIndex(
                        temp => temp.menuId === item.id,
                      ) !== -1,
                  })}
                  onClick={e => handleUpdateList(e, item)}
                />
                <MenuIcon menu={item} classPrefix={getClassName('menu-tr')} />
                <TrMenuItem item={item} getClassName={getClassName} />
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

export default TrMenu;
