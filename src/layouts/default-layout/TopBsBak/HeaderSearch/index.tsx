/**
 * 搜索框
 */
import React, { useCallback, useEffect, useRef } from 'react';
import { Button, Icon, Select } from 'choerodon-ui/pro';
import { connect } from 'dva';
import { isEmpty, uniqBy } from 'lodash';

import { FuncType } from 'choerodon-ui/pro/lib/button/enum';
import intl from 'utils/intl';

import { openMenu } from '../../components/DefaultMenu/utils';
import { setHistory, storeHistory } from '../../components/DefaultHeaderSearch/utils';
import HistoryItem from '../../components/NormalHeaderSearch/HistoryItem';

import styles from './styles.less';
import { useSearch } from '../../../hooks';
import { getMenuSearchKeyboard } from '../../../utils';

/**
 * 阻止冒泡事件, 防止搜索框影响到 一级菜单切换
 */
function stopPropagationEvent(e: any) {
  e.stopPropagation();
}

const DefaultHeaderSearch = ({
  menuLeafNode,
  planeMenuVisible,
  handlePlaneMenuTrigger,
  className,
  history = [],
}: any) => {
  const selectRef = useRef<any>();
  const [focus, setFocus] = React.useState(false);
  const { searchData, searchValue, setSearchValue, handleBlur, handleFocus, handleEnterDown } =
    useSearch({
      leafMenus: menuLeafNode,
      setFocus,
      selectRef,
    });

  const focusOnSelect = useCallback(
    (e: any) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        if (planeMenuVisible) {
          selectRef.current.focus();
        } else {
          handlePlaneMenuTrigger(true, () => {
            selectRef.current.focus();
          });
        }
      }
    },
    [planeMenuVisible]
  );

  useEffect(() => {
    window.addEventListener('keydown', focusOnSelect);
    return () => {
      window.removeEventListener('keydown', focusOnSelect);
    };
  }, [focusOnSelect]);

  const handleHistoryClose = (tab: any) => {
    setHistory(history.filter((t: any) => t.id !== tab.id));
    storeHistory(history.filter((t: any) => t.id !== tab.id) as any);
  };

  const handleGotoHistory = (tab: any) => {
    handlePlaneMenuTrigger(false);
    openMenu(tab);
    addHistory(tab);
  };

  /**
   * 新增一个历史记录
   * @param {object} tab - tab 信息
   */
  const addHistory = (tab: any) => {
    const newHistory: any = uniqBy([tab, ...history], (t) => t.id);
    if (newHistory.length > 8) {
      newHistory.pop();
    }
    storeHistory(newHistory);
    setHistory(newHistory);
  };

  const handleSearch = React.useCallback(
    (value) => {
      setSearchValue(value);
    },
    [setSearchValue]
  );

  const handleSelect = (value: string) => {
    // 必定选中 且只能选中一个
    const selectMenu = menuLeafNode.filter((item: any) => item.id === value)[0];
    if (!isEmpty(selectMenu)) {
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
      handlePlaneMenuTrigger(false);
    }
  };

  const handleHistoryClear = () => {
    setHistory([]);
    storeHistory([]);
  };

  /**
   * 渲染搜索历史
   * @returns {Array|boolean|*}
   */
  const renderHistory = () => {
    return (
      <div className={styles.history}>
        <span className={styles['history-title']}>
          <span className={styles['history-title-title']}>
            {intl.get('hzero.common.component.search').d('搜索历史')}:
          </span>
          <ul className={styles['history-content']}>
            {history &&
              history
                .filter((tab: any) => tab.id)
                .map((tab: any) => (
                  <HistoryItem
                    key={tab.id}
                    item={tab}
                    onClick={handleGotoHistory}
                    onCloseClick={handleHistoryClose}
                  />
                ))}
          </ul>
          {history.filter((tab: any) => tab.title).length > 0 && (
            <Button onClick={handleHistoryClear} className="btn-clear" funcType={FuncType.link}>
              {intl.get('hzero.common.button.clean').d('清除')}
            </Button>
          )}
        </span>
      </div>
    );
  };

  const wrapClassNames = [className, styles['search-menu']];
  const iconClassNames = [styles.icon];
  if (focus) {
    wrapClassNames.push(styles.focus);
    iconClassNames.push(styles.active);
  }
  let data = history;
  if (searchValue) {
    data = searchData;
  }
  return (
    <div className={wrapClassNames.join(' ')} onKeyDown={stopPropagationEvent}>
      <Select
        ref={selectRef}
        searchable
        value={searchValue}
        prefix={<Icon type="search" className={iconClassNames.join(' ')} />}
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
        onEnterDown={() => handleEnterDown(searchData)}
        onInput={(value: any) => {
          handleSearch(value.target!.value);
        }}
        popupCls={styles['search-menu-select']}
      >
        {data.map((d: any) => (
          <Select.Option key={d.id} value={d.id}>
            <span className="menu-option">{intl.get(d.name) || d.title}</span>
          </Select.Option>
        ))}
      </Select>
      {renderHistory()}
    </div>
  );
};

export default connect(({ global = {} }: any) => ({
  menuLeafNode: global.menuLeafNode,
  history: global.history,
}))(DefaultHeaderSearch);
