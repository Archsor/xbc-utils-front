/**
 * @date: 2020-10-12
 * @author: jmy <mingyang.jin@hand-china.com>
 * @copyright Copyright (c) 2020, Hand
 */

import React from 'react';
import { isEmpty } from 'lodash';

import intl from 'utils/intl';

import { defaultGetClassName } from '../utils';

// import MenuIcon from './MenuIcon';
import TrMenu from './TrMenu';

const SubMenu = props => {
  const {
    getClassName = defaultGetClassName,
    menu,
    updateUserDbd,
    userDbdMenus,
    activeMenus,
    handlePlaneMenuTrigger,
  } = props;

  return (
    <>
      {(menu?.children || []).map(item => {
        return isEmpty(item.children) ? (
          <TrMenu
            handlePlaneMenuTrigger={handlePlaneMenuTrigger}
            updateUserDbd={updateUserDbd}
            userDbdMenus={userDbdMenus}
            activeMenus={activeMenus}
            menu={{ children: [item] }}
            key={item.id}
          />
        ) : (
          <div key={item.id}>
            <div className={getClassName('menu-sub')}>
              <div>
                {/* <MenuIcon menu={item} classPrefix={getClassName('menu-sub')} /> */}
                <span className={getClassName('menu-sub-content-title')}>
                  {item.title || (item.name && intl.get(item.name)) || '...'}
                </span>
              </div>
            </div>
            <TrMenu
              handlePlaneMenuTrigger={handlePlaneMenuTrigger}
              updateUserDbd={updateUserDbd}
              userDbdMenus={userDbdMenus}
              activeMenus={activeMenus}
              menu={item}
            />
          </div>
        );
      })}
    </>
  );
};

export default SubMenu;
