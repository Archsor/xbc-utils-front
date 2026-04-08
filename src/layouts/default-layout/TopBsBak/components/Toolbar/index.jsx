/**
 * NormalHeader
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019/8/27
 * @copyright 2019 © HAND
 */

import React, { useEffect, useMemo } from 'react';
import classNames from 'classnames';
import { defaultGetClassName as getClassName } from '../../utils';
import UserDropdown from '../../../components/UserDropdown';
import HeaderMoreDropdown from '../../../components/HeaderMoreDropdown';
import { getQuickEntryList, getUserDropdownItems } from '../../../../hooks';
import WorkplaceText from '../../../components/WorkplaceText';

function getDefaultHeaderClassName(...paths) {
  return getClassName('header', ...paths);
}

const NormalHeader = ({
  getClassName: getHeaderClassName = getDefaultHeaderClassName,
  userAvatar,
  roleList = [],
  fetchRoleList,
  fetchDataHierarchiesList,
  entryList = null,
}) => {
  useEffect(() => {
    // 由于是再个人中心数据加载完成后再加载的数据, 所以需要先设置 头像
    fetchRoleList();
    fetchDataHierarchiesList();
    // querySupportLanguage();
    // 判断是否需要设置
  }, [userAvatar]);

  const [headerExtra, inerHeaderExtra, userDropdownExtra] = useMemo(() => {
    const _headerExtra = [];
    const _innerHeaderExtra = [];
    const _userDropdownExtra = [];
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
      const __EXTRA_LEFT__ITEM = {
        entryCode: '__EXTRA_LEFT__',
        entrySort: -100,
        ele: (
          <HeaderMoreDropdown
            key="__EXTRA_LEFT__"
            extraLeft={inerHeaderExtra}
            getHeaderClassName={getDefaultHeaderClassName}
          />
        ),
      };

      _lastHeaderExtra = _lastHeaderExtra.concat([__EXTRA_LEFT__ITEM]);
    }
    return _lastHeaderExtra.map((item) => item.ele);
  }, [inerHeaderExtra, headerExtra]);

  let items = useMemo(() => {
    const itemsCom = getUserDropdownItems();
    // .filter((item) => {
    //   return !(item.key === 'role' && roleList.length === 0);
    // });
    return [...itemsCom].sort((a, b) => (a?.sort || 0) - (b?.sort || 0));
  }, [roleList]);

  if (items.length > 1) {
    items = items.map((item, index) => {
      if (index < items.length - 1) {
        return [item];
      }
      return item;
    });
  }

  return (
    <div
      className={classNames({
        [getHeaderClassName('container')]: 1,
      })}
    >
      <div className={getHeaderClassName('right')}>
        <WorkplaceText />
        {lastHeaderExtra}
        {/* {iconArr} */}
        <UserDropdown userDropdownExtra={userDropdownExtra} />
      </div>
    </div>
  );
};

export default NormalHeader;
