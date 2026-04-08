/**
 * 监听 access_token 变化 来判断是否需要 刷新页面
 */

import React from 'react';

import { getAccessToken, NEW_ACCESS_TOKEN } from 'utils/utils';
import { getEnvConfig } from 'utils/iocUtils';

class DefaultListenAccessToken extends React.Component {
  componentDidMount() {
    // eslint-disable-next-line
    window.accessToken = window.accessToken || getAccessToken();
    // this.refreshTimer = setInterval(() => {
    //   const accessToken = getAccessToken('access_token');
    //   // const refreshToken = getRefreshToken('refresh_token');
    //   const windowToken = window.accessToken;
    //   // const windowRefreshToken = window.refreshToken;
    //   if (accessToken && windowToken && windowToken !== accessToken) {
    //     window.location.reload();
    //   }
    // }, 3000);
    if (document.attachEvent) {
      document.attachEvent('onstorage', this.onStorage);
    } else {
      window.addEventListener('storage', this.onStorage);
    }
  }

  componentWillUnmount() {
    if (document.attachEvent) {
      document.detachEvent('onstorage', this.onStorage);
    } else {
      window.removeEventListener('storage', this.onStorage);
    }
  }

  onStorage(key) {
    const { ACCESS_TOKEN_NAME } = getEnvConfig();
    const accessToken = getAccessToken();
    if (
      key?.key === (ACCESS_TOKEN_NAME || NEW_ACCESS_TOKEN) &&
      window.accessToken &&
      accessToken &&
      accessToken !== window.accessToken
    ) {
      window._access_token = key.newValue;
      window.location.reload();
    }
  }

  render() {
    return null;
  }
}

export default DefaultListenAccessToken;
