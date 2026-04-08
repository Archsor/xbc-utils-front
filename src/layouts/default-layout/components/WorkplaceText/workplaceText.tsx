import React from 'react';
import { Link } from 'dva/router';
import { Tooltip } from 'choerodon-ui/pro';
import intl from 'utils/intl';
import { INDEX_ROUTE_PATH } from 'utils/config';
import styles from './index.less';

const NIconSvg = () => {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.5 2.9002H3.5C3.05817 2.9002 2.7 3.25837 2.7 3.7002V12.7002C2.7 13.142 3.05817 13.5002 3.5 13.5002H16.5C16.9418 13.5002 17.3 13.142 17.3 12.7002V3.7002C17.3 3.25837 16.9418 2.9002 16.5 2.9002ZM3.5 1.7002C2.39543 1.7002 1.5 2.59563 1.5 3.7002V12.7002C1.5 13.8048 2.39543 14.7002 3.5 14.7002H16.5C17.6046 14.7002 18.5 13.8048 18.5 12.7002V3.7002C18.5 2.59563 17.6046 1.7002 16.5 1.7002H3.5Z"
        fill="#fff"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.40002 17.5V14H10.6V17.5H9.40002Z"
        fill="#fff"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.40002 17.7006C5.40002 17.3692 5.66865 17.1006 6.00002 17.1006H14C14.3314 17.1006 14.6 17.3692 14.6 17.7006C14.6 18.032 14.3314 18.3006 14 18.3006H6.00002C5.66865 18.3006 5.40002 18.032 5.40002 17.7006Z"
        fill="#fff"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.4377 6.53925C14.6644 6.78099 14.6521 7.1607 14.4104 7.38733L12.3561 9.31321C11.7895 9.84443 10.9232 9.89198 10.3018 9.42595L8.90667 8.37961C8.76444 8.27294 8.56889 8.27294 8.42667 8.37961L6.36 9.92961C6.0949 10.1284 5.71882 10.0747 5.52 9.80961C5.32118 9.54451 5.3749 9.16843 5.64 8.96961L7.70667 7.41961C8.27556 6.99294 9.05778 6.99294 9.62667 7.41961L11.0218 8.46595C11.1771 8.58246 11.3937 8.57057 11.5354 8.43777L13.5896 6.51189C13.8314 6.28525 14.2111 6.2975 14.4377 6.53925Z"
        fill="#fff"
      />
    </svg>
  );
};
const Text = () => {
  return (
    <Tooltip title={intl.get('hzero.common.title.workspace').d('工作台')}>
      <div className={styles.workPlaceText}>
        <Link to={INDEX_ROUTE_PATH}>
          {/* <Icon type="gongzuotai" /> */}
          {/* <img src={goworkplaceImg} alt='' /> */}
          <NIconSvg />
        </Link>
      </div>
    </Tooltip>
  );
};

export default Text;
