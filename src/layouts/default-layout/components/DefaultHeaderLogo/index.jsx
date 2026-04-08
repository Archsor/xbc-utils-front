/**
 * Logo
 * @date 2019-02-28
 * @author WY yang.wang06@hand-china.com
 * @copyright ® HAND 2019
 */

import React from 'react';
import { Icon } from 'choerodon-ui';
import classNames from 'classnames';
import { Link } from 'dva/router';
import { hzeroDefaultFaviconImg } from '@hzerojs_img';
// import defaultLogo from '../../../../../assets/hzero-default-favicon.png';
import { INDEX_ROUTE_PATH } from 'utils/config';
import { TextTooltip } from 'utils/renderer';
import { getRedirectUrl } from 'services/api/file';

/**
 * @param {string} logo - logo
 * @param {boolean} collapsed - 是否需要缩放
 * @param {string} - title 标题
 * @param {object} styles - 传进来的样式 需要包含 logo, logo title, logo icon-img, logo icon-icon
 */
class DefaultHeaderLogo extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      newLogo: hzeroDefaultFaviconImg,
      logoWidth: undefined,
    };
  }

  componentDidMount() {
    const { logo = hzeroDefaultFaviconImg } = this.props;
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

  render() {
    const { logo = hzeroDefaultFaviconImg, collapsed, favicon, title, styles = {} } = this.props;
    const logoClassNames = [styles.logo];
    if (collapsed) {
      logoClassNames.push(styles.collapsed);
      logoClassNames.push('hzero-header-logo-collapsed');
    }
    if (!title) {
      logoClassNames.push('hzero-header-logo-notitle');
    }
    return (
      <div className={logoClassNames.join(' ')}>
        <Link to={INDEX_ROUTE_PATH}>
          <div hidden={collapsed} style={{ display: 'flex' }}>
            {this.renderIcon(logo)}
            <TextTooltip
              itemProps={{
                className: styles.title,
              }}
              title={title}
              ele="h1"
            >
              {title}
            </TextTooltip>
          </div>
          <img hidden={!collapsed} src={favicon && getRedirectUrl(favicon)} alt="" className={styles['icon-img']} />
        </Link>
      </div>
    );
  }

  renderIcon(icon) {
    const { styles = {}, title } = this.props;
    const { newLogo, logoWidth } = this.state;
    if (typeof icon === 'string' && (icon.startsWith('http') || icon.startsWith('data:'))) {
      return (
        <img
          src={newLogo && getRedirectUrl(newLogo)}
          alt=""
          style={title ? { width: logoWidth, maxHeight: 20 } : {}}
          className={classNames(styles['icon-img'], {
            [styles['logo-notitle']]: !title,
          })}
        />
      );
    }
    if (typeof icon === 'string') {
      return <Icon type={icon} className={styles['icon-icon']} />;
    }
    return icon;
  }
}

export default DefaultHeaderLogo;
