/**
 * SubMenuWrap 所有弹出菜单的组合组件
 * @example
 * interface SubMenuWrapProps {
 *   menuItemHeight: number; // 菜单高度
 *   leafMenuItemHeight: number; // 叶子菜单高度
 * }
 */
import React from 'react';
import classNames from 'classnames';
import { Bind } from 'lodash-decorators';
import { isFunction } from 'lodash';
import ScrollView from 'react-custom-scrollbars';

import SubMenu from './SubMenu';
import LeafMenu from './LeafMenu';

import styles from './styles.less';

import {
  getMenuKey,
  leafMenuItemHeight as defaultLeafMenuItemHeight,
  menuItemHeight as defaultMenuItemHeight,
} from './utils';

class SubMenuWrap extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      hoverSubMenu: null,
    };
  }

  cacheStyle = {};

  // componentWillUnmount() {
  //   this.cacheStyle = null;
  // }

  /**
   * 获取三级菜单的高度, 二级菜单的高度需要和三级菜单对齐
   */
  @Bind()
  getSubMenuItemStyle(subMenu, isLast) {
    const {
      menuItemHeight = defaultMenuItemHeight,
      leafMenuItemHeight = defaultLeafMenuItemHeight,
    } = this.props;
    const cacheKey = `${getMenuKey(subMenu)}-${isLast}`;
    if (!this.cacheStyle[cacheKey]) {
      const height = Math.ceil(subMenu.children.length / 3);
      this.cacheStyle[cacheKey] = {
        height: leafMenuItemHeight * height + (isLast ? 0 : menuItemHeight / 2),
      };
    }
    return this.cacheStyle[cacheKey];
  }

  @Bind()
  getSubMenuStyle(menu) {
    const cacheKey = `sub-menu-${getMenuKey(menu)}`;
    if (!this.cacheStyle[cacheKey]) {
      let subMenuHeight = 36;
      menu.children.forEach((subMenu, index) => {
        subMenuHeight += this.getSubMenuItemStyle(
          subMenu,
          index >= menu.children.length - 1,
        ).height;
      });
      this.cacheStyle[cacheKey] = {
        height: subMenuHeight,
      };
    }
    return this.cacheStyle[cacheKey];
  }

  @Bind()
  handleLeafMenuClick(leafMenu, subMenu) {
    const { onLeafMenuClick, menu } = this.props;
    if (isFunction(onLeafMenuClick)) {
      onLeafMenuClick(leafMenu, subMenu, menu);
    }
  }

  @Bind()
  handleLeafMenuMouseEnter(subMenu) {
    this.setState({
      hoverSubMenu: subMenu,
    });
  }

  @Bind()
  handleLeafMenuMouseLeave(subMenu) {
    const { hoverSubMenu } = this.state;
    if (hoverSubMenu === subMenu) {
      this.setState({
        hoverSubMenu: null,
      });
    }
  }

  @Bind()
  renderThumb = ({ style, ...props }) => {
    const thumbStyle = {
      backgroundColor: 'rgb(193, 193, 193)',
      borderRadius: '5px',
      width: '4px',
    };
    return <div style={{ ...style, ...thumbStyle }} {...props} />;
  };

  render() {
    const { menu, activeMenus, style, collapsed } = this.props;
    const { hoverSubMenu } = this.state;
    return (
      <ScrollView
        renderThumbVertical={this.renderThumb}
        thumbSize={160}
        className={this.props.className}
        style={{
          position: 'absolute',
          bottom: '8px',
          left: collapsed ? '80px' : '188px',
          zIndex: 2000,
          height:
            this.getSubMenuStyle(menu).height > style.maxHeight
              ? style.maxHeight
              : this.getSubMenuStyle(menu).height,
          ...style,
          width: menu.children?.every(item => item.isOnlySubMenu)
            ? '204px'
            : '724px',
        }}
      >
        <div
          className={classNames(
            styles['sub-menu-wrap'],
            {
              [styles['sub-menu-wrap-all-only']]:
                menu.allChildrenAreOnlySubMenu,
            },
            'hzero-sub-menu-wrap',
          )}
          style={{
            height: this.getSubMenuStyle(menu).height,
            minHeight: style.minHeight,
          }}
        >
          <SubMenu
            menu={menu}
            onClick={this.handleLeafMenuClick}
            activeMenus={activeMenus}
            hoverSubMenu={hoverSubMenu}
            minHeight={style.minHeight}
            getSubMenuStyle={this.getSubMenuStyle}
            getSubMenuItemStyle={this.getSubMenuItemStyle}
          />
          <LeafMenu
            menu={menu}
            activeMenus={activeMenus}
            onClick={this.handleLeafMenuClick}
            onMouseEnter={this.handleLeafMenuMouseEnter}
            onMouseLeave={this.handleLeafMenuMouseLeave}
            minHeight={style.minHeight}
            getSubMenuStyle={this.getSubMenuStyle}
          />
        </div>
      </ScrollView>
    );
  }
}

export default SubMenuWrap;
