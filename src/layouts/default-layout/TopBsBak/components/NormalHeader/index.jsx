/**
 * NormalHeader
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019/8/27
 * @copyright 2019 © HAND
 */

import React, { useCallback, useEffect, useState, useContext } from 'react';
import { Link } from 'dva/router';
import { hzeroDefaultFaviconImg } from '@hzerojs_img';
import { Icon } from 'choerodon-ui';
import { shallowEqual, useSelector } from 'dva';
import Toolbar from '../Toolbar';

import { defaultGetClassName as getClassName } from '../../utils';
import { INDEX_ROUTE_PATH } from 'utils/config';
import { TextTooltip } from 'utils/renderer';
import MainMenu from '../../TopMenu/MainMenu';
import MenuProvider from '../../TopMenu/MenuProvider';
import MenuConsumer from '../../TopMenu/MenuConsumer';
import { MenuContext } from '../../Menus/utils';
// import { getStyle } from './utils';
import { getRedirectUrl } from 'services/api/file';

function getStyle(suffix) {
  return `hzero-${suffix}`;
}
function getDefaultHeaderClassName(...paths) {
  return getClassName('header', ...paths);
}

const NormalHeader = (props) => {
  const {
    getClassName: getHeaderClassName = getDefaultHeaderClassName,
    logo,
    title,
    dispatch,
    currentUser,
    fetchRoleList,
    hierarchicalSelectList,
    isModal,
    isSelect,
    fetchDataHierarchiesList,
    logout,
    roleList,
    entryList,
  } = props;
  const [newLogo, setNewLogo] = useState(hzeroDefaultFaviconImg);
  const [logoWidth, setLogoWidth] = useState(undefined);

  useEffect(() => {
    if (typeof logo === 'string' && (logo.startsWith('http') || logo.startsWith('data:'))) {
      const logoImg = new Image();
      logoImg.onerror = logo;
      logoImg.src = logo;
      logoImg.onload = () => {
        setLogoWidth(`${logoImg.width / (logoImg.height / 20)}px`);
      };
      setNewLogo(logo);
    }
  }, []);
  const renderIcon = (icon) => {
    if (typeof icon === 'string' && (icon.startsWith('http') || icon.startsWith('data:'))) {
      return (
        <img
          src={newLogo && getRedirectUrl(newLogo)}
          alt=""
          style={title ? { width: logoWidth, maxHeight: 20 } : {}}
          className={getHeaderClassName('logo', 'icon-img')}
        />
      );
    }
    if (typeof icon === 'string') {
      return <Icon type={icon} className={getHeaderClassName('logo', 'icon-icon')} />;
    }
    return icon;
  };
  const { handlePlaneMenuTrigger } = useContext(MenuContext);
  const multiTabFlag = useSelector(
    (state) =>
      state?.user?.currentUser?.userThemeConfig?.multiTabFlag === undefined
        ? 1
        : state?.user?.currentUser?.userThemeConfig?.multiTabFlag,
    shallowEqual
  );
  const handleTabClick = useCallback(() => {
    handlePlaneMenuTrigger();
  }, [handlePlaneMenuTrigger]);
  return (
    <div className={getHeaderClassName('container')}>
      <div className={getHeaderClassName('left')}>
        {!multiTabFlag ? (
          <span className={getHeaderClassName('left-gengduo')} onClick={handleTabClick}>
            <Icon type="gengduo" />
          </span>
        ) : null}
        <div className={getHeaderClassName('logo')}>
          <Link to={INDEX_ROUTE_PATH}>
            {renderIcon(logo)}
            <TextTooltip
              itemProps={{
                className: getHeaderClassName('title'),
              }}
              title={title}
              ele="h1"
            >
              {title}
            </TextTooltip>
          </Link>
        </div>
      </div>
      <div className={getStyle('header-content')}>
        <MenuConsumer>
          <MainMenu
            extraRight={
              <div className={getStyle('header-right')}>
              </div>
            }
          />
        </MenuConsumer>
      </div>
      <div className={getHeaderClassName('right')}>
        <Toolbar
          dispatch={dispatch}
          logo={logo}
          title={title}
          realName={currentUser.realName}
          roleName={currentUser.currentRoleName}
          userAvatar={currentUser.imageUrl}
          dataHierarchyFlag={currentUser.dataHierarchyFlag}
          fetchRoleList={fetchRoleList}
          hierarchicalSelectList={hierarchicalSelectList}
          isModal={isModal}
          isSelect={isSelect}
          fetchDataHierarchiesList={fetchDataHierarchiesList}
          logout={logout}
          roleList={roleList}
          getClassName={getHeaderClassName}
          entryList={entryList}
          menuLayout="leftSideCallout"
        />
      </div>
    </div>
  );
};
export default NormalHeader;
