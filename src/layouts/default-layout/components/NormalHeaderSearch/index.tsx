/**
 * 搜索框
 */
import React from 'react';
import PropTypes from 'prop-types';
import { Select, Button } from 'choerodon-ui/pro';
import { connect } from 'dva';
import { Bind } from 'lodash-decorators';
import { isEmpty, uniqBy } from 'lodash';
import classNames from 'classnames';

import intl from 'utils/intl';

import HistoryItem from './HistoryItem';
import { getClassName } from '../utils';
import { openMenu } from '../SwitchTabs/utils';
import { setHistory, storeHistory } from '../DefaultHeaderSearch/utils';

function getDefaultNormalSearchClassName(...paths: any[]) {
  return getClassName('normal-search', ...paths);
}

class NormalHeaderSearch extends React.Component<any> {
  static propTypes = {
    collapsed: PropTypes.bool.isRequired,
    getClassName: PropTypes.func,
  };

  static defaultProps = {
    getClassName: getDefaultNormalSearchClassName,
  };

  selectRef: any;

  constructor(props: any) {
    super(props);

    this.selectRef = React.createRef();
  }

  state = {
    data: [], // 根据输入框过滤出符合的值
    value: undefined, // 搜索框中的值
    // history: loadHistory() || [],
    focus: false,
  };

  componentDidMount() {
    window.addEventListener('keydown', this.focusOnSelect);
  }

  static getDerivedStateFromProps(nextProps: any, prevState: any) {
    const { menuLeafNode: prevMenuLeafNode = [], history } = prevState;
    const { menuLeafNode = [] } = nextProps;
    if (menuLeafNode.length > 0 && prevMenuLeafNode.length === 0) {
      const newHistory = history.filter((i: any) => {
        return menuLeafNode.find((j: any) => j.id === i.id);
      });
      storeHistory(newHistory);
      return { history: newHistory, menuLeafNode };
    }
    return null;
  }

  @Bind()
  focusOnSelect(e: any) {
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      // @ts-ignore
      this.selectRef.current.rcSelect.onDropdownVisibleChange(true);
    }
  }

  /**
   * 通过搜索历史 跳转页面
   * @param {object} tab - tab 信息
   */
  @Bind()
  handleGotoHistory(tab: any) {
    openMenu(tab);
    this.addHistory(tab);
  }

  /**
   * 新增一个历史记录
   * @param {object} tab - tab 信息
   */
  addHistory(tab: any) {
    const { history = [] } = this.props;
    const newHistory = uniqBy([tab, ...history], (t) => t.key);
    if (newHistory.length > 8) {
      newHistory.pop();
    }
    storeHistory(history);
    setHistory({
      history: newHistory,
    });
  }

  /**
   * 清除一个历史记录
   * @param {object} tab
   */
  @Bind()
  handleHistoryClose(tab: any) {
    const { history = [] } = this.props;
    setHistory({
      history: history.filter((t: string) => t !== tab),
    });
  }

  /**
   * 清除历史记录
   */
  @Bind()
  handleHistoryClear() {
    setHistory([]);
  }

  componentWillUnmount() {
    const { history = [] } = this.props;
    storeHistory(history);
    window.removeEventListener('keydown', this.focusOnSelect);
  }

  // eslint-disable-next-line react/no-unused-class-component-methods
  searchMatcher = ({ text, props: { text: propText } }: any) => {
    console.log(text, propText);
    // return propText.toLowerCase().indexOf(text.toLowerCase()) !== -1;
    return false;
  };

  /**
   * 文本框变化时回调
   * @param {string} searchValue - 填写的标题
   */
  @Bind()
  // eslint-disable-next-line react/no-unused-class-component-methods
  handleSearch(searchValue: string) {
    // console.log(searchValue);
    this.setState({
      value: searchValue,
    });

    const { menuLeafNode } = this.props;
    let newData = [];
    const value = searchValue ? searchValue.trim() : '';
    if (!isEmpty(value)) {
      newData = menuLeafNode.filter((item: any) => {
        if (item.title.toLowerCase().indexOf(value.toLowerCase()) >= 0) {
          return true;
        }
        const quickIndex = item && item.quickIndex && item.quickIndex.toLowerCase();
        if (quickIndex) {
          return quickIndex.startsWith(value.toLowerCase());
        }
        return false;
      });
    }
    this.setState({
      data: newData,
    });
  }

  /**
   * 下拉框选择值时变化
   * @param {string} value - 选中菜单的路径
   */
  @Bind()
  handleSelect(value: any) {
    const { menuLeafNode } = this.props;
    // 必定选中 且只能选中一个
    const selectMenu = menuLeafNode.filter((item: any) => `${item.id}` === value)[0];
    if (!isEmpty(selectMenu)) {
      const newTab = {
        icon: selectMenu.icon,
        name: selectMenu.name,
        path: selectMenu.path,
        search: selectMenu.search,
        title: selectMenu.title,
        type: selectMenu.type, // 菜单的类型，link类型将会打开iframe嵌入外部网址
        id: selectMenu.id,
      };
      openMenu(newTab);
      this.addHistory(newTab);
      this.setState({
        data: [],
        value: undefined,
      });
    }
  }

  /**
   * 获取焦点
   */
  @Bind()
  handleFocus() {
    this.setState({
      focus: true,
    });
  }

  /**
   * 失去焦点
   */
  @Bind()
  handleBlur() {
    this.setState({
      focus: false,
      data: [],
      value: undefined,
    });
  }

  /**
   * 渲染搜索历史
   * @returns {Array|boolean|*}
   */
  renderHistory() {
    const { getClassName: getNormalSearchClassName } = this.props;
    const { history = [] } = this.props;
    return (
      history &&
      history.length > 0 && (
        <div className={getNormalSearchClassName('history')}>
          <span className={getNormalSearchClassName('history', 'title')}>
            {intl.get('hzero.common.component.search').d('搜索历史')}:
            <Button
              onClick={this.handleHistoryClear}
              className={getNormalSearchClassName('btn-clear')}
            >
              {intl.get('hzero.common.button.clean').d('清除')}
            </Button>
          </span>
          <ul className={getNormalSearchClassName('history-content')}>
            {history &&
              history
                .filter((tab: any) => (tab.title ? intl.get(tab.title) : ''))
                .map((tab: any) => (
                  <HistoryItem
                    key={tab.key}
                    item={tab}
                    onClick={this.handleGotoHistory}
                    onCloseClick={this.handleHistoryClose}
                  />
                ))}
          </ul>
        </div>
      )
    );
  }

  render() {
    const { className, collapsed, getClassName: getNormalSearchClassName } = this.props;
    const { data = [], value, focus } = this.state;
    const options = data.map((d: any) => (
      <Select.Option key={d.id} value={`${d.id}`}>
        {d.title}
      </Select.Option>
    ));
    return (
      <div
        className={classNames(
          getNormalSearchClassName('container'),
          {
            [getNormalSearchClassName('container', 'focus')]: focus,
            [getNormalSearchClassName('container', 'collapsed')]: collapsed,
          },
          className
        )}
      >
        <span
          className={classNames(getNormalSearchClassName('icon'), {
            [getNormalSearchClassName('icon', 'active')]: focus,
          })}
        />
        <Select
          ref={this.selectRef}
          searchable
          clearButton={false}
          placeholder={intl.get('hzero.common.basicLayout.menuSelect').d('菜单搜索')}
          value={value}
          className={getNormalSearchClassName('search')}
          onBlur={this.handleBlur}
          onFocus={this.handleFocus}
          onChange={this.handleSelect}
        >
          {options}
        </Select>
        {this.renderHistory()}
      </div>
    );
  }
}

export default connect(({ global = {} }: any) => ({
  menuLeafNode: global.menuLeafNode,
  history: global.history,
}))(NormalHeaderSearch);
