/**
 * @date 2019-03-05
 * @author WY yang.wang06@hand-china.com
 * @copyright ® HAND 2019
 * @react
 * <DefaultMenu>
 *  <MainMenuItem>
 *    <SubMenuWrap>
 *      <SubMenu>
 *        <SubMenuItem />
 *      </SubMenu>
 *      <LeafMenu>
 *        <LeafMenuItemWrap>
 *          <LeafMenuItem />
 *        </LeafMenuItemWrap>
 *      </LeafMenu>
 *    </SubMenuWrap>
 *   </MainMenuItem>
 * </DefaultMenu>
 */

/**
 * update at 2019-09-03
 * 如果 只有二级菜单, 则不显示三级菜单, 这里保留三级菜单的结构(三级菜单高度计算需要)
 * 判断条件 subMenu.children.length === 1 && subMenu.children[0] === subMenu;
 */

import React from 'react';
import { isEmpty, omit } from 'lodash';
import { connect } from 'dva';
import { Spin } from 'choerodon-ui/pro';
import { Bind } from 'lodash-decorators';
import ScrollView from 'react-custom-scrollbars';
import nodata from '@/assets/no-data.svg';

import intl from 'utils/intl';

import MainMenuItem from './MainMenuItem';
import SubMenuWrap from './SubMenuWrap';

import {
  computeActiveMenus,
  computeMenus,
  getMenuKey,
  MenuContext,
  menuItemHeight as defaultMenuItemHeight,
  pageHeaderHeight as defaultPageHeaderHeight,
} from './utils';

import styles from './styles.less';

const omitProps = [
  'menus',
  'activeTabKey',
  'collapsed',
  'className',
  'language',
  'menuLoad',
  'menuQuickIndex',
  'dispatch',
  'offsetTop', // 菜单距离顶部的高度
];

class DefaultMenu extends React.PureComponent {
  constructor(props) {
    super(props);
    const { activeTabKey, menus } = props;
    const {
      leafMenus: computeLeafMenusRet,
      menus: computeMenusRet,
    } = computeMenus(menus);
    this.state = {
      activeMenus: [], // 激活的 Tab 对应的菜单
      menus: computeMenusRet, // 菜单
      leafMenus: computeLeafMenusRet, // 三级菜单
      prevActiveTabKey: activeTabKey, // 存储上一次的 activeTabKey
      prevMenuQuickIndex: undefined, // 存储上一次的 menuQuickIndex
      prevMenus: menus, // 存储上一次的 menus
      activeMenu: null, // 当前激活的 一级菜单
      hoverMenu: null, // 当前hover的 一级菜单
      subMenuWrapStyle: {}, // 默认为控对象
    };

    this.cacheSubMenuWrapStyle = new Map();
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    const { activeTabKey, menus, menuQuickIndex } = nextProps;
    const { prevActiveTabKey, prevMenus, prevMenuQuickIndex } = prevState;
    const nextState = {};
    if (prevMenus !== menus) {
      if (isEmpty(menus)) {
        nextState.leafMenus = [];
        nextState.menus = [];
      } else {
        // 还没有菜单
        const {
          leafMenus: computeLeafMenusRet,
          menus: computeMenusRet,
        } = computeMenus(menus);
        // 叶子节点 和 新的菜单
        nextState.leafMenus = computeLeafMenusRet;
        nextState.menus = computeMenusRet;
        if (menuQuickIndex && menuQuickIndex !== prevMenuQuickIndex) {
          nextState.activeMenus = computeMenusRet.filter(item => {
            return item.quickIndex === menuQuickIndex;
          });
        } else {
          nextState.activeMenus = computeActiveMenus(
            nextState.leafMenus,
            activeTabKey,
          );
        }
      }
      nextState.prevMenus = menus;
    }
    if (activeTabKey !== prevActiveTabKey && !nextState.activeMenus) {
      // 重新计算 激活的 menu
      nextState.activeTabKey = activeTabKey;
      nextState.activeMenus = computeActiveMenus(
        nextState.leafMenus || prevState.leafMenus,
        activeTabKey,
      );
      nextState.prevActiveTabKey = activeTabKey;
    }
    return !isEmpty(nextState) ? nextState : null;
  }

  // TODO: 只能cache本一级菜单的样式, 需要提升到 Menu 中
  getSubMenuWrapStyle(mouseTop = defaultPageHeaderHeight) {
    const { menuItemHeight = defaultMenuItemHeight } = this.props;
    let totalHeight;
    if (document.compatMode === 'BackCompat') {
      totalHeight = document.body.clientHeight;
    } else {
      totalHeight = document.documentElement.clientHeight;
    }
    const cacheKey = `${totalHeight}---${mouseTop}`;
    let subMenuWrapStyle;
    if (!this.cacheSubMenuWrapStyle.has(cacheKey)) {
      const { pageHeaderHeight = defaultPageHeaderHeight } = this.props;
      const max = totalHeight - pageHeaderHeight;
      const min = Math.min(totalHeight - mouseTop + menuItemHeight / 2, max);
      subMenuWrapStyle = {
        minHeight: min,
        maxHeight: max,
      };
      this.cacheSubMenuWrapStyle.set(cacheKey, subMenuWrapStyle);
    }
    return subMenuWrapStyle || this.cacheSubMenuWrapStyle.get(cacheKey);
  }

  @Bind()
  handleMainMenuItemClick(e, activeMenu) {
    e.stopPropagation();
    const { offsetTop = 48 } = this.props;
    const mainMenuItem = document.querySelector(
      `.hzero-main-menu-item-${activeMenu.name.replace(/\./g, '-')}`,
    );

    this.setState({
      activeMenu,
      subMenuWrapStyle: this.getSubMenuWrapStyle(
        mainMenuItem
          ? mainMenuItem.offsetTop -
              mainMenuItem.parentElement.parentElement.scrollTop +
              offsetTop
          : undefined,
      ),
    });
  }

  @Bind()
  handleCancelActiveMenu() {
    this.setState({
      activeMenu: null,
    });
  }

  // FIXME: 换成标准 ICON(icon-font) 后 就不需要在 父组件 保存 hover 的menu 了
  @Bind()
  handleMainMenuItemHover(e, hoverMenu) {
    e.stopPropagation();
    this.setState({
      hoverMenu,
    });
  }

  @Bind()
  handleCancelHoverMenu() {
    this.setState({
      hoverMenu: null,
    });
  }

  render() {
    const {
      collapsed,
      className,
      language,
      offsetTop = 48,
      menuLoad,
    } = this.props;
    const {
      menus,
      activeMenus,
      activeMenu,
      hoverMenu,
      subMenuWrapStyle,
    } = this.state;
    const passProps = omit(this.props, omitProps);
    const menuClassNames = [styles['main-menu'], 'hzero-main-menu']; // 加上固定类名
    if (collapsed) {
      menuClassNames.push(
        styles['main-menu-collapsed'],
        'hzero-main-menu-collapsed',
      );
    }
    // 加入固定的类名，方便后续切换主题
    const mainMenuWrapClassNames = [
      styles['main-menu-wrap'],
      className,
      'hzero-main-menu-wrap',
    ];

    const renderThumb = ({ style, ...props }) => {
      const thumbStyle = {
        backgroundColor: 'rgb(193, 193, 193)',
        borderRadius: '5px',
        width: '4px',
      };
      return <div style={{ ...style, ...thumbStyle }} {...props} />;
    };

    if (!menuLoad) {
      return (
        <Spin size="large" className={styles['main-menu-spin']} spinning />
      );
    }

    return (
      <>
        {menus.length > 0 ? (
          <div {...passProps} className={mainMenuWrapClassNames.join(' ')}>
            <ScrollView
              className="hzero-main-menu-scroll"
              style={{ width: '224px' }}
              renderThumbVertical={renderThumb}
              thumbSize={160}
            >
              <ul className={menuClassNames.join(' ')}>
                <MenuContext.Provider value={language}>
                  {menus.map(mainMenu => (
                    <MainMenuItem
                      onClick={this.handleMainMenuItemClick}
                      onHover={this.handleMainMenuItemHover}
                      onCancelHover={this.handleCancelHoverMenu}
                      onSubMenuMaskClick={this.handleCancelActiveMenu}
                      onLeafMenuClick={this.handleCancelActiveMenu}
                      key={getMenuKey(mainMenu)}
                      menu={mainMenu}
                      activeMenus={activeMenus}
                      active={activeMenu === mainMenu}
                      hover={hoverMenu === mainMenu}
                      offsetTop={offsetTop}
                    />
                  ))}
                </MenuContext.Provider>
              </ul>
            </ScrollView>

            {menus
              .filter(item => item.id === activeMenu?.id)
              .map(menu => {
                return (
                  <SubMenuWrap
                    key="sub-menu-wrap"
                    className="hzero-sub-menu-scroll"
                    style={subMenuWrapStyle}
                    menu={menu}
                    activeMenus={activeMenus}
                    onLeafMenuClick={this.handleCancelActiveMenu}
                    collapsed={collapsed}
                  />
                );
              })}

            {activeMenu && (
              <div
                className={
                  collapsed
                    ? [
                        styles['sub-menu-collapsed-mask'],
                        'hzero-sub-menu-collapsed-mask',
                      ].join(' ')
                    : [styles['sub-menu-mask'], 'hzero-sub-menu-mask'].join(' ')
                }
                onClick={this.handleCancelActiveMenu}
              />
            )}
          </div>
        ) : (
          !collapsed && (
            <div className={styles['main-menu-svg']}>
              <img src={nodata} alt="no-data" />
              <div>
                {intl
                  .get('hzero.common.basicLayout.noData')
                  .d('暂无菜单数据哦~')}
              </div>
            </div>
          )
        )}
      </>
    );
  }
}

export default connect(({ global = {} }) => ({
  language: global.language,
  menus: global.menu,
  menuLoad: global.menuLoad,
  menuQuickIndex: global.menuQuickIndex,
  tabs: global.tabs,
}))(DefaultMenu);
