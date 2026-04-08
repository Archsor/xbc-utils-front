/**
 * NormalNav
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019/8/27
 * @copyright 2019 © HAND
 */

import React from 'react';
// import PropTypes from 'prop-types';

import { getClassName } from '../utils';

import NormalHeaderSearch from '../NormalHeaderSearch';
import DefaultMenu from '../DefaultMenu';

function getDefaultNavClassName(...paths: string[]) {
  return getClassName('nav', ...paths);
}

export const NormalNav = (props: any) => {
  const {
    collapsed,
    getClassName: getNavClassName = getDefaultNavClassName,
    components = {},
    onSearchMouseEnter,
    handleToggleCollapse = () => {},
  } = props;

  const Menu = components.Menu || DefaultMenu;
  const HeaderSearch = components.HeaderSearch || NormalHeaderSearch;
  return (
    <div className={getNavClassName('container')}>
      <div
        className={getNavClassName('normal', 'search')}
        onMouseEnter={onSearchMouseEnter}
      >
        <HeaderSearch
          collapsed={collapsed}
          handleToggleCollapse={handleToggleCollapse}
        />
      </div>
      <div className={getNavClassName('menu')}>
        <Menu collapsed={collapsed} offsetTop={80} />
      </div>
    </div>
  );
};
