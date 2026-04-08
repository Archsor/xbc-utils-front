/**
 * 所有的一级菜单, 当前激活的 一级菜单
 *
 * MainMenu
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019-05-24
 * @copyright 2019-05-24 © HAND
 */

import React, { Component } from 'react';
// import PropTypes from 'prop-types';
import { Bind } from 'lodash-decorators';
import { Tabs,Dropdown,Menu } from 'choerodon-ui/pro';
import { TabsType } from 'choerodon-ui/lib/tabs/enum';
import intl from 'utils/intl';

import { getStyle } from '../utils';
import { openMenu } from '../../components/DefaultMenu/utils';

const SubMenu = Menu.SubMenu;

class MainMenu extends Component<any> {
  // static propTypes = {
  //   onMainMenuChange: PropTypes.func.isRequired,
  // };

  state = {
    loadFlag: false,
  };

  @Bind()
  handleMainMenuChange(menuId: string) {
    const { onMainMenuChange, menus = [] } = this.props;
    const changeMainMenu = menus.find((menu: any) => `${menu.id}` === menuId);
    if (changeMainMenu) {
      console.log('????',changeMainMenu)
      onMainMenuChange(changeMainMenu);
      if (changeMainMenu.type !== 'root') {
        this.handleMenuItemClick(changeMainMenu);
      }
    }
  }

  @Bind()
  handleMenuItemClick(menu: any) {
    // 打开菜单
    openMenu(menu);
  }

  static getDerivedStateFromProps(nextProps: any, prevState: any) {
    const { loadFlag } = prevState;
    const {
      menuLoad,
      // menuQuickIndex,
      onMainMenuChange,
      activeMenus,
      // menus = [],
    } = nextProps;
    if (menuLoad && activeMenus && activeMenus.length && !loadFlag) {
      const changeMainMenu = activeMenus[activeMenus.length - 1];
      if (changeMainMenu) {
        onMainMenuChange(changeMainMenu);
      }
      return { loadFlag: true };
    }
    return null;
  }

  render() {
    const { menus, language, extraRight = null, menuLoad, activeMenus } = this.props;
    // const { defaultActiveKey, loadFlag } = this.state;
    if (!menuLoad) {
      return null;
    }
    const cid = activeMenus && activeMenus.length && activeMenus[activeMenus.length - 1].id;
    console.log('菜单数据',menus)
    return (
      <div>
        {
          menus.map((menu:any)=>{
            if((menu.subMenus??[]).length===0){
              return <span>{language ? menu.name && intl.get(menu.name).d(menu.title) : '...'}</span>
            }
            const loopMenu=(item:any)=>{
              if((item.subMenus??[]).length===0){
                  return <Menu.Item key={item.id}>{language ? item.name && intl.get(item.name).d(item.title) : '...'}</Menu.Item>
                }
                return <SubMenu>
                  {(item.subMenus??[]).map(loopMenu)}
                </SubMenu>
            }
            const childMenu=(child:Array<any>)=><Menu mode='vertical'>
              {child.map(loopMenu)}
            </Menu>
            return <Dropdown overlay={childMenu(menu.subMenus)}>
              <span>{language ? menu.name && intl.get(menu.name).d(menu.title) : '...'}</span>
            </Dropdown>
          })
        }
      </div>
      // <Tabs
      //   type={TabsType.card}
      //   className={getStyle('main-menu')}
      //   onTabClick={this.handleMainMenuChange}
      //   tabBarExtraContent={extraRight}
      //   // defaultActiveKey={defaultActiveKey}
      //   activeKey={cid && `${cid}`}
      // >
      //   {menus.map((menu: any) => (
      //     <Tabs.TabPane
      //       key={`${menu.id}`}
      //       tab={language ? menu.name && intl.get(menu.name).d(menu.title) : '...'}
      //     />
      //   ))}
      // </Tabs>
    );
  }
}

export default MainMenu;
