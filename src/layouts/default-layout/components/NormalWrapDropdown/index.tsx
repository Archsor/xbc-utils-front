/* eslint-disable react/no-array-index-key */
import React, { Component, ReactElement } from 'react';
// import PropTypes from 'prop-types';
import classNames from 'classnames';
import { Divider, Menu } from 'choerodon-ui';
import { Dropdown } from 'choerodon-ui/pro';
import { isArray, isUndefined } from 'lodash';
import styles from './index.less';

const defaultTrigger = ['click'];

// MenuItem: {key: string, ele: Element}
// MenuItem: {key: string, title: Element, children: MenuItem[]}
interface NormalWrapDropdownProps {
  host: ReactElement;
  menuClassName: string;
  onItemClick?: Function;
  onVisibleChange?: Function;
  visible?: boolean;
  items: {
    key: string;
    ele: ReactElement;
  }[];
  disabled?: boolean;
  getPopupContainer?: any;
  placement?: any;
  trigger: any;
}
export default class NormalWrapDropdown extends Component<NormalWrapDropdownProps> {
  // static propTypes = {
  //   // ...(Dropdown as any).propTypes,
  //   // items: PropTypes.array,
  //   host: PropTypes.element,
  //   menuClassName: PropTypes.string,
  //   onItemClick: PropTypes.func.isRequired,
  // };

  static defaultProps = {
    // ...Dropdown.defaultProps,
    // eslint-disable-next-line react/default-props-match-prop-types
    trigger: defaultTrigger,
    // eslint-disable-next-line react/default-props-match-prop-types
    items: [],
    // eslint-disable-next-line react/default-props-match-prop-types
    menuClassName: '',
  };

  state = {
    visible: false,
  };

  static getDerivedStateFromProps(nextProps: any) {
    // 如果 visible 不为undefined 则表明 是受父组件控制 visible 的
    return !isUndefined(nextProps.visible)
      ? {
          visible: nextProps.visible,
        }
      : null;
  }

  handleVisibleChange = (visible?: boolean) => {
    const { onVisibleChange } = this.props;
    if (onVisibleChange) {
      // 如果有 onVisibleChange 方法, 则代表是受控的
      onVisibleChange(visible);
    } else {
      this.setState({
        visible,
      });
    }
  };

  handleMenuClick = (menu: any) => {
    const { onItemClick } = this.props;
    if (onItemClick) {
      onItemClick(menu);
    }
  };

  /**
   *
   * @param menuItems
   * @return {React.Element[]}
   */
  renderOverlay = (menuItems: any[] = []): any => {
    const renderMenu = menuItems.map((menuItem, index) => {
      if (isArray(menuItem)) {
        return [
          ...this.renderOverlay(menuItem),
          <Divider
            key={`_${index}`}
            style={{ width: '144px', margin: '4px auto', minWidth: 'auto' }}
          />,
        ];
      } else if (menuItem.children && menuItem.type !== 'subItem') {
        return (
          <Menu.SubMenu title={menuItem.title} key={menuItem.key}>
            {this.renderOverlay(menuItem.children)}
          </Menu.SubMenu>
        );
        // 在原有菜单的基础上加入子菜单的交互形式
      } else if (!menuItem.ele) {
        return null;
      } else if (menuItem.ele && menuItem.type === 'subItem') {
        return menuItem.ele;
      } else {
        return (
          <Menu.Item className={styles['menu-item-wrapper']} key={menuItem.key}>
            {menuItem.ele}
          </Menu.Item>
        );
      }
    });
    return renderMenu;
  };

  render() {
    const { host, items, disabled, getPopupContainer, placement, trigger, menuClassName } =
      this.props;
    const { visible } = this.state;
    return (
      <Dropdown
        trigger={trigger}
        disabled={disabled}
        popupClassName="hzero-layout-header-normalwrapdropdown"
        getPopupContainer={getPopupContainer}
        placement={placement}
        visible={visible}
        onVisibleChange={this.handleVisibleChange}
        overlay={
          <Menu
            selectedKeys={[]}
            onClick={this.handleMenuClick}
            className={classNames(menuClassName, styles['menu-wrapper'])}
          >
            {this.renderOverlay(items)}
          </Menu>
        }
      >
        {host}
      </Dropdown>
    );
  }
}
