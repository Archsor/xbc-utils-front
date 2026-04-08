import React from 'react';
import { Icon } from 'choerodon-ui/pro';
import classNames from 'classnames';
import { useHistory } from 'dva';
import { openTab } from '../SwitchTabs/utils';
import { intl } from '../../../../../utils/intl/intl';
import styles from './index.less';

const UserInfoItem = () => {
  const history = useHistory();

  return (
    <span
      className={styles['user-center']}
      onClick={(e) => {
        e.preventDefault();
        if (history.location.pathname.startsWith('/pub/')) {
          history.push({
            pathname: '/pub/hiam/user/info',
            state: {
              backPath: history.location.pathname,
            },
          });
        } else {
          openTab({
            title: 'hzero.common.title.userInfo',
            key: '/hiam/user',
            path: '/hiam/user/info',
            icon: 'user',
            closable: true,
          });
        }
      }}
    >
      <Icon
        type="person-o"
        style={{ marginRight: '4px' }}
        className="hzero-user-dropdown-label-color"
      />
      <span className={classNames(styles['user-center-text'], 'hzero-user-dropdown-label-color')}>
        {intl.get('hzero.common.basicLayout.userInfo').d('个人中心')}
      </span>
      <Icon type="tiaozhuan" className="hzero-user-dropdown-text-color" />
    </span>
  );
};

export default UserInfoItem;
