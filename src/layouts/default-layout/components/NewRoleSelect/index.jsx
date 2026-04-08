/**
 * 角色切换
 */
import React, { PureComponent } from 'react';
import { Menu } from 'choerodon-ui';
import { getConfig } from 'hzero-boot';
import { Progress, Icon } from 'choerodon-ui/pro';
import { connect } from 'dva';
import { routerRedux } from 'dva/router';
import { find, isEmpty } from 'lodash';
import { Bind } from 'lodash-decorators';
import classNames from 'classnames';
import { cleanMenuTabs, getTabsAction } from 'utils/menuTab';

import NProgress from '../../../../../components/NProgress';
import intl from '../../../../../utils/intl';
import { getCurrentRole } from '../../../../../utils/utils';
import styles from './index.less';

class DefaultRoleSelect extends PureComponent {
  @Bind()
  onClick({ key }) {
    const { updateCurrentRole, roleList = [] } = this.props;
    const newDefaultRole = find(roleList, (o) => String(o.id) === key) || {};
    NProgress.start();
    const { id } = newDefaultRole;
    updateCurrentRole({ roleId: id }).then((res) => {
      NProgress.done();
      if (!(res && res.failed)) {
        // warn 清空 tabs 信息
        // 切换到 工作台
        // cleanMenuTabs();

        let configureParams = getConfig('configureParams');

        if (typeof configureParams === 'function') {
          configureParams = configureParams();
        }

        if (configureParams.roleChangeCleanMenuTabs !== 'none') {
          if (configureParams.roleChangeRedirectWorkplace !== 'none') {
            cleanMenuTabs();
          } else {
            const hzeroRouteTabsApi = getTabsAction();
            hzeroRouteTabsApi?.handleRemoveOthers();
          }
        }

        // updateCurrentUser({
        //   currentRoleId: id,
        //   currentRoleName: name,
        // });
        localStorage.setItem('__hzero_role__', key);
        const e = new Event('storage');
        e.key = '__hzero_role__';
        e.newValue = 'a';
        e.oldValue = 'b';
        window.dispatchEvent(e);
        // window.location.reload();
      }
    });
  }

  render() {
    const { roleList = [], currentRole } = this.props;
    return (
      <Menu
        className="default-role-select-dropdown"
        // selectedKeys={[`${(currentRole || {}).id}`]}
        onClick={this.onClick}
      >
        {isEmpty(roleList) ? (
          currentRole.name ? (
            <Menu.Item
              key={currentRole.name}
              className={classNames(styles['select-role-wrap'], 'hzero-select-role-wrap')}
              style={{
                padding: '0 16px',
              }}
            >
              <span
                className={classNames(styles['select-role'], styles['select-role-onlyCurrentRole'])}
              >
                <span className="hzero-user-dropdown-label-color">
                  <Icon type="juese" />
                  {intl.get('hzero.common.view.role').d('角色')}
                </span>
                <span className="hzero-user-dropdown-text-color">{currentRole.name || ''}</span>
              </span>
            </Menu.Item>
          ) : (
            <Menu.Item key="loading-spin">
              <Progress style={{ marginLeft: 16 }} type="loading" />
            </Menu.Item>
          )
        ) : (
          <Menu.SubMenu
            className={styles['select-role-wrap']}
            title={
              <span className={styles['select-role']}>
                <span className="hzero-user-dropdown-label-color">
                  <Icon type="juese" />
                  {intl.get('hzero.common.view.role').d('角色')}
                </span>
                <span className="hzero-user-dropdown-text-color">{currentRole.name || ''}</span>
              </span>
            }
          >
            {roleList.map((n) => (
              <Menu.Item
                key={n.id}
                className={classNames(styles['select-role-item'], 'hzero-user-submenu-item', {
                  'hzero-user-submenu-item-active': currentRole?.id === n.id,
                })}
              >
                <div
                  className={classNames(
                    styles['select-role-item-divider'],
                    'hzero-user-submenu-item-text'
                  )}
                >
                  {n.name}
                </div>
              </Menu.Item>
            ))}
          </Menu.SubMenu>
        )}
      </Menu>
    );
  }
}

export default connect(
  (state) => {
    const { user = {} } = state;
    return {
      roleList: user.roleList,
      currentRole: getCurrentRole(state),
    };
  },
  (dispatch) => ({
    // 更新当前角色(调接口)
    updateCurrentRole: (payload) =>
      dispatch({
        type: 'user/updateCurrentRole',
        payload,
      }),
    // 更新用户信息
    updateCurrentUser: (payload) =>
      dispatch({
        type: 'user/updateCurrentUser',
        payload,
      }),
    // 跳转到页面
    gotoTab: (location, state) => dispatch(routerRedux.push(location, state)),
  })
)(DefaultRoleSelect);
