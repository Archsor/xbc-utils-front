/**
 * NormalHeader
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019/8/27
 * @copyright 2019 © HAND
 */

import React, { useEffect, useMemo } from 'react';
import classNames from 'classnames';

import { defaultGetClassName as getClassName } from '../../../LeftSideCalloutLayout/utils';
import HeaderMoreDropdown from '../../HeaderMoreDropdown';
import { getQuickEntryList } from '../../../../../hooks';
import WorkplaceText from '../../../components/WorkplaceText';
import UserDropdown from '../../UserDropdown';

function getDefaultHeaderClassName(...paths) {
  return getClassName('header', ...paths);
}

const ToolBar = ({
  getClassName: getHeaderClassName = getDefaultHeaderClassName,
  dataHierarchyFlag = undefined,
  fetchDataHierarchiesList,
  entryList = null,
  hierarchicalSelectList = [],
}) => {
  // 所有额外组件
  const extComConfigList = useMemo(() => {
    if (entryList === null) {
      return [];
    }
    const newExtraRight = getQuickEntryList();

    return newExtraRight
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
        } else {
          if (newItem.entryCode === 'HZERO.TRACE_LOG') {
            return false;
          }
          newItem.entryListIndex = item.entrySort;
        }
        if (newItem.entryCategory === 'NAVIGATE' || newItem.entryCategory === 'MORE') {
          if (!newItem.entrySort) {
            newItem.entrySort = 0;
          }
          if (item.entryCategory === 'MORE') {
            newItem.isHeader = false;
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
      });
  }, [entryList]);

  // 头部显示的组件
  const [headerExtra, inerHeaderExtra, userDropdownExtra] = useMemo(() => {
    const _headerExtra = [];
    const _innerHeaderExtra = [];
    const _userDropdownExtra = [];
    if (entryList === null) {
      return [_headerExtra, _innerHeaderExtra, _userDropdownExtra];
    }
    for (let index = 0; index < extComConfigList.length; index++) {
      const item = extComConfigList[index];
      const element =
        (item.ele &&
          React.cloneElement(item.ele, {
            entryDetail: item,
            key: item.entryCode,
          })) ||
        (item.component &&
          React.createElement(item.component, {
            entryDetail: item,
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
    }
    return [_headerExtra, _innerHeaderExtra, _userDropdownExtra];
  }, [extComConfigList]);

  // 获取导航栏-更多的数据
  useEffect(() => {
    if (dataHierarchyFlag) {
      fetchDataHierarchiesList();
    }
    // querySupportLanguage();
    // 判断是否需要设置
  }, [dataHierarchyFlag]);

  const extraLeft = useMemo(() => {
    return [...(inerHeaderExtra || [])].sort((item1, item2) => {
      return item1.entrySort - item2.entrySort;
    });
  }, [dataHierarchyFlag, hierarchicalSelectList, inerHeaderExtra]);

  const lastHeaderExtra = useMemo(() => {
    if (entryList === null) {
      return null;
    }

    let _lastHeaderExtra = headerExtra;
    if (extraLeft && extraLeft.length) {
      const __EXTRA_LEFT__ITEM = {
        entryCode: '__EXTRA_LEFT__',
        entrySort: -100,
        ele: (
          <HeaderMoreDropdown
            key="__EXTRA_LEFT__"
            getHeaderClassName={getHeaderClassName}
            extraLeft={extraLeft}
          />
        ),
      };

      _lastHeaderExtra = _lastHeaderExtra.concat([__EXTRA_LEFT__ITEM]);
    }
    return _lastHeaderExtra.map((item) => item.ele);
  }, [
    inerHeaderExtra,
    dataHierarchyFlag,
    hierarchicalSelectList,
    headerExtra,
    entryList,
    extraLeft,
  ]);

  return (
    <div
      className={classNames({
        [getHeaderClassName('container')]: 1,
      })}
    >
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <WorkplaceText />
        {lastHeaderExtra}
        {/* {iconArr} */}
        <UserDropdown userDropdownExtra={userDropdownExtra} />
      </div>
    </div>
  );
};

export default ToolBar;
