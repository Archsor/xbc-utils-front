/**
 * @date: 2020-10-12
 * @author: jmy <mingyang.jin@hand-china.com>
 * @copyright Copyright (c) 2020, Hand
 */

import React, { Component } from 'react';
import { connect } from 'dva';
import { withRouter } from 'dva/router';
import { isEmpty } from 'lodash';
import { Bind } from 'lodash-decorators';
import { queryUserDbd, updateUserDbd } from 'services/api';
import { getResponse } from 'utils/utils';
import { getDvaApp } from 'utils/iocUtils';

import { computeActiveMenus, computeMenus, MenuContext } from './utils';

@withRouter
class MenuProvider extends Component {
  constructor(props) {
    super(props);
    const { menus } = props;
    const { leafMenus: computeLeafMenusRet, menus: computeMenusRet } = computeMenus(menus);
    this.state = {
      activeMenus: [], // 激活的 Tab 对应的菜单
      menus: computeMenusRet, // 菜单
      planeMenuVisible: false,
      leafMenus: computeLeafMenusRet, // 三级菜单
      prevActiveTabKey: '', // 存储上一次的 activeTabKey
      prevMenus: menus, // 存储上一次的 menus
      userDbdLoading: true,
    };
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    const { activeTabKey, menus, activeTabMenuId } = nextProps;
    const { prevActiveTabKey, prevMenus, prevActiveTabMenuId } = prevState;
    const nextState = {};
    if (prevMenus !== menus) {
      if (isEmpty(menus)) {
        // 还没有菜单
        nextState.leafMenus = [];
        nextState.menus = [];
      } else {
        const { leafMenus: computeLeafMenusRet, menus: computeMenusRet } = computeMenus(menus);
        // 叶子节点 和 新的菜单
        nextState.leafMenus = computeLeafMenusRet;
        nextState.menus = computeMenusRet;
        // INFO: 由 menus 变化引起的 菜单重新计算 需要 更新 一级菜单
        if (computeMenusRet && computeMenusRet[0]) {
          // eslint-disable-next-line prefer-destructuring
          nextState.mainMenu = computeMenusRet[0];
        }
      }
      nextState.prevMenus = menus;
    }
    if (
      (activeTabKey !== prevActiveTabKey || activeTabMenuId !== prevActiveTabMenuId) &&
      !isEmpty(nextState.leafMenus || prevState.leafMenus)
    ) {
      // 重新计算 激活的 menu
      nextState.activeTabKey = activeTabKey;
      nextState.activeMenus = computeActiveMenus(
        nextState.leafMenus || prevState.leafMenus,
        activeTabKey,
        activeTabMenuId
      );
      nextState.prevActiveTabMenuId = prevActiveTabMenuId;
      nextState.prevActiveTabKey = activeTabKey;
    }
    if (!isEmpty(nextState)) {
      return nextState;
    }
    return null;
  }

  @Bind()
  handleMainMenuChange(mainMenu) {
    if (mainMenu) {
      this.setState({
        mainMenu,
      });
    }
  }

  @Bind()
  handlePlaneMenuTrigger(isVisible, callback) {
    this.setState(
      {
        planeMenuVisible: isVisible !== undefined ? isVisible : !this.state.planeMenuVisible,
      },
      callback
    );
  }

  @Bind()
  handleUserDbdMenusSearch() {
    queryUserDbd({ maxNum: 7 })
      .catch(() => {
        this.setState({ userDbdLoading: false });
      })
      .then((res) => {
        this.setState({ userDbdLoading: false });
        if (getResponse(res)) {
          getDvaApp()._store.dispatch({
            type: 'global/updateState',
            payload: {
              userDbdMenus: res,
            },
          });
        }
      });
  }

  // @Bind()
  // configureParams() {
  //   const { configureParams: result } = getEnvConfig();
  //   return result;
  // }

  @Bind()
  handleUserDbdMenusUpdate(item) {
    this.setState({ userDbdLoading: true });
    updateUserDbd(item)
      .catch(() => {
        this.setState({ userDbdLoading: false });
      })
      .then(() => {
        this.handleUserDbdMenusSearch();
      });
  }

  render() {
    const { language, children, menuLoad, menuQuickIndex, history, userDbdMenus = [] } = this.props;
    const { menus, leafMenus, planeMenuVisible, activeMenus, mainMenu, userDbdLoading } =
      this.state;
    return (
      <MenuContext.Provider
        // eslint-disable-next-line react/jsx-no-constructed-context-values
        value={{
          menus,
          activeMenus,
          leafMenus,
          language,
          planeMenuVisible,
          mainMenu,
          menuLoad,
          menuQuickIndex,
          onMainMenuChange: this.handleMainMenuChange,
          queryUserDbd: this.handleUserDbdMenusSearch,
          updateUserDbd: this.handleUserDbdMenusUpdate,
          handlePlaneMenuTrigger: this.handlePlaneMenuTrigger,
          userDbdLoading,
          userDbdMenus,
          history,
        }}
      >
        {children}
      </MenuContext.Provider>
    );
  }
}

export default connect(({ global = {} }) => ({
  language: global.language,
  menus: global.menu,
  menuLoad: global.menuLoad,
  activeTabKey: global.activeTabKey,
  menuQuickIndex: global.menuQuickIndex,
  activeTabMenuId: global.activeTabMenuId,
  userDbdMenus: global.userDbdMenus,
}))(MenuProvider);
