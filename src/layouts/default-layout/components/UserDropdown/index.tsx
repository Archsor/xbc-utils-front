import React, { useEffect, useMemo, useState } from 'react';
import { withRouter, routerRedux } from 'dva/router';
import { Icon, Dropdown, Menu } from 'choerodon-ui/pro';
import { Avatar } from 'choerodon-ui';
import { isArray } from 'lodash';
import { connect } from 'dva';
import { logoUsercenterDefaultImg } from '@hzerojs_img';
import classNames from 'classnames';

import { getCurrentOrganizationId, isTenantRoleLevel } from 'utils/utils';

// import DefaultTenantSelect from '../DefaultTenantSelect';

// import DefaultDataHierarchiesSelect from '../../components/NewDataHierarchiesSelect';
// import DefaultDataHierarchies from '../../components/NewDataHierarchies';
import { getUserDropdownItems } from '../../../hooks';
import { getAvatarBgBaseName } from '../utils';
import { getRedirectUrl } from 'services/api/file';
import styles from './index.less';

const UserDropdown = (props: any) => {
  const { currentUser, roleList = [], isModal, isSelect, dispatch, userDropdownExtra } = props;

  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [userAvatar, setUserAvatar] = useState(logoUsercenterDefaultImg);

  const items = useMemo(() => {
    let _items = getUserDropdownItems().filter((item) => {
      if (item.key === 'language' && userDropdownExtra?.length === 0) {
        return false;
      }
      // if (item.key === 'role' && roleList.length === 0) {
      //   return false;
      // }
      if (item.key === 'dataH') {
        if (!(currentUser.dataHierarchyFlag && isModal && isTenantRoleLevel())) {
          return false;
        }
      }
      if (item.key === 'logout') {
        if (currentUser.additionInfo?.closeLogoutFlag) {
          return false;
        }
      }
      if (item.key === 'dataHSubItem') {
        if (!(currentUser.dataHierarchyFlag && isSelect && isTenantRoleLevel())) {
          return false;
        }
      }
      return true;
      // return !((item.key === 'role' && roleList.length === 0) || item.key === 'logout' || item.key === "language" && userDropdownExtra?.length === 0);
    });
    // const itemsBottom = getUserDropdownItems().filter((item) => {
    //   return item.key === 'logout';
    // });
    // let _items = [
    //   ...itemsTop,
    //   currentUser.dataHierarchyFlag &&
    //   isModal &&
    //   isTenantRoleLevel() && {
    //     key: 'data',
    //     ele: <DefaultDataHierarchies />,
    //   },
    //   currentUser.dataHierarchyFlag &&
    //   isSelect &&
    //   isTenantRoleLevel() &&
    //   hierarchicalSelectList.length && {
    //     type: 'subItem',
    //     ele: hierarchicalSelectList.map((item) => {
    //       return (
    //         <DefaultDataHierarchiesSelect
    //           key={item.dataHierarchyCode}
    //           dataHierarchyCode={item.dataHierarchyCode}
    //         />
    //       );
    //     }),
    //   },
    //   ...itemsBottom,
    // ].filter(Boolean);

    _items = _items.map((item, index) => {
      if (index < _items.length - 1) {
        return [item];
      }
      return item;
    });
    return _items;
  }, [roleList, isSelect, userDropdownExtra]);

  // items = items.map((item, index) => {
  //   if (index < items.length - 1) {
  //     return [item];
  //   }
  //   return item;
  // });

  const userDisplayName = currentUser.realName || currentUser.currentRoleName || '';
  const isShowAvatar = currentUser.imageUrl || userDisplayName.length <= 0;
  const avatarBg = useMemo(() => getAvatarBgBaseName(userDisplayName), [userDisplayName]);

  useEffect(() => {
    // 由于是在个人中心数据加载完成后再加载的数据, 所以需要先设置 头像
    const { imageUrl: avatar } = currentUser;
    if (avatar) {
      const img = new Image();
      img.onload = updateUserAvatar;
      img.onerror = setDefaultUserAvatar;
      img.src = avatar;
    }
    dispatch({
      type: 'user/fetchRoleList',
      payload: { organizationId: getCurrentOrganizationId() },
    });
  }, []);

  useEffect(() => {
    if (currentUser.imageUrl) {
      const img = new Image();
      img.onload = updateUserAvatar;
      img.onerror = setDefaultUserAvatar;
      img.src = currentUser.imageUrl;
    }
  }, [currentUser.imageUrl]);

  const updateUserAvatar = () => {
    const nextUserAvatar = currentUser && currentUser.imageUrl;
    setUserAvatar(nextUserAvatar);
  };

  const setDefaultUserAvatar = () => {
    setUserAvatar(logoUsercenterDefaultImg);
  };

  const handleMenuClick = ({ key }) => {
    if (key === 'triggerError') {
      props.dispatch(routerRedux.push('/exception/trigger'));
      return;
    }

    if (key !== 'role') {
      setDropdownVisible(false);
    }
  };

  const handleVisibleChange = (flag) => {
    setDropdownVisible(flag);
  };

  const renderOverlay = (menuItems) => {
    if (!menuItems) {
      return null;
    }
    const renderMenu = menuItems.map((menuItem) => {
      if (isArray(menuItem)) {
        return [...renderOverlay(menuItem)];
      } else if (menuItem.children && menuItem.type !== 'subItem') {
        return (
          <Menu.SubMenu title={menuItem.title} key={menuItem.key}>
            {renderOverlay(menuItem.children)}
          </Menu.SubMenu>
        );
        // 在原有菜单的基础上加入子菜单的交互形式
      } else if (!menuItem.ele) {
        return null;
      } else if (menuItem.ele && menuItem.type === 'subItem') {
        return menuItem.ele;
      } else {
        return <Menu.Item key={menuItem.key}>{menuItem.ele}</Menu.Item>;
      }
    });
    return renderMenu;
  };

  const dropdownMenu = (
    <Menu
      className={classNames(styles.menu, 'hzero-header-user-menu')}
      selectedKeys={[]}
      onClick={handleMenuClick}
    >
      {renderOverlay(items)}
    </Menu>
  );
  return (
    <Dropdown
      overlay={dropdownMenu}
      // @ts-ignore
      trigger={['click']}
      onVisibleChange={handleVisibleChange}
      visible={dropdownVisible}
      popupClassName={classNames(styles['user-dropdown'], {
        [styles['user-dropdown-nodataHierarchyModal']]: !(
          currentUser.dataHierarchyFlag &&
          isModal &&
          isTenantRoleLevel()
        ),
        [styles['user-dropdown-noLanguage']]: !userDropdownExtra?.length,
      })}
    >
      <span
        className={
          dropdownVisible
            ? `${styles.action} ${styles['dropdown-open']} ${styles.account}`
            : `${styles.action} ${styles.account}`
        }
      >
        <Avatar
          className={styles.avatar}
          src={isShowAvatar ? userAvatar && getRedirectUrl(userAvatar) : undefined}
          style={!isShowAvatar ? { background: avatarBg } : undefined}
          // eslint-disable-next-line react/no-children-prop
          children={!isShowAvatar ? userDisplayName.substring(0, 1) : undefined}
        />
        <span className={styles.name}>
          <span>{currentUser.realName || currentUser.currentRoleName || ''}</span>{' '}
          <Icon type="keyboard_arrow_down" />
        </span>
      </span>
    </Dropdown>
  );
};

export default withRouter(
  connect(({ user = {} }: any) => ({
    currentUser: user.currentUser,
    roleList: user.roleList,
    hierarchicalSelectList: user.hierarchicalSelectList, // 数据层级下拉框列表
    isModal: user.isModal, // 是否显示模态框形式数据层级配置
    isSelect: user.isSelect, // 是否显示下拉框形式数据层级配置
  }))(UserDropdown)
);
