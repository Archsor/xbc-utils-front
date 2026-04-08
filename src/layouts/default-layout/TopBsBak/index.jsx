/**
 * @date: 2020-10-12
 * @author: jmy <mingyang.jin@hand-china.com>
 * @copyright Copyright (c) 2020, Hand
 */

import React, { memo, useMemo, useContext, useCallback, useEffect, useState } from 'react';
import classNames from 'classnames';
import { useModel } from 'umi';
import { shallowEqual, useSelector, connect } from 'dva';
import { getCurrentOrganizationId, getSystemName } from 'utils/utils';

import DefaultCheckUserSafe from '../components/DefaultCheckUserSafe';
import DefaultListenWebSocket from '../components/DefaultListenWebSocket';
import { defaultGetClassName } from './utils';
import DefaultListenAccessToken from '../components/DefaultListenAccessToken';
import NormalHeader from './components/NormalHeader';

import MenuButton from './Menus/MenuButton';

import './styles.less';
import styles from './stylesm.less';
import MenuProvider from './Menus/MenuProvider';
import Menus from './Menus';
import { MenuContext } from './Menus/utils';
import SwitchTabs from '../components/SwitchTabs';

const switchTabsCacheConfig = {
  cacheName: 'use-switch-tabs-state',
};

const MemoedSwitchTabs = memo(SwitchTabs);

const NormalContent = ({ getClassName: getContentClassName, children, tabsExtra }) => {
  const routerData = useModel('hzeroLayout', (state) => state.routerData);
  const getRoutes = useModel('hzeroLayout', (state) => state.getRoutes);

  const routes = useMemo(() => getRoutes(), [routerData]);
  const { handlePlaneMenuTrigger } = useContext(MenuContext);
  const multiTabFlag = useSelector(
    (state) =>
      state?.user?.currentUser?.userThemeConfig?.multiTabFlag === undefined
        ? 1
        : state?.user?.currentUser?.userThemeConfig?.multiTabFlag,
    shallowEqual
  );
  const handleTabClick = useCallback(
    (e) => {
      //屏蔽原先的菜单触发
      // if (e === '_tabsExtra') {
      //   handlePlaneMenuTrigger();
      // }
    },
    [handlePlaneMenuTrigger]
  );
  return (
    <div
      className={classNames(getContentClassName('container'), {
        'single-tab-container': !multiTabFlag,
      })}
    >
      <Menus />
      <MemoedSwitchTabs
        tabsClassName={styles['tabs-class']}
        originalRoutes={routes}
        tabsExtra={tabsExtra}
        persistent={switchTabsCacheConfig}
        systemNoticeClassName={styles['system-notice']}
        onTabClick={handleTabClick}
      >
        {children}
      </MemoedSwitchTabs>
    </div>
  );
};

const PlaneLayout = ({
  getClassName = defaultGetClassName,
  currentUser = {},
  roleList,
  logout,
  fetchRoleList,
  hierarchicalSelectList,
  fetchDataHierarchiesList,
  isModal,
  isSelect,
  children,
  dispatch,
  language,
  entryList,
}) => {
  const getHeaderClassName = React.useCallback(
    (...paths) => getClassName('header', ...paths),
    [getClassName]
  );

  const getContentClassName = React.useCallback(
    (...paths) => getClassName('content', ...paths),
    [getClassName]
  );
  const sideMenuRef = React.useRef();
  const [fullScreen, setFullScreen] = useState(false);
  React.useEffect(() => {
    if (sideMenuRef.current) {
      sideMenuRef.current.setMaskHeight();
    }
  }, [sideMenuRef]);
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

  const { logo, title, favicon } = currentUser;
  const systemName = useMemo(() => getSystemName(language), [language]);
  const wideMenu = language !== 'zh_CN' && language !== 'zh_TW' ? getClassName('wide-menu') : '';

  return (
    <MenuProvider>
      <div
        className={classNames(getClassName('container'), wideMenu, {
          [getClassName('container-full-screen')]: fullScreen,
        })}
      >
        <div
          className={getClassName('header')}
          style={
            currentUser?.userThemeConfig?.additionInfo?.headerColor
              ? { background: currentUser?.userThemeConfig?.additionInfo?.headerColor }
              : {}
          }
        >
          <NormalHeader
            dispatch={dispatch}
            logo={logo}
            favicon={favicon}
            title={systemName || title}
            currentUser={currentUser}
            realName={currentUser.realName}
            roleName={currentUser.currentRoleName}
            userAvatar={currentUser.imageUrl}
            dataHierarchyFlag={currentUser.dataHierarchyFlag}
            fetchRoleList={fetchRoleList}
            hierarchicalSelectList={hierarchicalSelectList}
            isModal={isModal}
            isSelect={isSelect}
            fetchDataHierarchiesList={fetchDataHierarchiesList}
            logout={logout}
            roleList={roleList}
            getClassName={getHeaderClassName}
            entryList={entryList}
            menuLayout="plane"
          />
        </div>
        <div className={getClassName('body')}>
          <div className={getClassName('content')}>
            <NormalContent tabsExtra={<MenuButton />} getClassName={getContentClassName}>
              {children}
            </NormalContent>
          </div>
        </div>
        <DefaultCheckUserSafe />
        <DefaultListenWebSocket />
        <DefaultListenAccessToken />
      </div>
    </MenuProvider>
  );
};

export default connect(
  ({ user = {}, global = {} }) => ({
    currentUser: user.currentUser, // 当前用户
    roleList: user.roleList, // 当前角色
    hierarchicalSelectList: user.hierarchicalSelectList, // 数据层级下拉框列表
    isModal: user.isModal, // 是否显示模态框形式数据层级配置
    isSelect: user.isSelect, // 是否显示下拉框形式数据层级配置
    menu: global.menu, // 菜单
    // routerData: global.routerData, // 路由配置
    // activeTabKey: global.activeTabKey, // 当前路由
    // tabs: global.tabs, // 所有 tab 页
    language: global.language, // 当前语言
    // count: global.count, // 当前消息计数
    entryList: global.entryList, // 当前导航栏
  }),

  (dispatch) => ({
    dispatch,
    logout() {
      return dispatch({
        type: 'login/logout',
      });
    },
    fetchRoleList() {
      return dispatch({
        type: 'user/fetchRoleList',
        payload: { organizationId: getCurrentOrganizationId() },
      });
    },
    fetchDataHierarchiesList() {
      return dispatch({
        type: 'user/queryDataHierarchies',
        payload: { organizationId: getCurrentOrganizationId() },
      });
    },
  }),
  null,
  { pure: true }
)(PlaneLayout);
