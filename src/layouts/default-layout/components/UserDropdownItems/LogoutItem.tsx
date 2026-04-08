import React from 'react';
import { Icon } from 'choerodon-ui';
import classNames from 'classnames';
import { useDispatch } from 'dva';
import { intl } from '../../../../../utils/intl/intl';
import styles from './index.less';

const LogoutItem = () => {
  const dispatch = useDispatch();
  const handleClick = () => {
    dispatch({
      type: 'login/logout',
    });
  };
  return (
    <div onClick={handleClick} className={styles.logout}>
      <span className="hzero-user-dropdown-label-color">
        {intl.get('hzero.common.message.loginOut').d('退出登录')}
      </span>
      <Icon type="tuichu" className={classNames('logout-icon', 'hzero-user-dropdown-text-color')} />
    </div>
  );
};

export default LogoutItem;
