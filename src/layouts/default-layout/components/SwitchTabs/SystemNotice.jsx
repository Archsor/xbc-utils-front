import React, { useEffect } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'dva';
import { Icon } from 'choerodon-ui';
import { Button } from 'choerodon-ui/pro';
import { ButtonColor } from 'choerodon-ui/pro/lib/button/enum';
import { Size } from 'choerodon-ui/lib/_util/enum';
import classNames from 'classnames';
import intl from 'utils/intl';
import { openTab } from 'utils/menuTab';
import TextScroll from 'components/TextScroll';
import { setSession } from 'utils/utils';
import gonggao from '@/assets/gonggao.svg';
import './SystemNotice.less';
import styles from './styles.less';

const SystemNotice = (props) => {
  const { className = '' } = props;
  const dispatch = useDispatch();
  const { topNotice = {}, showTopNotice } = useSelector(
    (state) => ({
      topNotice: state?.global?.topNotice,
      showTopNotice: state?.global?.showTopNotice,
    }),
    shallowEqual
  );

  const { tag = '', noticeList = [] } = topNotice;

  const handleCloseNotice = () => {
    setSession('hzero-system-notice-tag', tag);
    dispatch({
      type: 'global/updateState',
      payload: { showTopNotice: false },
    });
  };

  const handleDetail = (noticeId) => {
    openTab({
      title: 'hzero.common.title.userMessage',
      // key: `/hmsg/user-message/detail/announce/${noticeId}`,
      key: `/hmsg/user-message`,
      path: `/hmsg/user-message/detail/announce/${noticeId}`,
    });
  };

  useEffect(() => {
    setTimeout(() => {
      dispatch({
        type: 'global/fetchTopNotice',
      });
    }, 1000);
  }, []);

  let text;

  if (noticeList?.length === 1) {
    text = [
      <div className={styles['system-notice-oneOnly']}>
        <a
          // onClick={() => handleDetail(noticeList[0]?.noticeId)}
          className={styles['system-notice-link']}
        >
          {noticeList[0]?.noticeBody.replace(/<[^>]+>/g, '')}
        </a>
        <Button
          color={ButtonColor.primary}
          size={Size.small}
          onClick={() => handleDetail(noticeList[0]?.noticeId)}
          className={styles['system-notice-btn']}
        >
          {intl.get('hzero.common.link.about').d('了解详情')}
        </Button>
      </div>,
    ];
  } else if (noticeList?.length > 1) {
    text = noticeList.concat(noticeList).map((item) => {
      return (
        <a onClick={() => handleDetail(item?.noticeId)}>
          {item?.noticeBody.replace(/<[^>]+>/g, '')}
        </a>
      );
    });
  }

  if (!showTopNotice) {
    return null;
  }

  return (
    <div className={classNames('system-notice', className)}>
      <img className="system-notice-icon" src={gonggao} alt="" />
      <div className="system-notice-content">
        <TextScroll text={text} speed={50} singleData={noticeList?.length === 1} />
      </div>
      <Icon className="system-notice-close" type="close" onClick={handleCloseNotice} />
    </div>
  );
};

export default SystemNotice;
