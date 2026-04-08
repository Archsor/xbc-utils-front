/**
 * Menu
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019-05-24
 * @copyright 2019-05-24 © HAND
 */

import React, { Component } from 'react';
import { Bind } from 'lodash-decorators';
import { uniq, isNil } from 'lodash';
import { Menu, Spin, Tooltip } from 'choerodon-ui/pro';
import ScrollView from 'react-custom-scrollbars';

import intl from 'utils/intl';
import { getEnvConfig } from 'utils/iocUtils';
import Icons from 'components/Icons';

import { openMenu } from '../../components/DefaultMenu/utils';

import { isLeafMenu } from './utils';
import { getStyle } from '../utils';

import nodata from '@/assets/no-data.svg';
import MainMenuItem from './MainMenuItem';

export default class Menus extends Component<any> {
  state: {
    selectedKeys: string[];
    openMenuKeys: string[];
  } = {
      selectedKeys: [],
      openMenuKeys: [],
    };

  constructor(props: any) {
    super(props);
    const { activeMenus = [] } = props;
    const selectedKeys: string[] = [];
    const openMenuKeys: string[] = [];
    for (let i = 0; i < activeMenus.length - 1; i++) {
      selectedKeys.push(`${activeMenus[i].id}`);
      openMenuKeys.push(`${activeMenus[i].id}`);
    }
    openMenuKeys.pop();
    this.state = {
      selectedKeys,
      openMenuKeys,
    };
  }

  static getDerivedStateFromProps(nextProps: any, prevState: any) {
    const { prevActiveMenus, openMenuKeys = [], prevMainMenu = [] } = prevState;
    const { mainMenu, activeMenus = [] } = nextProps;
    const curActiveMainMenu = activeMenus[activeMenus.length - 1];
    if (
      mainMenu === curActiveMainMenu || // 切换的Tab 属于当前菜单
      prevActiveMenus !== activeMenus // 需要保证 不会每次都变化
    ) {
      const selectedKeys: string[] = [];
      const openKeys: string[] = [];
      const { configureParams } = getEnvConfig();
      if (
        configureParams?.horizontalLayoutDefaultOpenAll &&
        !isNil(mainMenu) &&
        mainMenu !== prevMainMenu
      ) {
        const { children = [] } = mainMenu;
        return {
          selectedKeys,
          prevMainMenu: mainMenu,
          openMenuKeys: children.map((i) => i.id),
        };
      } else {
        for (let i = 0; i < activeMenus.length - 1; i++) {
          selectedKeys.push(`${activeMenus[i].id}`);
          openKeys.push(`${activeMenus[i].id}`);
        }
        // openKeys.pop();
        return {
          selectedKeys,
          openMenuKeys: uniq([...openMenuKeys, ...openKeys]),
        };
      }
    }
    return null;
  }

  @Bind()
  handleMenuItemClick({ item }: any) {
    const { 'data-hzero-menu': menu } = item.props;
    // 打开菜单
    openMenu(menu);
  }

  @Bind()
  handleMenuOpenChange(openMenuKeys: string[] = []) {
    this.setState({
      openMenuKeys,
    });
  }

  renderTOPMenu() {
    const { mainMenu: { children = [] } = {} } = this.props;
    return children.map((m: any) => this.renderMenu(m, true));
  }

  renderMenu(menu: any, renderIcon = false) {
    if (isLeafMenu(menu)) {
      return this.renderMenuItem(menu, renderIcon);
    } else {
      return this.renderSubMenu(menu, renderIcon);
    }
  }

  renderMenuItem(menu: any, renderIcon = false) {
    // FIXME: 少判断了吧
    return (
      <Menu.Item key={menu.id} data-hzero-menu={menu}>
        <MainMenuItem menu={menu} renderIcon={renderIcon} />
      </Menu.Item>
    );
  }

  renderSubMenu(menu: any, renderIcon = false) {
    const { children = [] } = menu;
    return (
      <Menu.SubMenu key={menu.id} title={<SubMenuTitle menu={menu} renderIcon={renderIcon} />}>
        {children.map((childMenu: any) => this.renderMenu(childMenu))}
      </Menu.SubMenu>
    );
  }

  @Bind()
  renderThumb({ style: propsStyle, ...props }: any) {
    const thumbStyle = {
      backgroundColor: 'rgb(193, 193, 193)',
      borderRadius: '5px',
      width: '4px',
    };
    return <div style={{ ...propsStyle, ...thumbStyle }} {...props} />;
  }

  render() {
    const { menuLoad, collapsed, menus, mouseEnter } = this.props;
    const { selectedKeys = [], openMenuKeys = [] } = this.state;
    // theme 变为 dark
    // arrow 样式 要是 白色的
    if (menuLoad) {
      if (!collapsed && menus?.length === 0) {
        return (
          <div className={getStyle('svg')}>
            <img src={nodata} alt="no-data" />
            <div>{intl.get('hzero.common.basicLayout.noData').d('暂无菜单数据哦~')}</div>
          </div>
        );
      } else {
        return (
          <ScrollView
            style={{ width: collapsed && !mouseEnter ? '64px' : '188px' }}
            renderThumbVertical={this.renderThumb}
            thumbSize={160}
          >
            <Menu
              mode="inline"
              // theme="dark"
              openKeys={openMenuKeys}
              selectedKeys={selectedKeys}
              onOpenChange={this.handleMenuOpenChange}
              onClick={this.handleMenuItemClick}
            >
              {this.renderTOPMenu()}
            </Menu>
          </ScrollView>
        );
      }
    } else {
      return <Spin spinning className={getStyle('spin')} />;
    }
  }
}

const SubMenuTitle = (props) => {
  const { menu, renderIcon } = props;
  const [showTooltip, setShowTooltip] = React.useState(false);
  return (
    <>
      {renderIcon && (
        <span className={getStyle('menu-icon')}>
          <Icons type={menu.icon || 'system-management'} style={{ width: '16px' }} size={16} />
        </span>
      )}
      <Tooltip
        title={menu.name && intl.get(menu.name).d(menu.title)}
        hidden={!showTooltip}
        placement="topLeft"
      >
        <span
          style={{ overflow: 'hidden', textOverflow: 'ellipsis', marginLeft: 8 }}
          onMouseEnter={(event) => {
            // 当clientWidth与scrollWidth不相等时 说明文本长度超出可展示长度 已触发text-overflow:ellipsis
            const isShow =
              // @ts-ignore
              event.currentTarget?.clientWidth ===
              // @ts-ignore
              event.currentTarget?.scrollWidth;
            setShowTooltip(!isShow);
          }}
          onMouseLeave={() => {
            setShowTooltip(false);
          }}
          className={getStyle('menu-text')}
        >
          {menu.name && intl.get(menu.name).d(menu.title)}
        </span>
      </Tooltip>
    </>
  );
};
