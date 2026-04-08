/**
 * @date: 2020-10-12
 * @author: jmy <mingyang.jin@hand-china.com>
 * @copyright Copyright (c) 2020, Hand
 */

import React, { useContext } from 'react';

import { defaultGetClassName } from '../utils';

import HeaderSearch from '../HeaderSearch';
// import CommonlyUsed from '../CommonlyUsed';
import MainMenu from './MainMenu';
import { MenuContext } from './utils';

const NormalNav = (props) => {
  const {
    getClassName = defaultGetClassName,
    onSearchMouseEnter,
    // planeMenuVisible = false,
    onMouseLeave = (e) => e,
    // handlePlaneMenuTrigger = () => {},
  } = props;

  const { planeMenuVisible, handlePlaneMenuTrigger } = useContext(MenuContext);

  const getDefaultNormalSearchClassName = React.useCallback(
    (...paths) => getClassName('plane-search', ...paths),
    [getClassName]
  );

  React.useEffect(() => {
    window.addEventListener('keydown', focusOnSelect);
    return () => {
      window.removeEventListener('keydown', focusOnSelect);
    };
  }, [planeMenuVisible]);

  React.useEffect(() => {
    const listen = (e) => {
      if (!planeMenuVisible) {
        return;
      }
      let { target } = e;

      while (target) {
        if (
          target?.classList?.contains('route-tabs-menu') ||
          target?.classList?.contains('hzero-plane-layout-header-left-gengduo')
        ) {
          return;
        }
        if (
          target?.classList?.contains('hzero-plane-layout-header') ||
          target?.classList?.contains('c7n-tabs-bar')
        ) {
          // 点击元素的最外层类名为 header
          // 在这里可以编写相应的逻辑
          handlePlaneMenuTrigger(false);
          return;
        }
        if (target?.parentNode) {
          target = target?.parentNode;
        } else {
          return;
        }
      }
    };
    document.addEventListener('click', listen);
    document.addEventListener('contextmenu', listen);
    return () => {
      document.removeEventListener('click', listen);
      document.removeEventListener('contextmenu', listen);
    };
  }, [planeMenuVisible]);
  const focusOnSelect = React.useCallback(
    (e) => {
      if (!(e.ctrlKey || e.metaKey) && e.key === 'Escape') {
        if (planeMenuVisible) {
          handlePlaneMenuTrigger(false);
        }
      }
    },
    [planeMenuVisible]
  );

  return (
    <div
      onMouseLeave={(e) => {
        onMouseLeave(e);
      }}
      style={planeMenuVisible ? { display: 'block' } : { display: 'none' }}
      className={getClassName('popover-container')}
    >
      <div className={getClassName('normal', 'search')} onMouseEnter={onSearchMouseEnter}>
        <HeaderSearch
          getClassName={getDefaultNormalSearchClassName}
          collapsed={false}
          planeMenuVisible={planeMenuVisible}
          handlePlaneMenuTrigger={handlePlaneMenuTrigger}
        />
      </div>
      <MainMenu />
      {/* <div
        onClick={() => {
          handlePlaneMenuTrigger(false);
        }}
        className={getClassName('menu', 'mask-top')}
      /> */}
      <div
        onClick={() => {
          handlePlaneMenuTrigger(false);
        }}
        className={getClassName('menu', 'mask-right')}
      />
    </div>
  );
};

export default NormalNav;
