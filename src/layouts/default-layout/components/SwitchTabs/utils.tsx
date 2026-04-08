// import { getStoreRouteTabsApi, hzeroRouteStore } from './store';
import _ModalManager from 'choerodon-ui/pro/lib/modal-manager';
import get from 'lodash/get';
import qs from 'query-string';
// @ts-ignore
import { getConfigStore } from 'hzero-boot';
import EventEmitter from 'events';
// @ts-ignore
import { loadMicroModuleFromPathname } from 'hzero-boot/lib/entry/root/getMicroModuleRouters';
import { ActionType } from 'components/use-switch-tabs/types';
import {
  getCurrentRole,
  getCurrentUser,
  getMenuId,
  getMenuLeafData,
  getActiveTabKey,
} from 'utils/utils/user';
import { getAccessToken, setSession } from 'utils/utils/token';
import { isSpecialRouter } from 'utils/utils/routers';
import { isPromise } from 'utils/utils/common';

import { storeHistory, setHistory } from '../DefaultHeaderSearch/utils';

const menuTabSessionKey = 'menuTabSessionKey';

export const menuTabEventManager: any =
  (window as any).menuTabEventManager ||
  // @ts-ignore
  ((window as any).menuTabEventManager = new EventEmitter());

export const menuTabBeforeRemoveEvents =
  (window as any).menuTabBeforeRemoveEvents ||
  ((window as any).menuTabBeforeRemoveEvents = new Map());

export const getTabsAction = (): ActionType => {
  return (window as any).tabsAction;
};

export const setTabsAction = (tabsAction: ActionType) => {
  if (!tabsAction) {
    return;
  }
  (window as any).tabsAction = tabsAction;
};

export const refreshTab = (tabsKey?: string) => {
  setTimeout(() => {
    const hzeroRouteTabsApi = getTabsAction();
    if (hzeroRouteTabsApi) {
      hzeroRouteTabsApi.reloadTab(tabsKey || hzeroRouteTabsApi.getActiveKey());
    }
  });
};

type IOpenTabOption = {
  /**
   * 打开 tab 的 key
   */
  key: string;
  /**
   * 打开页面的 path, 默认值 path = key
   */
  path?: string;
  /**
   * tab的标题
   */
  title?: string;
  titleType?: 'code' | 'string';
  /**
   * icon 的值,antd 的 Icon
   */
  icon?: string;
  /**
   * tab 是否可以关闭
   */
  closable?: boolean;
  /**
   * history 的 search 值
   */
  search?: any;
  hash?: string;

  state?: any;
  query?: any;
  forceOpen?: boolean;
};

/**
 * 入口, 切换或者新建 tab
 * @todo 不能在同tab 打开同tab
 */
export const openTab = (_newTab: IOpenTabOption) => {
  let newTab = _newTab;

  // eslint-disable-next-line prefer-destructuring
  const openTabIntercept = getConfigStore().openTabIntercept;

  if (openTabIntercept) {
    newTab = openTabIntercept(_newTab);
  }

  let _key = newTab.key || newTab.path;

  if (!_key) {
    return;
  }

  if (!newTab.key) {
    // eslint-disable-next-line no-param-reassign
    newTab.key = newTab.path as any;
  }

  const hzeroRouteTabsApi = getTabsAction();

  if (!_key.startsWith('http')) {
    if (!_key.startsWith('/')) {
      _key = `/${_key}`;
    }
  }

  if (newTab.key) {
    let _title: any = newTab.title;

    let searchString =
      // eslint-disable-next-line no-nested-ternary
      typeof newTab.search === 'string'
        ? newTab.search
        : newTab.search
        ? qs.stringify(newTab.search)
        : '';

    if (newTab.query) {
      searchString = qs.stringify(newTab.query);
    }

    if (searchString && !searchString.startsWith('?')) {
      searchString = `?${searchString}`;
    }

    if (!_title) {
      if (newTab.search) {
        const searchObj =
          typeof newTab.search === 'string' ? qs.parse(newTab.search) : newTab.search || {};
        if (searchObj.title) {
          _title = searchObj.title;
        }
      }
    }

    let openPathname = newTab.path || _key;

    if (!openPathname.startsWith('http')) {
      if (!openPathname.startsWith('/')) {
        openPathname = `/${openPathname}`;
      }
    } else if (openPathname.startsWith('http')) {
      openPathname = _key;
    }

    if (openPathname.includes('?')) {
      const [_path, _search] = openPathname.split('?');
      openPathname = _path;
      searchString = _search;
    }

    if (!hzeroRouteTabsApi) {
      if (newTab.title) {
        searchString = searchString
          ? `${searchString}&title=${newTab.title}`
          : `?title=${newTab.title}`;
      }
      if (newTab.titleType) {
        searchString = searchString
          ? `${searchString}&titleType=${newTab.titleType}`
          : `?titleType=${newTab.titleType}`;
      }
      (window as any).hzeroHistroy.push({
        pathname: openPathname,
        search: searchString,
        hash: newTab.hash || '',
        // query: newTab.query || {},
        // 默认的state应该是 undefined
        state: newTab.state || undefined,
      });
    } else {
      hzeroRouteTabsApi.openTab(
        _key,
        _title,
        {
          pathname: openPathname,
          search: searchString,
          hash: newTab.hash || '',
          // query: newTab.query || {},
          // 默认的state应该是 undefined
          state: newTab.state || undefined,
        } as any,
        newTab
      );
    }
  }
};

(window as any).openTab = openTab;

export function dealParamUrl(_url: string) {
  let url = _url;
  const currentUser = getCurrentUser();
  if (currentUser && url.indexOf('${') > 0) {
    const param = qs.parse(url.substring(url.indexOf('?') + 1));
    const paramObj: any = param;
    for (const key in paramObj) {
      if (Object.prototype.hasOwnProperty.call(paramObj, key)) {
        if (!paramObj[key]) {
          return;
        }
        const paramObjKey = paramObj[key].match(/\$\{(\S*)\}/);
        if (paramObjKey && paramObjKey[1]) {
          let userKey = paramObjKey[1];
          if (userKey.startsWith('info.')) {
            userKey = userKey.substr(5);
          }
          if (userKey === 'access_token') {
            delete paramObj[key];
            paramObj[key] = getAccessToken();
          } else if (userKey === 'location.origin') {
            delete paramObj[key];
            paramObj[key] = location.origin;
          } else {
            const value = get(currentUser, userKey);
            delete paramObj[key];
            paramObj[key] = value;
          }
        }
      }
    }
    // eslint-disable-next-line no-return-assign
    return (url = url.substring(0, url.indexOf('?') + 1) + qs.stringify(paramObj));
  }
  return url;
}

export function dealDynamicParamUrl(url: string) {
  const currentUser = getCurrentUser();
  if (currentUser && url.indexOf('${') > 0) {
    const param = qs.parse(url.substring(url.indexOf('?') + 1));
    const paramObj: any = param;
    for (const key in paramObj) {
      if (Object.prototype.hasOwnProperty.call(paramObj, key)) {
        if (!paramObj[key]) {
          return;
        }
        const paramObjKey = paramObj[key].match(/\${(\S*)}/);
        if (paramObjKey && paramObjKey[1]) {
          let userKey = paramObj[key].match(/\${(\S*)}/)[1];
          if (userKey.startsWith('info.')) {
            userKey = userKey.substr(5);
          }
          const value = get(currentUser, userKey);
          delete paramObj[key];
          paramObj[key] = value;
        }
      }
    }
    // eslint-disable-next-line no-param-reassign
    url = url.substr(0, url.indexOf('?') + 1) + qs.stringify(paramObj);
  }
  return url;
}
/**
 * 根据菜单打开页面
 */
export const openMenu = async (menu: any) => {
  if (menu.type === 'window' && menu.path) {
    let url = menu.path;
    const basePath = ((window as any).routerBase || process.env.BASE_PATH).replace(/\/$/, '');
    if (!url.startsWith('http')) {
      url = url.startsWith('/') ? `${location.origin}${basePath}${url}` : url;
      url = url.startsWith('http') ? url : `${location.protocol}//${url}`;
    }
    url = dealParamUrl(url);
    const targetWin = window.open(url);
    if (targetWin) {
      targetWin.opener = null;
    }
    return;
  }
  const dealedPath = dealDynamicParamUrl(menu.path) as string;
  const path = dealedPath.replace(/\?.*/, '');
  const search = dealedPath.includes('?') ? dealedPath.replace(/^.*\?/, '') : menu.search;

  const openOpts = {
    icon: menu.icon,
    title: menu.name,
    menuType: menu.type,
    menuPath: menu.path,
    path: menu.type === 'link' || menu.type === 'inner-link' ? `/link/${menu.id}` : path,
    key: menu.type === 'link' || menu.type === 'inner-link' ? `/link/${menu.id}` : path,
    closable: true,
    search,
    menuId: menu.id,
    // isOpenMenu: true,
    // type: menu.type, // 菜单的类型，link类型将会打开iframe嵌入外部网址
  };

  const p = (await loadMicroModuleFromPathname({ pathname: path })) as any;

  if (p && p.length) {
    await new Promise((resolve) => {
      setTimeout(() => {
        resolve(null);
      }, 0);
    });
  }
  // 点击左侧菜单跳转到列表页，并判断该 Tab 下是否存在 Modal，存在则关闭
  const ModalManager = _ModalManager;
  const { containerInstances } = ModalManager as any;

  const modalInstances = containerInstances.find(
    (x) =>
      (x.activeTabKey === openOpts.path || x.parentTabKey === openOpts.path) &&
      x.state?.modals?.length
  );
  if (!!modalInstances && modalInstances.state.modals.length) {
    modalInstances.state.modals.forEach((modal) => modal.close());
  }
  // 打开菜单
  openTab(openOpts);
};

export const tabListen = () => {};

export const closeTab = (key: string) => {
  const hzeroRouteTabsApi = getTabsAction();
  const onBeforeHandler = getBeforeMenuTabRemove(key);
  if (typeof onBeforeHandler === 'function') {
    const isShouldDelete = onBeforeHandler();
    if (isPromise(isShouldDelete)) {
      isShouldDelete.then(() => {
        hzeroRouteTabsApi?.closeTab(key);
      });
    } else if (isShouldDelete !== false) {
      hzeroRouteTabsApi?.closeTab(key);
    }
  } else {
    hzeroRouteTabsApi?.closeTab(key);
  }
};

/**
 * 清空 menuTabs 的缓存
 * warn 要注意调用顺序, 先清除 sessionStorage 里面的数据, 再清空 redux 里面的数据
 */
export function cleanMenuTabs(isLogout?: boolean) {
  const roleId = getCurrentRole().id;
  if (roleId) {
    setSession(`${menuTabSessionKey}-${roleId}`, {});
  }
  setSession(`use-switch-tabs-state`, []);
  storeHistory([]);
  setHistory([]);
  setSession('recentlyOpenList', []);
  // openTab(workplaceTab); // 先打开工作台 再清空数据 注意顺序
  // getDvaApp()._store.dispatch({
  //   type: 'global/cleanTabs',
  // });
  const hzeroRouteTabsApi = getTabsAction();
  // hzeroRouteTabsApi.cleanPersistentData();
  hzeroRouteTabsApi?.handleRemoveAll(isLogout);
}

export const updateTab = (newTab: IOpenTabOption) => {
  if (newTab.key) {
    const hzeroRouteTabsApi = getTabsAction();
    hzeroRouteTabsApi?.updateTab({
      ...newTab,
      isOpenTabTitle: true,
      reloadKey: newTab.key,
      tabTitle: newTab.title,
      // newTab.key, , as any
    });
  }
};

/**
 * 添加对应 某个tab 的关闭前时间
 * @export
 * @param {string} tabKey
 * @param {() => boolean | Promise} onBeforeHandler - 返回 false 或 Promise.reject 不会关闭 tab
 */
export function onBeforeMenuTabRemove(tabKey: string, onBeforeHandler: Function) {
  if (menuTabBeforeRemoveEvents.has(tabKey)) {
    // todo
    console.warn('同一个tab关闭前事件只能有一个回调');
    // menuTabBeforeRemoveEvents.set(tabKey, onBeforeHandler);
  } else {
    menuTabBeforeRemoveEvents.set(tabKey, onBeforeHandler);
  }
}

/**
 * 获取 某个tab的 onBefore 事件
 * @export
 * @param {string} tabKey
 * @returns {() => boolean | Promise} onBeforeHandler - 返回 false 或 Promise.reject 不会关闭 tab
 */
export function getBeforeMenuTabRemove(tabKey: string) {
  return menuTabBeforeRemoveEvents.get(tabKey);
}

/**
 * 移除 某个tab的 onBefore 事件
 * @export
 * @param {string} tabKey
 * @returns {boolean}
 */
export function deleteBeforeMenuTabRemove(tabKey: string) {
  return menuTabBeforeRemoveEvents.delete(tabKey);
}

export function getTabFromKey(tabKey: string) {
  if (tabKey) {
    const hzeroRouteTabsApi = getTabsAction();
    if (hzeroRouteTabsApi) {
      const tabs = hzeroRouteTabsApi.getTabs();
      return tabs?.find((item) => item.key === tabKey) || null;
    }
  }
  return null;
}

/**
 * 替换原先的tab 同时 更新 activeKey
 * @param {!Object} tab - 需要替换的
 * @param {!String} pathname - 新的页面path
 * @param {String|Object} search - search
 */
export function replaceTabPath(tab: any, pathname?: string, search?: string) {
  updateTab({
    ...tab,
    tabLocation: {
      pathname,
      search,
    },
  });
}

// FIXME: 为什么传参是这么传的， {newTab: xxx, tab: xxx} 明显更好吧，更能让人知道是什么
/**
 * 替换原先的tab 同时 更新 activeKey
 * @param {!Object} newTab - 需要替换的
 * @param {!Object} tab - 需要被替换的
 */
export function replaceTab(newTab: any, tab: any) {
  openTab({
    ...newTab,
    replaceTabKey: tab.key || tab.path,
    retainReplaceTab: tab.retainReplaceTab,
  });
}

// window.replaceTab = replaceTab;
// window.replaceTab({key: '/hiam/menu', path: '/hiam/menu' }, { key: "/hpfm/prompt" })

/**
 * 拦截 Modal.open 方法
 */
const addModalOpenFunction =
  (modal: any, modalManager = _ModalManager) =>
  (props: any) => {
    const ModalManager = modalManager;
    if (isSpecialRouter(location.pathname)) {
      return modal(props);
    }
    const { containerInstances, removeInstance, addInstance } = ModalManager as any;
    const key = getActiveTabKey();
    const activeTabKey = getFirstRoute(key) || key;

    const len = containerInstances.length;
    // 移除全局 Provider
    let bodyInstance;
    let hasBodyInstance = true;
    if (len > 0) {
      bodyInstance = containerInstances.find(
        (x) =>
          typeof x.props.getContainer === 'function' &&
          (x.props.getContainer.name === 'getRoot' || !x.activeTabKey)
      );
      if (bodyInstance) {
        if (bodyInstance.state.modals && bodyInstance.state.modals.length) {
          bodyInstance.top();
          modal(props);
          return bodyInstance;
        }
        removeInstance(bodyInstance);
        hasBodyInstance = false;
      }
    }

    // 移除自定义 container 为 body 的实例
    const otherBodyInstances = containerInstances.filter(
      (x: any) =>
        x.props.getContainer &&
        typeof x.props.getContainer === 'function' &&
        x.props.getContainer()?.parentElement?.tagName.toLowerCase() === 'body'
    );
    if (otherBodyInstances.length) {
      otherBodyInstances.forEach((x) => removeInstance(x));
    }

    let currentInstances;

    const queryInstance = document.querySelectorAll(
      '.c7n-tabs-tabpane-active .page-container > .c7n-pro-mask'
    );

    if (queryInstance.length > 1) {
      currentInstances = containerInstances.find(
        (x: any) => x.activeTabKey === activeTabKey || x.parentTabKey === key
      );
    } else {
      currentInstances = containerInstances.find((x: any) => {
        if ((x.activeTabKey === activeTabKey || x.parentTabKey === key) && !x.props.getContainer) {
          return true;
        } else if (
          x.parentTabKey === '/' &&
          x.activeTabKey === location.pathname &&
          !x.props.getContainer
        ) {
          return true;
        }
        return false;
      });
    }

    if (currentInstances) {
      // 置于顶层打开
      removeInstance(currentInstances);
      containerInstances.unshift(currentInstances);
    } else {
      // 如果没有，找存在当前 Tab 下 page-container 容器
      currentInstances = containerInstances.find(
        (x) =>
          x.getOffsetContainer() ===
          document.querySelector('.c7n-tabs-tabpane-active .page-container')
      );
      if (currentInstances) {
        removeInstance(currentInstances);
        containerInstances.unshift(currentInstances);
      }
    }

    if (!currentInstances && bodyInstance) {
      addInstance(bodyInstance);
      hasBodyInstance = true;
    }
    const sessionTabKey = sessionStorage.getItem('requset-activeTabKey');
    let instance;
    if (sessionTabKey && sessionTabKey !== location.pathname) {
      currentInstances = containerInstances.find((x) => x.activeTabKey === sessionTabKey);
      containerInstances.unshift(currentInstances);
      instance = modal(props);
    } else if (!sessionTabKey || sessionTabKey === location.pathname) {
      instance = modal(props);
    }
    sessionStorage.setItem('requset-activeTabKey', '');
    // 最后将自定义 container 为 body 的实例添加回来。
    if (!hasBodyInstance && bodyInstance) {
      addInstance(bodyInstance);
    }
    return instance;
  };

/**
 * 新增实例时对实例打上唯一标识
 */
const addModalInstancesFunction = (fn) => (props) => {
  // 先打开普通菜单, 再打开外部链接时, pathname 获取不准确, 延迟执行来获取
  setTimeout(() => {
    if (isSpecialRouter(location.pathname)) {
      fn(props);
      return;
    }
    // 标记规则
    // 根节点下的 Modal 实例 --- 不标记
    // getContainer = false --- 标记当前 Tab key值
    // getContainer is Function && 不在根节点下 --- 标记当前 Tab key值
    if (!props) return;
    if (
      props.props &&
      typeof props.props.getContainer === 'function' &&
      (props.props.getContainer.name === 'getRoot' ||
        props.props.getContainer()?.parentElement?.tagName.toLowerCase() === 'body')
    ) {
      fn(props);
      return;
    }
    if (!props.activeTabKey) {
      const activeKey = getActiveTabKey();
      const activeTabKey =
        activeKey === '/' || isSpecialRouter(activeKey) ? location.pathname : activeKey;
      const key = getFirstRoute(activeTabKey);
      // eslint-disable-next-line no-param-reassign
      props.activeTabKey = key || activeTabKey;
      // eslint-disable-next-line no-param-reassign
      props.parentTabKey = activeKey;
    }
    fn(props);
  }, 0);
};

/**
 * 关闭当前 Tab 页下所有的 Modal
 */
export const closeCurrentTabModals = () => {
  const { containerInstances } = _ModalManager;
  const key = getActiveTabKey();
  const activeTabKey = getFirstRoute(key) || key;
  const filterInstances = containerInstances.filter((x: any) => x.activeTabKey === activeTabKey);

  filterInstances.forEach((instance) => {
    instance.clear(false);
  });
};

const getFirstRoute = (key) => {
  const currentRouteItem = (window as any).dvaApp._store.getState().global.routerData[key];
  if (currentRouteItem) {
    return currentRouteItem._isRedirectToFirstChildren
      ? (currentRouteItem.routes || currentRouteItem.components)[0].path
      : currentRouteItem.path;
  } else {
    return location.pathname.includes(key) ? location.pathname : key;
  }
};

const isMenuExist = (pathname: string) => {
  const { menuLeafNode } = (window as any).dvaApp._store.getState().global;
  if (!menuLeafNode || menuLeafNode.length === 0 || pathname === '/') {
    return false;
  }
  let menuItem = menuLeafNode?.find((menuLeaf: any) => pathname === menuLeaf.path);
  if (!menuItem) {
    menuItem = menuLeafNode?.find((menuLeaf: any) => pathname.startsWith(`${menuLeaf.path}/`));
  }
  return !!menuItem;
};

window[Symbol.for('isMenuExist')] = isMenuExist;

export {
  getMenuId,
  getMenuLeafData,
  getActiveTabKey,
  getFirstRoute,
  addModalOpenFunction,
  addModalInstancesFunction,
};
