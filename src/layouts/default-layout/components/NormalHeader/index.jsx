/**
 * NormalHeader
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019/8/27
 * @copyright 2019 © HAND
 */

import React, { Component } from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { Link } from 'dva/router';
import { Icon } from 'choerodon-ui';
import { kebabCase } from 'lodash';
import { hzeroDefaultFaviconImg } from '@hzerojs_img';
import Toolbar from './Toolbar';
// import defaultLogo from '../../../../../assets/hzero-default-favicon.png';

import { INDEX_ROUTE_PATH } from '../../../../../utils/config';
import { TextTooltip } from '../../../../../utils/renderer';
import { getRedirectUrl } from '../../../../../services/api/file';

function getClassName(...paths) {
  return kebabCase(['hzero-left-side-callout-layout', ...paths].join('-'));
}
function getDefaultHeaderClassName(...paths) {
  return getClassName('header', ...paths);
}

class NormalHeader extends Component {
  // eslint-disable-next-line react/static-property-placement
  static propTypes = {
    getClassName: PropTypes.func,
    logo: PropTypes.string,
    title: PropTypes.string,
    collapsed: PropTypes.bool.isRequired,
  };

  // eslint-disable-next-line react/static-property-placement
  static defaultProps = {
    getClassName: getDefaultHeaderClassName,
    logo: undefined,
    title: undefined,
  };

  // eslint-disable-next-line react/state-in-constructor
  state = {
    newLogo: hzeroDefaultFaviconImg,
    logoWidth: undefined,
    // logoHeight: '20px',
  };

  componentDidMount() {
    // 由于是再个人中心数据加载完成后再加载的数据, 所以需要先设置 头像
    const { logo } = this.props;

    if (typeof logo === 'string' && (logo.startsWith('http') || logo.startsWith('data:'))) {
      const logoImg = new Image();
      logoImg.onerror = logo;
      logoImg.src = logo;
      logoImg.onload = () => {
        this.setState({
          logoWidth: `${logoImg.width / (logoImg.height / 20)}px`,
        });
      };
      this.setState({
        newLogo: logo,
      });
    }
  }

  renderIcon(icon) {
    const { getClassName: getHeaderClassName, title } = this.props;
    const { newLogo, logoWidth } = this.state;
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
  }

  render() {
    const {
      getClassName: getHeaderClassName,
      logo,
      favicon,
      title,
      collapsed,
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
    } = this.props;

    return (
      <div className={getHeaderClassName('container')}>
        <div className={getHeaderClassName('left')}>
          <div
            className={classNames(getHeaderClassName('logo'), {
              [getHeaderClassName('logo-collapsed')]: collapsed,
              [getHeaderClassName('logo-notitle')]: !title,
            })}
          >
            <Link to={INDEX_ROUTE_PATH}>
              <div hidden={collapsed} style={{ display: 'flex' }}>
                {this.renderIcon(logo)}
                <TextTooltip
                  itemProps={{
                    className: getHeaderClassName('title'),
                  }}
                  title={title}
                  ele="h1"
                >
                  {title}
                </TextTooltip>
              </div>
              <img
                hidden={!collapsed}
                src={favicon && getRedirectUrl(favicon)}
                alt=""
                className={getHeaderClassName('logo', 'icon-img')}
              />
            </Link>
          </div>
        </div>
        <div style={{ flex: 1 }} className="headerCenterDiv" />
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
            // querySupportLanguage={querySupportLanguage}
            logout={logout}
            roleList={roleList}
            getClassName={getHeaderClassName}
            entryList={entryList}
            menuLayout="leftSideCallout"
          />
        </div>
      </div>
    );
  }
}

export default NormalHeader;
