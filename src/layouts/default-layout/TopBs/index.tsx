import React, { useEffect, useMemo, useState } from 'react';
import { Divider, Icon } from 'choerodon-ui';
import { connect } from 'dva';
import { isEqual, throttle, kebabCase } from 'lodash';
import classnames from 'classnames';
// @ts-ignore
import { trialInfoImg } from '@hzerojs_img';

import { getEnvConfig } from 'utils/iocUtils';
import { getCurrentOrganizationId, getSystemName } from 'utils/utils';

import DefaultHeaderLogo from '../components/DefaultHeaderLogo';
import UserDropdown from '../components/UserDropdown';
import DefaultListenWebSocket from '../components/DefaultListenWebSocket';
import Menus from './Menus';
import MainMenu from './Menus/MainMenu';
import MenuProvider from './Menus/MenuProvider';
import MenuConsumer from './Menus/MenuConsumer';

import HeaderSearch from './HeaderSearch';
import DefaultListenAccessToken from '../components/DefaultListenAccessToken';
// import trialInfo from '../../../../assets/trial-info.png';
import './styles.less';
import styles from './stylesm.less';
import { getStyle } from './utils';
import SwitchTabs from '../components/SwitchTabs';
import { DEBOUNCE_TIME } from 'utils/constants';
import { getComputedEntryList } from '../components/DefaultSuspensionBall/utils';
import HeaderMoreDropdown from '../components/HeaderMoreDropdown';
import { getQuickEntryList } from '../../hooks';
import DefaultCheckUserSafe from '../components/DefaultCheckUserSafe';
import WorkplaceText from '../components/WorkplaceText';

function defaultGetClassName(...paths) {
  return kebabCase(['hzero-horizontal-layout', ...paths].join('-'));
}

const TopLayout = (props: any) => {
  const config: any = useMemo(() => getEnvConfig(), []);
  const [fullScreen, setFullScreen] = useState(false);
  const [mouseEnter, setMouseEnter] = useState(false);
  // const routerData = useModel('hzeroLayout', state => state.routerData);
  // const getRoutes = useModel('hzeroLayout', state => state.getRoutes);

  // {
  //   getHeaderClassName: (v: any) => v,
  // }

  // const routes = useMemo(() => getRoutes(), [routerData]);
  const {
    // eslint-disable-next-line no-shadow
    currentUser = {},
    language,
    // extraHeaderRight,
    dispatch,
    entryList = null,
    collapsed = false,
  } = props;

  const [headerExtra, inerHeaderExtra, userDropdownExtra] = useMemo(() => {
    const _headerExtra: any = [];
    const _innerHeaderExtra: any = [];
    const _userDropdownExtra: any = [];
    if (entryList === null) {
      return [_headerExtra, _innerHeaderExtra, _userDropdownExtra];
    }
    const newExtraRight = getQuickEntryList();
    newExtraRight
      .map((item) => {
        const objIndex = entryList.findIndex((item2) => item.entryCode === item2.entryCode);

        const obj = entryList[objIndex];
        let newItem = item;
        if (obj) {
          if (obj.enableFlag === 0) {
            return false;
          }
          newItem = {
            ...item,
            entryListIndex: objIndex || item.entrySort || 0,
            ...obj,
          };
        } else if (newItem.entryCode === 'HZERO.TRACE_LOG') {
          return false;
        }
        if (newItem.entryCategory === 'NAVIGATE' || newItem.entryCategory === 'MORE') {
          if (!newItem.entrySort) {
            newItem.entrySort = 0;
          }
          return newItem;
        } else {
          return false;
        }
      })
      .filter(Boolean)
      .sort((item1, item2) => {
        return item1.entryListIndex - item2.entryListIndex;
      })
      .sort((item1, item2) => {
        return item1.entrySort - item2.entrySort;
      })
      .forEach((item) => {
        const element =
          (item.ele &&
            React.cloneElement(item.ele, {
              entryDetail: item,
              entrySort: item.entrySort,
              key: item.entryCode,
            })) ||
          (item.component &&
            React.createElement(item.component, {
              entryDetail: item,
              entrySort: item.entrySort,
              key: item.entryCode,
            }));
        if (['HZERO.MULTIPLE_LANGUAGE'].includes(item?.entryCode)) {
          _userDropdownExtra.push({
            ele: element,
            entrySort: item.entrySort,
            key: item.entryCode,
          });
        } else if (item.entryCategory === 'NAVIGATE') {
          _headerExtra.push({
            ele: element,
            entrySort: item.entrySort,
            key: item.entryCode,
          });
        } else {
          _innerHeaderExtra.push({
            ele: element,
            entrySort: item.entrySort,
            key: item.entryCode,
          });
        }

        // return element;
      });
    return [_headerExtra, _innerHeaderExtra, _userDropdownExtra];
  }, [entryList]);
  const lastHeaderExtra = useMemo(() => {
    let _lastHeaderExtra = headerExtra;
    if (inerHeaderExtra && inerHeaderExtra.length) {
      const getHeaderClassName = (...paths) => defaultGetClassName('header', ...paths);
      const __EXTRA_LEFT__ITEM = {
        entryCode: '__EXTRA_LEFT__',
        entrySort: -100,
        ele: (
          <HeaderMoreDropdown
            key="__EXTRA_LEFT__"
            // dataHierarchyFlag={dataHierarchyFlag}
            extraLeft={inerHeaderExtra}
            // hierarchicalSelectList={hierarchicalSelectList}
            getHeaderClassName={getHeaderClassName}
            // isModal={isModal}
            // isSelect={isSelect}
            // fetchDataHierarchiesList={fetchDataHierarchiesList}
          />
        ),
      };

      _lastHeaderExtra = _lastHeaderExtra.concat([__EXTRA_LEFT__ITEM]);
    }
    return _lastHeaderExtra.map((item) => item.ele);
  }, [inerHeaderExtra, headerExtra]);

  const systemName = useMemo(() => getSystemName(language), [language]);
  const { ENV_SIGN } = config;
  const logoStyles = {
    logo: !isEqual(ENV_SIGN, 'undefined') ? getStyle('header-logo-sign') : getStyle('header-logo'),
    title: getStyle('header-title'),
    // collapsed: getStyle('header-collapsed'), //  布局不需要组件内部 collapsed, 全部使用外部的 layout-collapsed 控制
    'icon-icon': getStyle('header-icon-icon'),
    'icon-img': getStyle('header-icon-img'),
  };
  const { children } = props;
  const { userThemeConfig: { menuLayout = '', multiTabFlag = 1 } = {} } = currentUser;
  useEffect(() => {
    dispatch({
      type: 'user/queryDataHierarchies',
      payload: { organizationId: getCurrentOrganizationId() },
    });
  }, []);
  useEffect(() => {
    const listen = () => {
      if (document.fullscreenElement) {
        setFullScreen(true);
      } else {
        setFullScreen(false);
      }
    };
    document.addEventListener('fullscreenchange', listen);
    return () => {
      document.removeEventListener('fullscreenchange', listen);
    };
  }, []);

  const otherIcon = React.useMemo(() => {
    if (entryList === null) {
      return null;
    }
    if (
      menuLayout === 'leftSideCallout' ||
      menuLayout === 'side-all' ||
      menuLayout === 'horizontal'
    ) {
      const res = entryList.filter((temp) => temp.entryCategory === 'MENU');
      const suspensionComponents = getComputedEntryList({
        entryList: res,
        limits: 2,
        entryCategory: 'MENU',
        style: {
          // lineHeight: '32px',
          background: 'transparent',
          // color: '#ccc',
          fontSize: '18px',
          width: '18px',
          height: '18px',
          marginRight: 0,
        },
      });

      return suspensionComponents.map((item) => {
        return (
          <div
            style={
              collapsed ? { visibility: 'hidden', position: 'fixed', opacity: 0, zIndex: -1 } : {}
            }
            key={item.key}
          >
            <div>{item.value}</div>
          </div>
        );
      });
    }
  }, [menuLayout, collapsed, entryList]);

  const handleToggleCollapse = throttle(() => {
    dispatch({
      type: 'global/updateState',
      payload: { collapsed: !collapsed },
    });
  }, DEBOUNCE_TIME);
  const collapsedFlag = React.useMemo(() => {
    if (
      menuLayout === 'leftSideCallout' ||
      menuLayout === 'side-all' ||
      menuLayout === 'horizontal'
    ) {
      return (
        <Icon
          className="collapsed"
          // className={getHeaderClassName('collapsed', 'trigger')}
          type={collapsed && !mouseEnter ? 'caidanzhankai' : 'caidanzhedie'}
          onClick={handleToggleCollapse}
        />
      );
    }
  }, [menuLayout, collapsed, mouseEnter]);
  const onMouseEnterMenu = () => {
    if (collapsed) {
      setMouseEnter(true);
    }
  };
  const onMouseLeaveMenu = () => {
    if (collapsed) {
      setMouseEnter(false);
    }
  };
  const wideMenu = language !== 'zh_CN' && language !== 'zh_TW' ? getStyle('wide-menu') : '';

  return (
    <>
      <MenuProvider>
        <div
          className={classnames(getStyle('layout'), wideMenu, {
            [getStyle('layout-collapsed')]: collapsed && !mouseEnter,
            [getStyle('layout-full-screen')]: fullScreen,
            [getStyle('layout-single-tab')]: !multiTabFlag,
          })}
        >
          <div
            className={getStyle('header')}
            style={
              currentUser?.userThemeConfig?.additionInfo?.headerColor
                ? { background: currentUser?.userThemeConfig?.additionInfo?.headerColor }
                : {}
            }
          >
            <div className={getStyle('header-left')}>
              {!isEqual(ENV_SIGN, 'undefined') && (
                <div className={getStyle('header-sign')}>
                  <img
                    src={trialInfoImg}
                    alt="trial-info"
                    className={getStyle('header-trail-img-icon')}
                  />
                  <span className={getStyle('header-sign-title')}>{ENV_SIGN}</span>
                </div>
              )}
              <DefaultHeaderLogo
                collapsed={collapsed && !mouseEnter}
                logo={currentUser?.logo}
                favicon={currentUser?.favicon}
                title={systemName || currentUser.title}
                styles={logoStyles}
              />
            </div>
            <div className={getStyle('header-content')}>
              
            </div>
          </div>
        </div>
      </MenuProvider>
      <DefaultListenWebSocket />
      <DefaultListenAccessToken />
      <DefaultCheckUserSafe />
    </>
  );
};

export default connect(({ user = {}, global = {} }: any) => ({
  menu: global.menu, // 菜单
  menuLoad: global.menuLoad, // 菜单
  routerData: global.routerData, // 路由配置
  currentUser: user.currentUser, // 当前用户
  activeTabKey: global.activeTabKey, // 当前路由
  tabs: global.tabs, // 所有 tab 页
  language: global.language, // 当前语言
  collapsed: global.collapsed, // 当前语言
  // count: global.count, // 当前消息计数
  entryList: global.entryList, // 当前导航栏
}))(TopLayout);
