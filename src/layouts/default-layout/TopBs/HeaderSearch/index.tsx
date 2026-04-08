/**
 * 搜索框
 */
import React, { useEffect, useRef, useState } from 'react';
import { Select } from 'choerodon-ui/pro';
import { connect } from 'dva';
import { isEmpty, uniqBy } from 'lodash';

import intl from 'utils/intl';

import { openMenu } from '../../components/DefaultMenu/utils';
import { setHistory, storeHistory } from '../../components/DefaultHeaderSearch/utils';

import styles from './styles.less';
import { useSearch } from '../../../hooks';
import { getMenuSearchKeyboard } from '../../../utils';
/**
 * 阻止冒泡事件, 防止搜索框影响到 一级菜单切换
 */
function stopPropagationEvent(e: any) {
  e.stopPropagation();
}

const DefaultHeaderSearch = ({ menuLeafNode, className = '', collapsed, history = [] }: any) => {
  const selectRef: any = useRef<any>();
  const [spread, setSpread] = useState(false);
  const [focus, setFocus] = useState(false);

  const { searchData, searchValue, setSearchValue, handleBlur, handleFocus, handleEnterDown } =
    useSearch({
      leafMenus: menuLeafNode,
      setFocus,
      selectRef,
    });

  const focusOnSelect = (e: any) => {
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      setSpread(!spread);
      setTimeout(() => {
        selectRef.current.focus();
      }, 267);
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', focusOnSelect);
    return () => {
      window.removeEventListener('keydown', focusOnSelect);
      // storeHistory(history);
    };
  }, []);

  /**
   * 新增一个历史记录
   * @param {object} tab - tab 信息
   */
  const addHistory = (tab: any) => {
    const newHistory = uniqBy([tab, ...history], (t) => t.path);
    if (newHistory.length > 8) {
      newHistory.pop();
    }
    storeHistory(newHistory as any);
    setHistory(newHistory);
  };

  const handleSelect = (value: string) => {
    // const { history = [] } = this.state;
    // 必定选中 且只能选中一个
    const selectMenu = menuLeafNode.filter((item: any) => item.id === value)[0];
    if (!isEmpty(selectMenu)) {
      selectRef.current.blur();
      const newTab = {
        icon: selectMenu.icon,
        name: selectMenu.name,
        path: selectMenu.path,
        type: selectMenu.type,
        title: selectMenu.title,
        search: selectMenu.search,
        id: selectMenu.id,
      };
      openMenu(newTab);
      addHistory(newTab);
    }
  };

  const handleClick = () => {
    if (spread) {
      // 此时应该进行失焦
      setTimeout(() => {
        selectRef.current.blur();
        setTimeout(() => {
          setSpread(false);
        });
      });
    } else {
      setSpread(true);
    }
  };

  const handleSearch = React.useCallback(
    (value) => {
      setSearchValue(value);
    },
    [setSearchValue]
  );

  const wrapClassNames = [className, styles.search];
  const iconClassNames = [styles.icon];
  if (collapsed) {
    wrapClassNames.push(styles.collapsed);
  }
  if (focus) {
    wrapClassNames.push(styles.focus);
    iconClassNames.push(styles.active);
  }
  if (spread) {
    wrapClassNames.push(styles.spread);
  }

  const data = searchValue ? searchData : history;

  return (
    <div className={wrapClassNames.join(' ')} onKeyDown={stopPropagationEvent}>
      {/* {spread ? null : (
        <span className={iconClassNames.join(' ')} onClick={handleClick} />
      )} */}
      <span className={iconClassNames.join(' ')} onClick={handleClick} />
      <Select
        ref={selectRef}
        searchable
        value={searchValue}
        // prefix={
        //   spread ? (
        //     <span className={iconClassNames.join(' ')} onClick={handleClick} />
        //   ) : null
        // }
        searchMatcher={() => {
          return true;
        }}
        dropdownMenuStyle={{ padding: 0 }}
        placeholder={
          intl.get('hzero.common.basicLayout.menuSelect').d('菜单搜索') + getMenuSearchKeyboard()
        }
        className={styles.input}
        clearButton={false}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onChange={handleSelect}
        onEnterDown={() => handleEnterDown(data)}
        onInput={(value: any) => {
          handleSearch(value.target!.value);
        }}
        popupCls={styles['search-menu-select']}
      >
        {data.map((item: any) => {
          return (
            <Select.Option key={item.id} value={item.id}>
              {intl.get(item.name) || item.title}
            </Select.Option>
          );
        })}
      </Select>
    </div>
  );
};

export default connect(({ global = {} }: any) => ({
  menuLeafNode: global.menuLeafNode,
  history: global.history,
}))(DefaultHeaderSearch);
