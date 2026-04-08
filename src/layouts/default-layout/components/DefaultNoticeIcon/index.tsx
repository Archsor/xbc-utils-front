import React from 'react';
// @ts-ignore
import { Tooltip, Spin, Tabs, Button } from 'choerodon-ui/pro';
// @ts-ignore
import { Badge, Popover } from 'choerodon-ui';

import { connect } from 'dva';
// @ts-ignore
import { isEmpty, isEqual } from 'lodash';
// @ts-ignore
import monent from 'moment';
import classNames from 'classnames';
import { routerRedux } from 'dva/router';
// @ts-ignore
import { emptyMessageImg } from '@hzerojs_img';
import intl from '../../../../../utils/intl';
import { getResponse } from '../../../../../utils/utils';
import { timeZone2UTC } from '../../../../../utils/renderer';
import {
  allRead,
  deleteAll,
  queryNotices,
  queryAnnounces,
  queryImports,
  queryExports,
} from '../../../../../services/api/message';
// @ts-ignore
// import emptyMessageIcon from '../../../../../assets/empty-message.png';
import List from './NoticeList';
// @ts-ignore
import styles from './index.less';

const { TabPane } = Tabs;
const noCountOffset: [number, number] = [-2, 0];
const countLt10Offset: [number, number] = [18, 2];
const countGt10Offset: [number, number] = [18, 4];

const NIconSvg = ({ className }: any) => {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.82635 1.09961C6.00103 1.09961 2.89999 4.20065 2.89999 8.02597V9.21587C2.89999 10.3737 2.52446 11.5003 1.82975 12.4266L1.81289 12.4491C1.57159 12.7708 1.39705 13.1375 1.29951 13.5277C1.011 14.6817 1.88384 15.7996 3.07339 15.7996H6.90002C6.90024 17.5115 8.28807 18.8992 10 18.8992C11.712 18.8992 13.0998 17.5115 13.1 15.7996H16.9266C18.1161 15.7996 18.989 14.6817 18.7005 13.5277C18.6029 13.1375 18.4284 12.7708 18.1871 12.4491L18.1702 12.4266C17.4755 11.5003 17.1 10.3737 17.1 9.21587V8.02597C17.1 4.20065 13.999 1.09961 10.1736 1.09961H9.82635ZM11.9 15.7996H8.10002C8.10024 16.8488 8.95081 17.6992 10 17.6992C11.0492 17.6992 11.8998 16.8488 11.9 15.7996ZM4.09999 8.02597C4.09999 4.86339 6.66377 2.29961 9.82635 2.29961H10.1736C13.3362 2.29961 15.9 4.86339 15.9 8.02597V9.21587C15.9 10.6334 16.3597 12.0126 17.2102 13.1466L17.2271 13.1691C17.3724 13.3629 17.4776 13.5837 17.5363 13.8187C17.6355 14.2154 17.3355 14.5996 16.9266 14.5996H3.07339C2.66453 14.5996 2.36452 14.2154 2.46368 13.8187C2.52243 13.5837 2.62756 13.3629 2.77289 13.1691L2.78975 13.1466C3.64024 12.0126 4.09999 10.6334 4.09999 9.21587V8.02597Z"
        fill="#fff"
      />
    </svg>
  );
};

class DefaultNoticeIcon extends React.PureComponent<any, any> {
  static defaultProps = {
    emptyImage: emptyMessageImg,
  };

  state: any = {};

  constructor(props: any) {
    super(props);
    const { title } = props;
    this.state = {
      visible: false,
      currentTab: 'NOTICE', // 当前tab页
    };
    if (title) {
      this.state.tabType = title;
    }
  }

  componentDidMount() {
    const { fetchCount } = this.props;
    fetchCount();
  }

  componentDidUpdate(prevProps) {
    const countChanged = !isEqual(prevProps.count, this.props.count);
    if (countChanged && this.state.visible) {
      this.handleChangeTab(this.state.currentTab);
    }
  }

  render() {
    const { className, count, noticeIcon } = this.props;
    const noticeButtonClass = classNames({
      [className]: true && className,
      [styles.noticeButton]: true,
      [styles.hasCount]: count > 0,
    });
    let offset: [number, number] = noCountOffset;
    if (count > 9) {
      offset = countGt10Offset;
    } else if (count > 0) {
      offset = countLt10Offset;
    }
    const notificationBox = this.getNotificationBox();
    const { visible } = this.state;
    const bellIconClass = classNames(styles['notification-icon'], visible && styles['icon-active']);

    // const stroke = this.props.entryDetail?.entryCategory === 'NAVIGATE' ? 'none' : 'gray';

    let iconEle = noticeIcon || <NIconSvg className={bellIconClass} />;

    iconEle = (
      <Badge count={count} className={styles.badge} offset={offset}>
        {iconEle}
      </Badge>
    );

    if (this.props.entryDetail?.entryName) {
      iconEle = <Tooltip title={this.props.entryDetail.entryName}>{iconEle}</Tooltip>;
    }

    const trigger = <span className={noticeButtonClass}>{iconEle}</span>;
    if (!notificationBox) {
      return trigger;
    }
    return (
      <Popover
        placement="bottomRight"
        content={notificationBox}
        overlayClassName={styles.popover}
        trigger="click"
        arrowPointAtCenter
        onVisibleChange={this.handleNoticeVisibleChange}
        visible={visible}
      >
        {trigger}
      </Popover>
    );
  }

  /**
   * 点击查看更多跳转页面
   */
  handleNoticeList = (e: string) => {
    const { gotoTab } = this.props;
    if (location.pathname.startsWith('/pub')) {
      window.open(`/hmsg/user-message/list?tabKey=${e}`, '_blank');
    } else {
      gotoTab({ pathname: `/hmsg/user-message/list`, search: `?tabKey=${e}` });
    }
    this.setState({ visible: false });
  };

  /**
   * 点击查看更多跳转页面
   */
  handleNoticeItem = (e: any) => {
    e.preventDefault();
    this.setState({ visible: false });
  };

  /**
   * 点击每一行跳转到详情界面
   */
  handleItemClick = (
    item: {
      userMessageTypeCode?: string;
      userMessageId: string;
      id: string;
      customType: string;
      linkUrl?: string;
    },
    e
  ) => {
    const { gotoTab } = this.props;
    const getPathname = () => {
      let pathname = '';
      switch (item.userMessageTypeCode) {
        case 'NOTICE':
          pathname = `/hmsg/user-message/detail/notice/${item.id}`;
          break;
        case 'ANNOUNCE':
          pathname = `/hmsg/user-message/detail/announce/${item.id}`;
          break;
        case 'MSG':
          pathname = `/hmsg/user-message/detail/message/${item.id}`;
          break;
        default:
          // should throw error, unKnow message type,
          break;
      }
      return pathname;
    };

    const basePath = ((window as any).routerBase || process.env.BASE_PATH || '/').replace(
      /\/$/,
      ''
    );

    if (item.customType === 'APP') {
      let openUrl = item.linkUrl;
      if (openUrl?.startsWith('/')) {
        openUrl = `${basePath}${item.linkUrl}`;
      }
      if (item.linkUrl) {
        window.open(
          `${basePath}${item.linkUrl}${item.linkUrl?.includes('?') ? '&' : '?'}userMessageId=${
            item.userMessageId
          }`,
          '_blank'
        );
      } else {
        this.onClickAppDetail(e, item.id);
      }
    } else if (location.pathname.startsWith(`${basePath}/pub`)) {
      let pathname = getPathname();
      if (pathname?.startsWith('/')) {
        pathname = `${basePath}${pathname}`;
      }
      window.open(pathname, '_blank');
    } else {
      const pathname = getPathname();
      gotoTab({ pathname });
    }
    this.setState({ visible: false });
  };

  onClickAppDetail = (e, id) => {
    const { gotoTab } = this.props;
    const pathname = `/hmsg/user-message/detail/message/${id}`;
    if (location.pathname.startsWith('/pub')) {
      window.open(pathname, '_blank');
    } else {
      gotoTab({ pathname });
    }
    e.stopPropagation();
  };

  handleAnnounceItemClick = (item: { id: string }) => {
    const { gotoTab } = this.props;
    if (location.pathname.startsWith('/pub')) {
      window.open(`/hmsg/user-message/detail/announce/${item.id}`, '_blank');
    } else {
      gotoTab({ pathname: `/hmsg/user-message/detail/announce/${item.id}` });
    }
  };

  handleNoticeVisibleChange = (visible: boolean) => {
    this.setState({ visible });
    if (visible) {
      this.fetchNotices();
    }
  };

  // eslint-disable-next-line
  onTabChange = (tabType: string) => {
    this.setState({ tabType });
    this.props.onTabChange(tabType);
  };

  handleChangeTab = (type: string) => {
    this.setState({ currentTab: type });
    switch (type) {
      case 'NOTICE':
        this.fetchNotices();
        break;
      case 'ANNOUNCE':
        this.fetchAnnounces();
        break;
      case 'IMPORT':
        this.fetchImports();
        break;
      case 'EXPORT':
        this.fetchExports();
        break;
      default:
    }
  };

  /**
   * 清除全部消息
   */
  handleDeleteAll = async () => {
    await deleteAll();
    await this.fetchNotices();
  };

  /**
   * 获取公告数据
   */
  fetchAnnounces = () => {
    this.setState({
      fetchingAnnounces: true,
    });
    queryAnnounces({ previewCount: 3 })
      .then((res) => {
        const data = getResponse(res);
        this.setState({
          announces: data,
        });
      })
      .finally(() => {
        this.setState({
          fetchingAnnounces: false,
        });
      });
  };

  /**
   * 获取消息数据
   */
  fetchNotices = () => {
    this.setState({
      fetchingNotices: true,
    });
    queryNotices({ previewMessageCount: 3, readFlag: 0 })
      .then((res) => {
        const data = getResponse(res);
        this.setState({
          notices: data,
        });
      })
      .finally(() => {
        this.setState({
          fetchingNotices: false,
        });
      });
  };

  /**
   * 获取导入记录
   */
  fetchImports = () => {
    this.setState({
      fetchingImports: true,
    });
    queryImports({ previewCount: 3 })
      .then((res) => {
        const data = getResponse(res);
        this.setState({
          imports: data,
        });
      })
      .finally(() => {
        this.setState({
          fetchingImports: false,
        });
      });
  };

  /**
   * 获取导出记录
   */
  fetchExports = () => {
    this.setState({
      fetchingExports: true,
    });
    queryExports({ previewCount: 3 })
      .then((res) => {
        const data = getResponse(res);
        this.setState({
          exports: data,
        });
      })
      .finally(() => {
        this.setState({
          fetchingExports: false,
        });
      });
  };

  /**
   * 已读全部消息
   */
  handleAllRead = async () => {
    // const { allRead } = this.props;
    await allRead({ readAll: 1 });
    await this.fetchNotices();
  };

  getNotificationBox() {
    const { count, timeZone, ...childProps } = this.props;
    if (isEmpty(childProps)) {
      return null;
    }
    const { emptyImage } = childProps;
    const {
      currentTab,
      announces = [],
      notices = [],
      imports = [],
      exports = [],
      fetchingNotices = false,
      fetchingAnnounces = false,
      fetchingImports = false,
      fetchingExports = false,
    } = this.state;
    // TODO: 需要之后审查下为什么这里需要自己转化一下数据结构
    const newNotices =
      notices &&
      notices.map((item: any) => {
        const utc = timeZone2UTC(timeZone) || 8;
        return {
          id: item.userMessageId,
          key: `${item.userMessageTypeCode}_${item.userMessageId}`,
          title: item.subject,
          datetime: monent(`${item.creationDate}`).utcOffset(utc, true).fromNow(),
          userMessageTypeMeaning: item.userMessageTypeMeaning,
          userMessageTypeCode: item.userMessageTypeCode,
          customType: item.customType,
          customTypeMeaning: item.customTypeMeaning,
          linkUrl: item.linkUrl,
          linkName: item.linkName,
          userMessageId: item.userMessageId,
        };
      });

    const newAnnounces = Array.isArray(announces)
      ? announces.map((item) => {
          const utc = timeZone2UTC(timeZone) || 8;
          return {
            id: item.noticeId,
            key: `${item.receiverTypeCode}_${item.noticeId}`,
            title: item.title,
            datetime: monent(`${item.publishedDate}`).utcOffset(utc, true).fromNow(),
            userMessageTypeMeaning: item.receiverTypeMeaning,
            userMessageTypeCode: item.noticeTypeCode,
          };
        })
      : [];

    const newImports = Array.isArray(imports)
      ? imports.map((item) => {
          const utc = timeZone2UTC(timeZone) || 8;
          return {
            id: item.importTaskId,
            key: `${item.templateCode}_${item.importTaskId}`,
            title: item.fileName,
            datetime: monent(`${item.creationDate}`).utcOffset(utc, true).fromNow(),
            importStatus: item.status,
            importStatusMeaning: item.statusMeaning,
          };
        })
      : [];

    const newExports = Array.isArray(exports)
      ? exports.map((item) => {
          const utc = timeZone2UTC(timeZone) || 8;
          return {
            id: item.taskId,
            key: `${item.taskCode}_${item.taskId}`,
            title: item.taskName,
            datetime: monent(`${item.creationDate}`).utcOffset(utc, true).fromNow(),
            exportStatus: item.state,
            exportStatusMeaning: item.stateMeaning,
          };
        })
      : [];

    const panes = (
      <List
        data={newNotices}
        onClick={(item, e) => this.handleItemClick(item, e)}
        onClickAppDetail={this.onClickAppDetail}
        emptyImage={emptyImage}
        contentItemAction={this.handleNoticeItem}
        contentTitleAction={
          <a onClick={() => this.handleNoticeList('message')}>
            {intl.get('hzero.common.basicLayout.gotoUserMessage').d('进入消息中心')}
          </a>
        }
      />
    );

    const announcePanes = (
      <List
        data={newAnnounces}
        onClick={this.handleAnnounceItemClick}
        emptyImage={emptyImage}
        contentItemAction={this.handleNoticeItem}
        contentTitleAction={
          <a onClick={() => this.handleNoticeList('announce')}>
            {intl.get('hzero.common.basicLayout.gotoUserMessage').d('进入消息中心')}
          </a>
        }
      />
    );

    const importPanes = (
      <List
        data={newImports}
        emptyImage={emptyImage}
        contentItemAction={() => {}}
        contentTitleAction={
          <a onClick={() => this.handleNoticeList('importHistory')}>
            {intl.get('hzero.common.basicLayout.gotoUserMessage').d('进入消息中心')}
          </a>
        }
      />
    );

    const exportPanes = (
      <List
        data={newExports}
        // 以下为item的内容
        emptyImage={emptyImage}
        contentItemAction={() => {}}
        contentTitleAction={
          <a onClick={() => this.handleNoticeList('exportHistory')}>
            {intl.get('hzero.common.basicLayout.gotoUserMessage').d('进入消息中心')}
          </a>
        }
      />
    );

    const operations = (
      <div className={styles['icon-btns']}>
        <Tooltip
          // theme="dark"
          placement="top"
          autoAdjustOverflow={false}
          title={intl.get('hzero.common.basicLayout.option.allRead').d('全部已读')}
        >
          <Button icon="email-o" className={styles['icon-button']} onClick={this.handleAllRead} />
        </Tooltip>
        <Tooltip
          // theme="dark"
          placement="top"
          autoAdjustOverflow={false}
          title={intl.get('hzero.common.basicLayout.option.deleteAll').d('全部清除')}
        >
          <Button
            icon="delete_black-o"
            className={styles['icon-button']}
            onClick={this.handleDeleteAll}
          />
        </Tooltip>
      </div>
    );

    return (
      <Tabs
        defaultActiveKey="NOTICE"
        animated={false}
        onChange={this.handleChangeTab}
        tabBarExtraContent={currentTab === 'NOTICE' ? operations : ''}
        className={styles['layout-tabs']}
      >
        <TabPane
          tab={
            <Badge className={styles.badge} count={count}>
              {' '}
              {intl.get('hzero.common.view.title.tabNotice').d('消息')}
            </Badge>
          }
          key="NOTICE"
        >
          <Spin spinning={fetchingNotices} delay={0}>
            {fetchingNotices ? <div style={{ height: '258px' }} /> : panes}
          </Spin>
        </TabPane>
        <TabPane
          tab={
            <Badge className={styles.badge}>
              {intl.get('hzero.common.view.title.tabAnnounce').d('公告')}
            </Badge>
          }
          key="ANNOUNCE"
        >
          <Spin spinning={fetchingAnnounces} delay={0}>
            {fetchingAnnounces ? <div style={{ height: '258px' }} /> : announcePanes}
          </Spin>
        </TabPane>
        <TabPane
          tab={
            <Badge className={styles.badge}>
              {intl.get('hzero.common.view.title.tabImport').d('导入记录')}
            </Badge>
          }
          key="IMPORT"
        >
          <Spin spinning={fetchingImports} delay={0}>
            {fetchingImports ? <div style={{ height: '258px' }} /> : importPanes}
          </Spin>
        </TabPane>
        <TabPane
          tab={
            <Badge className={styles.badge}>
              {intl.get('hzero.common.view.title.tabExport').d('导出记录')}
            </Badge>
          }
          key="EXPORT"
        >
          <Spin spinning={fetchingExports} delay={0}>
            {fetchingExports ? <div style={{ height: '258px' }} /> : exportPanes}
          </Spin>
        </TabPane>
      </Tabs>
    );
  }
}

export default connect(
  ({ global, user = {} }: any) => ({
    count: global.count,
    timeZone: user.currentUser.timeZone,
  }),
  (dispatch) => ({
    // 跳转到页面
    gotoTab: (location: any, state: any) => dispatch(routerRedux.push(location, state)),
    // 获取消息数量
    fetchCount: () =>
      dispatch({
        type: 'global/fetchCount',
      }),
  })
)(DefaultNoticeIcon);
