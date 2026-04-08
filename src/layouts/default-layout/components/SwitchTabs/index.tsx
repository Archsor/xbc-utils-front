import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { List, Popover } from 'choerodon-ui';
import {
  ModalProvider,
  Modal as C7nModal,
  notification,
  Tabs,
  Icon,
  Tooltip,
  Spin,
} from 'choerodon-ui/pro';
import { throttle } from 'lodash';
import ResizeObserver from 'resize-observer-polyfill';
import { shallowEqual, useDispatch, useSelector } from 'dva';
import { TabsProps } from 'choerodon-ui/lib/tabs/Tabs';
import * as H from 'history-with-query';
import classNames from 'classnames';
import _get from 'lodash/get';
import ModalManager from 'choerodon-ui/pro/lib/modal-manager';
import { useLocation, useHistory } from 'react-router';
import uuid from 'uuid/v4';
import { DndContext, PointerSensor, useSensor, DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { TabsPosition, TabsType } from 'choerodon-ui/lib/tabs/enum';
import LoadingComponent from '@hzerojs/plugin-layout/browsers/components/PageLoading';
// @ts-ignore
import Exception from 'components/Exception';
import styles from './styles.less';
import { useMemoizedFn } from 'utils/utils/common';
import { intl, IntlDisplay } from 'utils/intl/intl';
import SystemNotice from './SystemNotice';
// @ts-ignore
import Icons from 'components/Icons';
import { INDEX_ROUTE_PATH } from 'utils/config';
import { UseSwitchTabsOptions, RenderRoute } from 'components/use-switch-tabs/types';
import { getEnvConfig } from 'utils/iocUtils';
import useSwitchTabs from 'components/use-switch-tabs';

import {
  getTabsAction,
  setTabsAction,
  addModalOpenFunction,
  addModalInstancesFunction,
  getFirstRoute,
  getBeforeMenuTabRemove,
  // getMenuId,
  openTab,
  getActiveTabKey,
  menuTabEventManager,
} from './utils';
import { getTabsMenuLeafItem } from 'components/use-switch-tabs/utils';
import { getCurrentLanguage } from 'utils/utils';

// import { DEBOUNCE_TIME } from 'utils/constants';
const MemoedSystemNotice = memo(SystemNotice);

// eslint-disable-next-line no-shadow
enum CloseTabKey {
  Current = 'current',
  Others = 'others',
  CloseAll = 'closeAll',
  Refresh = 'refresh',
  FullScreen = 'full-screen',
  ToRight = 'toRight',
  ToLeft = 'ToLeft',
}

export interface RouteTab {
  /** tab's title */
  tab: React.ReactNode;
  key: string;
  content: React.ReactElement;
  closable?: boolean;
  /** used to extends tab's properties */
  location: Omit<H.Location, 'key'>;
}

export interface RouteTabsProps
  extends Omit<UseSwitchTabsOptions, 'location' | 'history'>,
    Omit<TabsProps, 'hideAdd' | 'activeKey' | 'onEdit' | 'onChange' | 'children'> {
  fixed?: boolean;
  tabsExtra?: React.ReactNode;
  systemNoticeClassName?: string;
  tabsClassName?: string;
}

type TabsNameProps = {
  tab: React.ReactNode | string;
  titleType?: 'code' | 'string';
  // key: string;
  path: string;
  handleRemove: any;
  query?: any;
  isMatchParentRoute?: boolean;
  // handleRemoveOthers: any;
  // handleRemoveAll: any;
  // handleSwitch: any;
  // handRemoveRightTabs: any;
  // handRemoveLeftTabs: any;
  // index: number;
  // tabsLength: number;
  menuItem: any;
  activeKey: string;
  tabKey: string;
  search?: string;
  menuLoad: boolean;
  beforeMenuId?: string;
  isOpenTabTitle?: boolean;
  getRoute: (path: string, search?: string) => RenderRoute | undefined;
  tabIsShowMenuIcon?: boolean;
};

const getTopModalInstance = (activeTabKey: string) => {
  const { containerInstances } = ModalManager as any;
  const instanceKey = getFirstRoute(activeTabKey);
  const topInstance = containerInstances.find(
    (x) =>
      x.activeTabKey &&
      (x.activeTabKey === instanceKey || x.parentTabKey === activeTabKey) &&
      x.state.modals.length
  );
  return topInstance;
};

const tabNameLoadingEle = (
  <div style={{ width: 18, height: 18, margin: '0 8px 0 0' }} className="tabNameLoadingEle">
    <div style={{ width: 18, height: 18 }}>
      <Spin
        style={{
          width: '50px',
          height: '50px',
          transform: 'scale(0.45)',
          transformOrigin: '0% 0%',
        }}
      />
    </div>
  </div>
);

const { configureParams } = getEnvConfig();

const ModalInTabFrame = (content, key) => {
  if (configureParams.modalInTab) {
    return (
      <ModalProvider getContainer={false} key={key}>
        {content}
      </ModalProvider>
    );
  } else {
    return content;
  }
};

const TabNode = (props: any) => {
  const {
    isNoDraggable,
    tabKey,
    getTabs,
    getActiveKey,
    handleRemove,
    handleRemoveOthers,
    handleRemoveAll,
    handleSwitch,
    handRemoveRightTabs,
    handRemoveLeftTabs,
    getIndexRoutePathClosable,
  } = props;
  const tabs = getTabs();
  const activeKey = getActiveKey();
  const index = tabs.findIndex((item) => item.key === tabKey);
  const tabsLength = tabs?.length;
  const indexRoutePathClosable = getIndexRoutePathClosable();
  const [v, setV] = useState(false);
  const handleTabsMenuClick =
    (key: CloseTabKey): any =>
    (event: any) => {
      event?.stopPropagation();
      if (key === CloseTabKey.Current) {
        handleRemove(tabKey);
      } else if (key === CloseTabKey.Others) {
        handleRemoveOthers(tabKey);
      } else if (key === CloseTabKey.CloseAll) {
        handleRemoveAll();
      } else if (key === CloseTabKey.ToRight) {
        handRemoveRightTabs(tabKey);
      } else if (key === CloseTabKey.ToLeft) {
        handRemoveLeftTabs(tabKey);
      } else if (key === CloseTabKey.FullScreen) {
        menuTabEventManager.emit('full-screen', { tabKey });
        if (tabKey !== activeKey) {
          handleSwitch(tabKey);
        }
        if (!document.fullscreenElement) {
          if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
          } else {
            notification.info({
              description: '',
              message: intl
                .get('hzero.common.message.notSupportFullScreen')
                .d('当前浏览器不支持全屏, 请更换浏览器'),
            });
          }
        }
      } else if (key === CloseTabKey.Refresh) {
        menuTabEventManager.emit('refresh', { tabKey });
        getTabsAction().reloadTab(tabKey);
        const topInstance = getTopModalInstance(tabKey);
        topInstance && topInstance.clear();
      }
      setV(false);
    };
  const setMenu = useMemoizedFn((_path: string, _index: number) => (
    // @ts-ignore
    <List size="small">
      {(tabsLength > 2 || (tabsLength === 2 && tabsLength !== _index + 1)) && (
        <List.Item key={CloseTabKey.Others} className="default-menu-tabs-context-menu-item">
          <div
            className="default-menu-tabs-context-menu-wrapper"
            onClick={handleTabsMenuClick(CloseTabKey.Others)}
          >
            <Icons
              type="close-other"
              size={15}
              className="default-menu-tabs-context-menu-item-icon"
            />
            <span className="default-menu-tabs-context-menu-item-text">
              {intl.get('hzero.common.button.closeOther').d('关闭其他')}
            </span>
          </div>
        </List.Item>
      )}
      {(indexRoutePathClosable ? _index > 0 : _index > 1) && (
        <List.Item key={CloseTabKey.ToLeft} className="default-menu-tabs-context-menu-item">
          <div
            className="default-menu-tabs-context-menu-wrapper"
            onClick={handleTabsMenuClick(CloseTabKey.ToLeft)}
          >
            <Icons
              type="close-all"
              size={15}
              className="default-menu-tabs-context-menu-item-icon"
            />
            <span className="default-menu-tabs-context-menu-item-text">
              {intl.get('hzero.common.button.closeLeft').d('关闭左侧')}
            </span>
          </div>
        </List.Item>
      )}
      {tabsLength !== _index + 1 && (
        <List.Item key={CloseTabKey.ToRight} className="default-menu-tabs-context-menu-item">
          <div
            className="default-menu-tabs-context-menu-wrapper"
            onClick={handleTabsMenuClick(CloseTabKey.ToRight)}
          >
            <Icons
              type="close-all"
              size={15}
              className="default-menu-tabs-context-menu-item-icon"
            />
            <span className="default-menu-tabs-context-menu-item-text">
              {intl.get('hzero.common.button.closeRight').d('关闭右侧')}
            </span>
          </div>
        </List.Item>
      )}
      {tabsLength >= 2 && (
        <List.Item key={CloseTabKey.CloseAll} className="default-menu-tabs-context-menu-item">
          <div
            className="default-menu-tabs-context-menu-wrapper"
            onClick={handleTabsMenuClick(CloseTabKey.CloseAll)}
          >
            <Icons
              type="close-all"
              size={15}
              className="default-menu-tabs-context-menu-item-icon"
            />
            <span className="default-menu-tabs-context-menu-item-text">
              {intl.get('hzero.common.button.closeAll').d('关闭全部')}
            </span>
          </div>
        </List.Item>
      )}
      <List.Item key={CloseTabKey.FullScreen} className="default-menu-tabs-context-menu-item">
        <div
          className="default-menu-tabs-context-menu-wrapper"
          onClick={handleTabsMenuClick(CloseTabKey.FullScreen)}
        >
          <Icons
            type="full-screen"
            size={15}
            className="default-menu-tabs-context-menu-item-icon"
          />
          <span className="default-menu-tabs-context-menu-item-text">
            {intl.get('hzero.common.button.fullScreen').d('全屏')}
          </span>
        </div>
      </List.Item>
      {tabKey === activeKey && (
        <List.Item key={CloseTabKey.Refresh} className="default-menu-tabs-context-menu-item">
          <div
            className="default-menu-tabs-context-menu-wrapper"
            onClick={handleTabsMenuClick(CloseTabKey.Refresh)}
          >
            <Icons type="refresh" size={15} className="default-menu-tabs-context-menu-item-icon" />
            <span className="default-menu-tabs-context-menu-item-text">
              {intl.get('hzero.common.button.refresh').d('刷新')}
            </span>
          </div>
        </List.Item>
      )}
    </List>
  ));
  if (isNoDraggable) {
    const language = getCurrentLanguage();
    const wideMenu =
      language !== 'zh_CN' && language !== 'zh_TW'
        ? ' default-menu-tabs-context-menu-wide-menu'
        : '';
    return (
      <Popover
        content={setMenu(tabKey, index)}
        title={null}
        trigger="contextMenu"
        overlayClassName={`default-menu-tabs-context-menu${wideMenu}`}
        visible={v}
        onVisibleChange={(visible) => {
          setV(visible);
        }}
      >
        {props.children}
      </Popover>
    );
  }

  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: props['data-node-key'],
  });

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Transform.toString(transform && { ...transform, scaleX: 1 }),
    transition: transition || 'none',
    cursor: 'move',
  };

  return (
    <Popover
      content={setMenu(tabKey, index)}
      title={null}
      trigger="contextMenu"
      overlayClassName="default-menu-tabs-context-menu"
      visible={v}
      onVisibleChange={(visible) => {
        setV(visible);
      }}
    >
      {React.cloneElement(props.children as React.ReactElement, {
        ref: setNodeRef,
        style,
        ...attributes,
        ...listeners,
      })}
    </Popover>
  );
};

const TabsName = (props: TabsNameProps) => {
  const {
    menuItem,
    menuLoad,
    activeKey,
    tabKey,
    path,
    tab,
    titleType = 'code',
    search,
    isMatchParentRoute,
    isOpenTabTitle,
    getRoute,
    tabIsShowMenuIcon,
  } = props;

  const route = getRoute(path, search);

  const { icon: iconEle, title } = useMemo(() => {
    let icon: any = false;
    if (tabIsShowMenuIcon && path !== INDEX_ROUTE_PATH) {
      icon = (
        <Icons
          type={menuItem?.icon || 'system-management'}
          className={styles['tabName-icon']}
          style={{
            fontSize: 14,
            marginRight: 8,
          }}
        />
      );
    } else if (route?.icon && typeof route?.icon === 'string') {
      // 路由icon
      icon = <Icon type={route?.icon} />;
    }
    if (path === INDEX_ROUTE_PATH) {
      if (!route && (tab === '404' || !tab)) {
        return {
          icon,
          title: tabNameLoadingEle,
        };
      }
    }

    if (menuLoad || (tab !== '404' && tab !== '403')) {
      // eslint-disable-next-line no-shadow
      let title: any = tab;

      // openTab 的 title
      if (
        typeof tab === 'string' &&
        ((route?.title && route?.title !== tab) || isOpenTabTitle) &&
        tab !== 'loading' &&
        tab !== '404'
      ) {
        title = <IntlDisplay code={tab} extraCode="loaded:menuTitle" titleType={titleType} />;
      } else if (props.query?.tabTitle) {
        title = props.query?.tabTitle;
      } else if (menuItem && menuItem.name && !route?.noShowMenuTitle) {
        // @ts-ignore
        if (
          route &&
          // @ts-ignore
          route._index !== 0 &&
          route.title &&
          typeof route.title === 'string' &&
          route.title !== 'loading'
        ) {
          // @ts-ignore
          title = (
            // @ts-ignore
            <IntlDisplay code={route.title} extraCode="loaded:menuTitle" titleType={titleType} />
          );
        } else {
          title = (
            <IntlDisplay code={menuItem.name} extraCode="loaded:menuTitle" titleType={titleType} />
          );
        }
      } else if (props.query?.title) {
        title = props.query?.title;
      } else if (route && route.title && route.title !== 'loading') {
        title = (
          <IntlDisplay code={route.title} extraCode="loaded:menuTitle" titleType={titleType} />
        );
      } else if (typeof tab === 'string' && tab !== 'loading' && tab) {
        title = <IntlDisplay code={tab} extraCode="loaded:menuTitle" titleType={titleType} />;
      }
      if (
        menuItem &&
        // route &&
        (title === 'loading' || title === '404' || !title) &&
        !isMatchParentRoute &&
        !route?.noShowMenuTitle
      ) {
        if (menuItem?.name && menuItem.path) {
          title = (
            <IntlDisplay code={menuItem.name} extraCode="loaded:menuTitle" titleType={titleType} />
          );
        }
      }
      if (!title) {
        title = tab;
      }
      if (title === 'loading') {
        title = tabNameLoadingEle;
      }
      return {
        icon,
        title,
      };
    }
    const _title = tabNameLoadingEle;
    return {
      icon,
      title: _title,
    };
  }, [path, tab, menuItem, menuLoad, isMatchParentRoute, route]);

  const dispatch = useDispatch();

  useEffect(() => {
    if (activeKey === tabKey) {
      if (menuItem) {
        (window as any)._hzero_currentMenuId = menuItem.id;
      } else if (props.beforeMenuId) {
        (window as any)._hzero_currentMenuId = props.beforeMenuId;
      } else {
        delete (window as any)._hzero_currentMenuId;
      }
      dispatch({
        type: 'global/updateState',
        payload: {
          activeTabMenuId: (window as any)._hzero_currentMenuId,
        },
      });
    }
  }, [menuItem, activeKey]);
  const [showTooltip, setShowTooltip] = React.useState(false);
  const { tabMaxWidth = '120px' } = configureParams;
  const isSetMaxWidth = tabMaxWidth && title !== tabNameLoadingEle;

  let titleEle = (
    <span>
      {iconEle}
      {title}
    </span>
  );

  if (isSetMaxWidth) {
    const activeTabExpand = configureParams?.activeTabExpand;
    titleEle = React.cloneElement(titleEle, {
      style: {
        maxWidth: tabMaxWidth,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        wordBreak: 'break-all',
        whiteSpace: 'nowrap',
        display: 'inline-block',
        lineHeight: '18px',
      },
      className: classNames(styles['tab-title'], {
        [styles['tab-title-expand']]: activeTabExpand,
      }),
      onMouseEnter: (event) => {
        // 当clientWidth与scrollWidth不相等时 说明文本长度超出可展示长度 已触发text-overflow:ellipsis

        setShowTooltip(!(event.currentTarget.clientWidth === event.currentTarget.scrollWidth));
      },
      onMouseLeave: () => {
        setShowTooltip(false);
      },
      onContextMenu: () => {
        setShowTooltip(false);
      },
    });
  }

  let popoverEle = titleEle;

  if (isSetMaxWidth) {
    popoverEle = (
      <Tooltip hidden={!showTooltip} title={title} placement="bottom">
        {popoverEle}
      </Tooltip>
    );
  }

  return popoverEle;
};

const { configureParams: configParam } = getEnvConfig();
const temp: any = {};
if (configParam?.modalInTab) {
  temp.open = C7nModal.open;
  C7nModal.open = addModalOpenFunction(C7nModal.open);
  temp.confirm = C7nModal.confirm;
  C7nModal.confirm = addModalOpenFunction(C7nModal.confirm);
  temp.success = C7nModal.success;
  C7nModal.success = addModalOpenFunction(C7nModal.success);
  temp.error = C7nModal.error;
  C7nModal.error = addModalOpenFunction(C7nModal.error);
  temp.warning = C7nModal.warning;
  C7nModal.warning = addModalOpenFunction(C7nModal.warning);
  temp.info = C7nModal.info;
  C7nModal.info = addModalOpenFunction(C7nModal.info);
  temp.addInstance = ModalManager.addInstance;
  ModalManager.addInstance = addModalInstancesFunction(ModalManager.addInstance);
  (window as any).hasConfigModalInTab = true;
}

const SwitchTabs = (props: RouteTabsProps) => {
  const {
    mode,
    fixed,
    // originalRoutes,
    // setTabName,
    persistent,
    tabsExtra,
    children,
    systemNoticeClassName,
    tabsClassName = '',
    onTabClick,
    ...rest
  } = props;

  const location = useLocation();
  const actionRef = setTabsAction;
  const history = useHistory();
  const activeTabKeyRef = useRef<string>();
  const sensor = useSensor(PointerSensor, { activationConstraint: { distance: 10 } });

  const {
    tabs,
    setTabs,
    getRoute,
    activeKey,
    handleSwitch,
    handleRemove,
    // currentRenderRoute,
    getTabs,
    getActiveKey,
    handleRemoveOthers,
    handleRemoveAll,
    handRemoveRightTabs,
    handRemoveLeftTabs,
  } = useSwitchTabs({
    children,
    // originalRoutes,
    mode,
    persistent,
    location,
    history,
    actionRef,
  } as any);

  useEffect(() => {
    if ((window as any).hasConfigModalInTab) {
      return;
    }

    if (!configureParams?.modalInTab) {
      return;
    }

    return () => {
      C7nModal.open = temp.open;
      C7nModal.confirm = temp.confirm;
      C7nModal.success = temp.success;
      C7nModal.error = temp.error;
      C7nModal.warning = temp.warning;
      C7nModal.info = temp.info;
      ModalManager.addInstance = temp.addInstance;
      (window as any).hasConfigModalInTab = false;
    };
  }, []);

  useEffect(() => {
    const tid = setTimeout(() => {
      const activeTabKey = getActiveTabKey();
      const topInstance = getTopModalInstance(activeTabKey);
      if (topInstance && activeTabKey === activeTabKeyRef.current) {
        topInstance.clear(true);
      }
      activeTabKeyRef.current = activeTabKey;
    }, 10);
    return () => {
      clearTimeout(tid);
    };
  }, [location.pathname]);

  const handleTabEdit = useMemoizedFn((targetKey: string, action: 'add' | 'remove') => {
    if (action === 'remove') {
      (async () => {
        const onBeforeHandler = getBeforeMenuTabRemove(targetKey);
        if (typeof onBeforeHandler === 'function') {
          const isShouldDelete = await onBeforeHandler();
          if (isShouldDelete !== false) {
            setTimeout(() => {
              handleRemove(targetKey);
            }, 0);
          }
        } else {
          handleRemove(targetKey);
        }
      })();
    }

    if (action === 'add') {
      const key = `/new-tab/${uuid()}`;
      openTab({
        key,
        path: key,
        title: 'hzero.common.newTab',
      });
    }
  });

  const handleTabClick = React.useCallback(
    (targetKey: string) => {
      if (onTabClick) {
        onTabClick(targetKey);
      }
    },
    [onTabClick]
  );

  const [fullScreen, setFullScreen] = useState(false);

  useEffect(() => {
    const listen = () => {
      if (document.fullscreenElement) {
        setFullScreen(true);
      } else {
        setFullScreen(false);
      }
    };
    // 追加水印
    dispatch({
      type: 'global/updateWaterMarkContainer',
    });
    document.addEventListener('fullscreenchange', listen);
    return () => {
      document.removeEventListener('fullscreenchange', listen);
    };
  }, []);

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch({
      type: 'global/updateState',
      payload: {
        activeTabKey: activeKey,
      },
    });
    const topInstance = getTopModalInstance(activeKey);
    topInstance && topInstance.top();
  }, [activeKey]);

  useEffect(() => {
    dispatch({
      type: 'global/updateState',
      payload: {
        tabs,
      },
    });
  }, [tabs]);

  const { menuLeafNode, menuLoad, showTopNotice } = useSelector(
    (state: any) => ({
      menuLeafNode: state?.global?.menuLeafNode || [],
      menuLoad: state?.global?.menuLoad,
      showTopNotice: state?.global?.showTopNotice,
      // clearTabsFlag: state?.global?.clearTabsFlag,
    }),
    shallowEqual
  );

  const multiTabFlag = useSelector(
    (state: any) =>
      state?.user?.currentUser?.userThemeConfig?.multiTabFlag === undefined
        ? 1
        : state?.user?.currentUser?.userThemeConfig?.multiTabFlag,
    shallowEqual
  );
  const menuLayout = useSelector(
    (state: any) =>
      state?.user?.currentUser?.userThemeConfig?.menuLayout === undefined
        ? 'leftSideCallout'
        : state?.user?.currentUser?.userThemeConfig?.menuLayout,
    shallowEqual
  );

  useEffect(() => {
    let observer: ResizeObserver | null;

    if (menuLayout === 'leftSideCallout' || menuLayout === 'side-all') {
      const headerCenter = document.querySelector('.headerCenterDiv') as Element;
      const routeTab = window.document.querySelector('.routetab > .c7n-tabs-bar');
      if (headerCenter && routeTab) {
        const fn = throttle(() => {
          routeTab?.setAttribute('style', `width:${headerCenter?.clientWidth}px`);
        }, 20);
        observer = new ResizeObserver(fn);
        observer.observe(headerCenter);
      }
    }
    return () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    };
  }, [menuLayout]);

  const Exception403Page = useMemo(() => {
    if (configureParams.Exception403Page) {
      return configureParams.Exception403Page;
    } else {
      return () => {
        return <Exception type="403" style={{ minHeight: 500 }} />;
      };
    }
  }, []);

  const tabPanes = useMemo(() => {
    const _tabs = tabs.map((item) => {
      const path = (item as any).path as string;
      const query = (item as any).location?.query as string;
      const key = (item as any).key as string;
      const menuId = (item as any).menuId as string;
      const beforeMenuId = (item as any).beforeMenuId as string;
      let menuItem: any;
      if (menuLoad) {
        menuItem = getTabsMenuLeafItem(menuLeafNode, (item as any).location, key, menuId);
      }

      const { _isNotFound } = item;

      let { content } = item;

      if (_isNotFound) {
        // if (configureParams.modalInTab) {
        //   content = (
        //     <ModalProvider getContainer={() => document.body} key={key}>
        //       {content}
        //     </ModalProvider>
        //   );
        // }
        // content = (
        //   <Delay404 />
        // );
      } else {
        const isAuthorized = menuItem || item.authorized;
        // eslint-disable-next-line no-nested-ternary
        content = isAuthorized ? (
          <div className={classNames('page-container')}>
            {ModalInTabFrame(item.content, menuId)}
          </div>
        ) : menuLoad ? (
          ModalInTabFrame(<Exception403Page location={item.location} />, menuId)
        ) : (
          <LoadingComponent />
        );
      }
      // eslint-disable-next-line prefer-destructuring
      let title = item.title;

      const isAuthorized = menuItem || item.authorized;
      if (!isAuthorized && !_isNotFound) {
        title = Exception403Page.title || '403'; // 这里应该显示 403 无权限
      } else if (!title) {
        if (item.path.startsWith('/pub/') || item.path.startsWith('/public/')) {
          title = item.path;
        } else if (_isNotFound) {
          title = '404';
        } else {
          title = 'loading';
        }
      }

      const otherProps: any = {};
      if (item.titleType) {
        otherProps.titleType = item.titleType;
      }
      return (
        <Tabs.TabPane
          tab={
            <TabsName
              tabIsShowMenuIcon={configureParams?.tabIsShowMenuIcon}
              isMatchParentRoute={item.isMatchParentRoute}
              activeKey={activeKey}
              query={query}
              menuItem={menuItem}
              menuLoad={menuLoad}
              beforeMenuId={beforeMenuId}
              // handleRemoveOthers={handleRemoveOthers}
              // handleRemove={handleRemove}
              // handleSwitch={handleSwitch}
              // handleRemoveAll={handleRemoveAll}
              // handRemoveRightTabs={handRemoveRightTabs}
              // tabsLength={tabs.length}
              // handRemoveLeftTabs={handRemoveLeftTabs}
              // index={index}
              key={item.key}
              tabKey={item.key}
              search={item.location.search}
              // 默认显示404
              tab={title}
              isOpenTabTitle={item.isOpenTabTitle}
              path={path}
              getRoute={getRoute}
              {...otherProps}
            />
          }
          showCount={false}
          key={item.key}
          closable={item.closable}
          forceRender={_get(persistent, 'force', false)}
        >
          {content}
        </Tabs.TabPane>
      );
    });

    return _tabs;
  }, [tabs, menuLeafNode, menuLoad, tabsExtra, activeKey]);
  const { extraAddTabIsShow = true } = configureParams;
  // const tabPanesRef = React.useRef(tabPanes);
  // tabPanesRef.current = tabPanes;
  const getIndexRoutePathClosable = () => {
    const data = tabs.find(
      (item) => item.key === INDEX_ROUTE_PATH || item.path === INDEX_ROUTE_PATH
    );
    if (data) {
      return data?.closable;
    }
    return true;
  };
  const onDragEnd = useCallback(
    ({ active, over }: DragEndEvent) => {
      // 工作台 不可移动
      if (
        active.id !== over?.id &&
        !(String(active.id) === INDEX_ROUTE_PATH && !getIndexRoutePathClosable()) &&
        !(String(over?.id) === INDEX_ROUTE_PATH && !getIndexRoutePathClosable())
      ) {
        setTabs((prev) => {
          const activeIndex = prev.findIndex((i) => i.key === active.id);
          const overIndex = prev.findIndex((i) => i.key === over?.id);
          return arrayMove(prev, activeIndex, overIndex);
        });
      }
    },
    [setTabs]
  );

  console.log('???配置',rest)
  return (
    <>
      <MemoedSystemNotice
        multiTabFlag={multiTabFlag}
        className={classNames(systemNoticeClassName, {
          'system-notice-full-screen': fullScreen,
          'single-menu-tab-system-notice': !multiTabFlag,
        })}
      />
      <Tabs
        showInvalidTips={false}
        tabPosition={'top' as TabsPosition}
        type={'editable-card' as TabsType}
        // animated
        className={classNames(
          styles['route-tabs'],
          {
            [styles['page-tabs-fixed']]: fixed,
            [styles['full-screen']]: fullScreen,
            'single-menu-tabs': !multiTabFlag,
            // [styles['show-top-notice']]: showTopNotice,
            'show-top-notice': showTopNotice,
            routetab: menuLayout === 'side-all' || menuLayout === 'leftSideCallout',
          },
          tabsClassName
        )}
        tabBarExtraContent={
          tabsExtra ? (
            <div
              className={classNames(styles['route-tabs-menu'], 'route-tabs-menu')}
              onClick={() => handleTabClick('_tabsExtra')}
            >
              {tabsExtra}
            </div>
          ) : null
        }
        {...rest}
        hideAdd={!extraAddTabIsShow}
        activeKey={activeKey}
        onEdit={handleTabEdit as TabsProps['onEdit']}
        onChange={handleSwitch}
        onTabClick={handleTabClick}
        showMore={menuLayout === 'plane' && !multiTabFlag}
        renderTabBar={
          configureParams.menuTabDraggable !== false
            ? (tabBarProps, DefaultTabBar) => (
              <DndContext sensors={[sensor]} onDragEnd={onDragEnd}>
                <SortableContext
                  items={tabs.map((i) => i.key)}
                  strategy={horizontalListSortingStrategy}
                >
                  <DefaultTabBar {...tabBarProps}>
                    {(node) => {
                        // 工作台 不可移动
                        return (
                          <TabNode
                            key={node.key}
                            tabKey={node.key}
                            isNoDraggable={
                              node.props['data-node-key'] === INDEX_ROUTE_PATH &&
                              !getIndexRoutePathClosable()
                            }
                            getTabs={getTabs}
                            getActiveKey={getActiveKey}
                            handleRemove={handleRemove}
                            handleRemoveOthers={handleRemoveOthers}
                            handleRemoveAll={handleRemoveAll}
                            handleSwitch={handleSwitch}
                            handRemoveRightTabs={handRemoveRightTabs}
                            handRemoveLeftTabs={handRemoveLeftTabs}
                            getIndexRoutePathClosable={getIndexRoutePathClosable}
                            {...node.props}
                          >
                            {node}
                          </TabNode>
                        );
                      }}
                  </DefaultTabBar>
                </SortableContext>
              </DndContext>
              )
            : (tabBarProps, DefaultTabBar) => (
              <DefaultTabBar {...tabBarProps}>
                {(node) => {
                    // 工作台 不可移动
                    return (
                      <TabNode
                        key={node.key}
                        tabKey={node.key}
                        isNoDraggable
                        getTabs={getTabs}
                        getActiveKey={getActiveKey}
                        handleRemove={handleRemove}
                        handleRemoveOthers={handleRemoveOthers}
                        handleRemoveAll={handleRemoveAll}
                        handleSwitch={handleSwitch}
                        handRemoveRightTabs={handRemoveRightTabs}
                        handRemoveLeftTabs={handRemoveLeftTabs}
                        getIndexRoutePathClosable={getIndexRoutePathClosable}
                        {...node.props}
                      >
                        {node}
                      </TabNode>
                    );
                  }}
              </DefaultTabBar>
              )
        }
      >
        {tabPanes}
      </Tabs>
    </>
  );
};

export default SwitchTabs;
