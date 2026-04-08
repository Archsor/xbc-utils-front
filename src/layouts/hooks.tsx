import React, { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { shallowEqual, useDispatch, useSelector, routerRedux } from 'dva';
import { getConfig } from 'hzero-boot';
import { uniqBy, isArray, get } from 'lodash';
import qs from 'query-string';
// @ts-ignore
import { plugin as importPlugin } from '@@/core/plugin';
// @ts-ignore
import { setComponent, MfComponent, getMfConfigs } from 'umi';
import { hzeroDefaultFaviconImg } from '@hzerojs_img';
import {
  extractErrorInfomationFromSearch,
  setAccessToken,
  setRefreshToken,
  getSystemName,
} from 'utils/utils';
import { intl } from 'utils/intl/intl';
import { getCurrentUser, getMenuLeafData, setTokenExpires } from 'utils/utils';
import DefaultIcon from './default-layout/components/DefaultSuspensionBall/DefaultIcon';
// import RoleSelect from './default-layout/layouts/components/NewRoleSelect';
// import UserInfoItem from './default-layout/layouts/components/UserDropdownItems/UserInfoItem';
// import LogoutItem from './default-layout/layouts/components/UserDropdownItems/LogoutItem';
import { getTabsAction } from 'utils/menuTab';
import { getTabsMenuLeafItem } from 'components/use-switch-tabs/utils';
// import LanguageItem from "./default-layout/layouts/components/NewLanguageSelect";

export const useAuthorized = ({ history }: any) => {
  // const [complete, setComplete] = useState(false);
  const isError = useMemo(() => {
    const errorInformation = extractErrorInfomationFromSearch(window.location.search);
    const { errorMessage, redirectTitle, redirectUrl } = errorInformation || {};
    if (errorMessage) {
      history.push({
        pathname: '/public/error-message',
        state: {
          message: errorMessage,
          buttonName: redirectTitle,
          url: redirectUrl,
        },
      });
      return true;
    }
  }, []);

  return isError;
};

/**
 * 处理 url token
 */
export const useHandleUrlToken = () => {
  // 处理 url token
  useEffect(() => {
    let privateToken = {
      ...qs.parse(window.location.search),
    };

    if (privateToken.access_token) {
      setAccessToken(privateToken.access_token as string);
      setRefreshToken(privateToken.refresh_token as string);
      delete privateToken.access_token;
      delete privateToken.refresh_token;
      // window.location.search = qs.stringify(privateToken);
      // window.location.search = '';
      return;
    }

    privateToken = {
      ...qs.parse(window.location.hash),
    };

    if (privateToken.access_token) {
      setAccessToken(privateToken.access_token as string);
      setRefreshToken(privateToken.refresh_token as string);
      setTokenExpires(privateToken.expires_in as string);

      const res = window.location.hash.replace(
        /&?(expires_in|token_type|access_token|refresh_token|token_type|scope)=[^&]+/g,
        ''
      );
      if (res === '#') {
        window.location.hash = '';
        window.history.replaceState(null, '', location.pathname + location.search);
      } else {
        window.location.hash = res;
      }

      // window.location.hash='';
      // window.history.replaceState(null, '', location.pathname + location.search);
    }
  }, []);
};

/**
 * 处理 title
 */
export const useHandleDocumentTitle = () => {
  const [content, setContent] = useState<string>('');
  const language = useSelector((state: any) => state?.global?.language, shallowEqual);
  const activeTabKey = useSelector((state: any) => state?.global?.activeTabKey, shallowEqual);
  const menuLoad = useSelector((state: any) => state?.global?.menuLoad, shallowEqual);
  const title = useSelector((state: any) => state?.user?.currentUser?.title, shallowEqual);
  // 浏览器标题规则
  const browserTitle = useSelector(
    (state: any) => state?.user?.currentUser?.browserTitle,
    shallowEqual
  );
  const systemName = useMemo(() => getSystemName(language), [language]);

  const lastTitle = content || systemName || title || process.env.DEFAULT_TITLE;

  useEffect(() => {
    if (!browserTitle) {
      setContent('');
    } else {
      const tid = setTimeout(() => {
        const userInfo = getCurrentUser();
        const browserTitleContent = browserTitle.replace(
          /\$\{([^\f\n\r\t\v}{])*\}/g,
          (item: string) => {
            const { symbol, variableName } = extractSymbolAndVariableName(item);
            const key = variableName || item?.substring(2, item.length - 1);
            if (key !== '__CURRENT_MENU__') {
              return renderTitle(symbol, get(userInfo, key));
            } else {
              // 当前的菜单名称
              const tab = getTabsAction()
                ?.getTabs()
                ?.find((a) => a.key === activeTabKey);
              if (!tab) {
                return '';
              }
              if (tab.menuId) {
                const menuLeafNode = getMenuLeafData();
                const menuItemTitle = menuLeafNode.find((a) => a.id === tab.menuId)?.title;
                return renderTitle(symbol, menuItemTitle);
              }
              if (tab.title) {
                // return intl.get(tab.title) || '';
                return renderTitle(symbol, intl.get(tab.title) || tab.title);
              }
              if (tab._isNotFound) {
                return '404';
              }
              if (tab.key) {
                const menuItem = getTabsMenuLeafItem(undefined, tab.location, tab.key);
                if (menuItem) {
                  return renderTitle(symbol, menuItem.title);
                }
              }
              return '';
            }
          }
        );
        setContent(browserTitleContent);
      }, 200);

      return () => {
        clearTimeout(tid);
      };
    }
  }, [browserTitle, browserTitle?.includes('__CURRENT_MENU__') ? activeTabKey : '', menuLoad]);

  // 处理 title
  useEffect(() => {
    if (!lastTitle) {
      return;
    }
    document.title = lastTitle;
  }, [lastTitle]);

  const extractSymbolAndVariableName = useCallback((str) => {
    const regex = /\$\{([^()]+)\(\s*(\w+)\s*\)\}/;
    const match = str?.match(regex);

    return {
      symbol: match?.[1] || '',
      variableName: match?.[2] || '',
    };
  }, []);

  const renderTitle = useCallback((s, t) => {
    return t ? `${s}${t}` : '';
  }, []);
};

/**
 * 处理 favicon
 */
export const useHandleFavicon = () => {
  const favicon = useSelector((state: any) => state?.user?.currentUser?.favicon, shallowEqual);
  // const iconElement = useRef<HTMLLinkElement | null>();

  // 处理 favicon
  useEffect(() => {
    const changeFavicon = (link) => {
      let $favicon = document.querySelector('head > link[rel*="icon"]');
      if ($favicon !== null) {
        // @ts-ignore
        $favicon.href = link;
      } else {
        $favicon = document.createElement('link');
        // @ts-ignore
        $favicon.rel = 'shortcut icon';
        // @ts-ignore
        $favicon.href = link;
        document.head.appendChild($favicon);
      }
    };
    if (favicon) {
      // if (!iconElement.current) {
      //   iconElement.current = document.querySelector(
      //     'head > link[rel*="icon"]'
      //   ) as HTMLLinkElement | null;
      // }

      // if (!iconElement.current) {
      //   const linkTag = document.createElement('link');
      //   linkTag.setAttribute('rel', 'shortcut icon');
      //   iconElement.current = linkTag;
      // }

      // if (iconElement.current && iconElement.current.href !== favicon) {
      //   if (favicon !== 'null') {
      //     const img = new Image();
      //     img.onload = () => {
      //       if (!iconElement.current!.href) {
      //         iconElement.current!.href = favicon;
      //         // @ts-ignore
      //         document.getElementsByTagName('head')[0].appendChild(iconElement.current);
      //       } else {
      //         iconElement.current!.href = favicon;
      //       }
      //     };
      //     img.src = favicon;
      //   } else {
      //     iconElement.current!.href = hzeroDefaultFaviconImg;
      //     document.getElementsByTagName('head')[0].appendChild(iconElement.current);
      //   }
      // }
      changeFavicon(favicon);
    } else {
      changeFavicon(hzeroDefaultFaviconImg);
    }
  }, [favicon]);
};

let getQuickEntryListCache: any = null;

// entryCategory:  NAVIGATE | FLOAT | MENU | MORE
export const getQuickEntryList = (): any[] => {
  if (getQuickEntryListCache) {
    return getQuickEntryListCache;
  }
  const layoutHeaderExtra = (() => {
    const mfAddLayoutHeaderExtra = getMfConfigs('_hzero_layoutExtraHeader');

    const _addLayoutHeaderExtra = mfAddLayoutHeaderExtra.map((item) => {
      const entryCode = item.comp;
      return {
        entryCode,
        entrySort: item.entrySort || 0,
        entryCategory: item.isHeader ? 'NAVIGATE' : 'MORE',
        ...item,
      };
    });

    const plugin = importPlugin;

    const addLayoutHeaderExtra = plugin
      .applyPlugins({
        key: 'addLayoutHeaderExtra',
        type: 'modify' as any,
        initialValue: [],
      })
      .map((item) => {
        const entryCode = item.entryCode || item.code || item.key;
        if (item.loader) {
          setComponent('_hzero_layoutExtraHeader', entryCode, {
            loader: item.loader,
          });
        }
        return {
          entryCode,
          entryCategory: item.isHeader ? 'NAVIGATE' : 'MORE',
          ...item,
          package: '_hzero_layoutExtraHeader',
          entrySort: item.entrySort || 0,
        };
      });

    const mfAddSuspension = getMfConfigs('_custom-suspension-component');

    const _mfAddSuspension = mfAddSuspension.map((item) => {
      const entryCode = item.comp;
      return {
        entryCode,
        entrySort: item.entrySort || 0,
        entryType: '40',
        entryCategory: 'FLOAT',
        ...item,
      };
    });

    const addQuickEntryList = plugin
      .applyPlugins({
        key: 'addQuickEntry',
        type: 'modify' as any,
        initialValue: [],
      })
      .map((item) => {
        const entryCode = item.entryCode || item.code || item.key;
        if (item.loader) {
          setComponent('_custom-suspension-component', entryCode, {
            loader: item.loader,
          });
        }
        return {
          entryCode,
          entryType: '40',
          ...item,
          package: '_custom-suspension-component',
          entrySort: item.entrySort || 0,
        };
      });

    return [
      ..._mfAddSuspension,
      ...addQuickEntryList,
      ...addLayoutHeaderExtra,
      ..._addLayoutHeaderExtra,
    ];
  })();

  const toolsElems = (() => {
    if (!layoutHeaderExtra || !layoutHeaderExtra.length) {
      return [];
    }
    const layoutExtraHeader = layoutHeaderExtra.map((item: any) => {
      if (item.ele) {
        return item;
      }
      if (item.component) {
        return {
          ...item,
          ele: React.createElement(item.component, { key: item.entryCode }),
        };
      } else if (item.package) {
        return {
          ...item,
          ele: (
            <MfComponent
              loadingEle={null}
              notFoundEle={null}
              packageName={item.package}
              comp={item.code || item.entryCode}
              key={item.entryCode}
            />
          ),
        };
      } else {
        return item;
      }
    });

    return layoutExtraHeader;
  })();

  const customSuspensionComponent = getConfig('customSuspensionComponent');
  if (customSuspensionComponent) {
    let suspensionComponents: any = null;
    if (typeof customSuspensionComponent === 'function') {
      suspensionComponents = customSuspensionComponent();
    } else {
      suspensionComponents = customSuspensionComponent;
    }
    if (suspensionComponents) {
      for (const [key, value] of suspensionComponents.entries()) {
        if (!value) {
          suspensionComponents.delete(key);
        } else {
          toolsElems.push({
            entryCode: key,
            entryCategory: 'FLOAT',
            entrySort: 0,
            ele: value,
          });
        }
      }
    }
  }
  //  entryCode 相同时，进行优先级覆盖
  const uniqueEntries = {};
  toolsElems.forEach((item) => {
    if (
      !uniqueEntries[item.entryCode] ||
      (item.p || item.priority || 0) >
        (uniqueEntries[item.entryCode].p || uniqueEntries[item.entryCode].priority || 0)
    ) {
      uniqueEntries[item.entryCode] = item;
    }
  });
  const _toolsElems = Object.values(uniqueEntries);
  getQuickEntryListCache = _toolsElems;
  return _toolsElems;
};

/**
 * 获取计算后的快捷入口列表

 * @param {object} props - 参数
 * @param {object} props.entryList - 需要计算的列表
 * @param {object} props.style - 样式
 * @param {object} props.limits - 显示限制
 * @return {Object[]} 计算后的map
 */
export function getComputedEntryList({ entryList, entryCategory = 'FLOAT', style, limits }) {
  const localQuickEntryList = getQuickEntryList();
  let withoutCodeQuickEntryList: any[] = [];
  if (entryCategory === 'FLOAT' || entryCategory === 'FLOAT,MENU') {
    withoutCodeQuickEntryList = localQuickEntryList.filter((item) => {
      return (
        entryCategory.includes(item.entryCategory) &&
        !item.code &&
        !entryList.find((e) => e.entryCode === item.entryCode)
      );
    });
  }
  let returnValue = entryList
    .map((item) => {
      // 禁用后应该就返回了 不用判断enableFlag
      if (!entryCategory.includes(item.entryCategory) || !item.enableFlag) {
        return false;
      }
      let ele;
      // 自定义
      if (
        ['40', '50'].includes(item.entryType) ||
        !['FLOAT', 'MENU'].includes(item.entryCategory)
      ) {
        const obj = localQuickEntryList.find((item2) => item2.entryCode === item.entryCode);
        if (!obj) {
          return false;
        }
        ele = obj.ele;
        const entryDetail = {
          ...obj,
          ...item,
        };
        ele = React.cloneElement(ele, {
          entryDetail,
          loadingEle: (
            <DefaultIcon
              key={entryDetail.entryCode}
              spinning
              style={style}
              entryDetail={entryDetail}
            />
          ),
          style,
          key: entryDetail.entryCode,
        });
      } else {
        ele = <DefaultIcon key={item.entryCode} style={style} entryDetail={item} />;
      }
      if (ele) {
        return {
          key: item.entryCode,
          name: item.entryName,
          entryDetail: item,
          entrySort: item?.entrySort ?? 0,
          assignedMenu: item.assignedMenu?.map((i) => i.menuId),
          value: ele,
        };
      } else {
        return false;
      }
    })
    .concat(
      ...withoutCodeQuickEntryList.map((item) => {
        return {
          key: item.entryCode,
          name: '',
          entrySort: item?.entrySort ?? 0,
          assignedMenu: [],
          value: item.ele,
        };
      })
    )
    .filter((e) => e)
    .sort((obj1: any, obj2: any) => {
      // 我记得后端返回的就是排序过的，不需要要排了吧
      return (obj1?.entrySort ?? 0) - (obj2?.entrySort ?? 0);
    });

  if (limits) {
    returnValue = returnValue.slice(0, limits);
  }

  return returnValue;
}

export interface MenuLeafItemData {
  icon: string;
  name: string;
  path: string;
  type: string;
  search: string;
  title: string;
  quickIndex: string;
  id: number;
}

export const useSearch = ({ leafMenus, setFocus, selectRef }: any) => {
  const [searchData, setSearchData] = React.useState<any[]>([]);
  const [searchValue, setSearchValue] = React.useState<any>();
  const entryHasChange = useRef<any>(false);

  const wrapSetSearchValue = React.useCallback(
    (newSearchValue: string) => {
      const trimValue = newSearchValue ? newSearchValue.trim() : undefined;
      setSearchValue(trimValue);
      if (trimValue) {
        const arr = leafMenus.filter((item: any) => {
          if (item.title.toLowerCase().includes(trimValue.toLowerCase())) {
            return true;
          }
          const quickIndex = item && item.quickIndex && item.quickIndex.toLowerCase();
          if (quickIndex) {
            const a = quickIndex.startsWith(trimValue.toLowerCase());
            return a;
          }
          return false;
        });
        const fullMatchArr = arr.filter((item: any) => {
          return item.title.toLowerCase() === trimValue.toLowerCase();
        });
        const notFullMatchArr = arr.filter((item: any) => {
          return item.title.toLowerCase() !== trimValue.toLowerCase();
        });
        setSearchData(fullMatchArr.concat(notFullMatchArr));
      } else {
        setSearchData([]);
      }
    },
    [leafMenus, setSearchData]
  );

  const handleBlur = React.useCallback(() => {
    setTimeout(() => {
      if (entryHasChange.current) {
        wrapSetSearchValue('');
        setFocus(false);
      } else {
        setTimeout(() => {
          selectRef.current && selectRef.current.focus();
        });
      }
    }, 0);
  }, [leafMenus, wrapSetSearchValue]);

  const handleFocus = React.useCallback(() => {
    if (entryHasChange.current) {
      // wrapSetSearchValue('');
      // setFocus(true);
    } else {
      entryHasChange.current = true;
    }
  }, [leafMenus, wrapSetSearchValue]);

  const handleEnterDown = (data: any) => {
    if (data.length > 0) {
      entryHasChange.current = true;
      handleBlur();
    } else {
      entryHasChange.current = false;
    }
  };

  return {
    searchData,
    searchValue,
    setSearchValue: wrapSetSearchValue,
    handleBlur,
    handleFocus,
    handleEnterDown,
  };
};

export const useHzeroController = () => {
  const dispatch = useDispatch();

  const currentUserInfo = useSelector((state: any) => state?.user?.currentUser, shallowEqual);

  const userLoading = useSelector(
    (state: any) => state?.loading?.effects?.['user/updateCurrentUser'],
    shallowEqual
  );

  const fetchUserSelf = useCallback(() => {
    return dispatch<any>({
      type: 'user/fetchCurrent',
    }).then((res) => {
      if (res?.failed) {
        dispatch(
          routerRedux.push('/public/self-error', {
            message: res?.message,
          })
        );
        return undefined;
      } else if (res) {
        // dispatch<any>({
        //   type: 'global/getPublicKey',
        // });
        // dispatch({
        //   type: 'global/fetchSupportLanguage',
        // });
      }

      return res;
    });
  }, []);

  return {
    userInfo: currentUserInfo,
    fetchUserSelf,
    loading: userLoading,
  };
};

export type HzeroModelReturn = ReturnType<typeof useHzeroController>;

let getUserDropdownItemsCache;
export const getUserDropdownItems = (): any[] => {
  if (getUserDropdownItemsCache) {
    return getUserDropdownItemsCache;
  }
  const initialValue: any[] = [
    // {
    //   key: 'role',
    //   sort: 1,
    //   ele: <RoleSelect />,
    // },
    // {
    //   key: 'language',
    //   sort: 2,
    //   ele: <LanguageItem />,
    // },
    // {
    //   key: 'user-info',
    //   sort: 3,
    //   ele: <UserInfoItem />,
    // },
    // {
    //   key: 'logout',
    //   sort: 100000,
    //   ele: <LogoutItem />,
    // },
  ];

  const mfAddLayoutHeaderExtra = getMfConfigs('_hzero_userDropdownItems');

  mfAddLayoutHeaderExtra.forEach((item) => {
    if (`${item.enableFlag}` === 'false') {
      return;
    }
    initialValue.push({
      key: item.comp,
      sort: item.sort,
      type: item.type,
      ele: (
        <MfComponent
          loadingEle={null}
          key={item.comp}
          packageName={item.package}
          comp={item.code}
        />
      ),
    });
  });

  let newItems: any[] = initialValue;
  // 自定义修改默认主题初始化参数
  const modifyUserDropdownItemsFun = getConfig('modifyUserDropdownItems');
  if (typeof modifyUserDropdownItemsFun === 'function') {
    newItems = modifyUserDropdownItemsFun(initialValue);
    if (!isArray(newItems)) {
      newItems = [];
    }
  }

  newItems = newItems
    .filter((item) => {
      return item?.key && item?.ele;
    })
    .sort((obj1: any, obj2: any) => {
      return (obj1.sort ?? 0) - (obj2.sort ?? 0);
    });

  newItems = uniqBy(newItems, 'key');
  getUserDropdownItemsCache = newItems;
  return newItems;
};
