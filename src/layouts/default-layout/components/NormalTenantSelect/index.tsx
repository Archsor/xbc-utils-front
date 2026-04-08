/**
 * NormalTenantSelect
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019/8/27
 * @copyright 2019 © HAND
 */

import React, { Component } from 'react';
import { connect } from 'dva';
import { getConfig } from 'hzero-boot';
import { Popover, Icon, Alert } from 'choerodon-ui';
import { Table, DataSet } from 'choerodon-ui/pro';
import { open } from 'choerodon-ui/pro/lib/modal-container/ModalContainer';
import { isUndefined } from 'lodash';
import { Bind } from 'lodash-decorators';
import classNames from 'classnames';
import { FieldType } from 'choerodon-ui/pro/lib/data-set/enum';
import { ColumnProps } from 'choerodon-ui/pro/lib/table/Column';
import { cleanMenuTabs, getTabsAction } from 'utils/menuTab';

import intl from '../../../../../utils/intl';
import notification from '../../../../../utils/notification';
import formatterCollections from '../../../../../utils/intl/formatterCollections';
// import { cleanMenuTabs } from '../../../../../utils/menuTab';
import { getCurrentTenantId, getCurrentTenant } from '../../../../../utils/utils';

import RecordCheckbox from './RecordCheckbox';
import './index.less';
// import { storeHistory } from '../DefaultHeaderSearch/utils';

class NormalTenantSelect extends Component<any> {
  /**
   * constructor - constructor方法
   * 组件构造函数
   */
  ds: DataSet;

  constructor(props) {
    super(props);
    this.state = {
      // // eslint-disable-next-line react/no-unused-state
      // modalVisible: false,
      tenantId: getCurrentTenantId(),
      selectTenant: (getCurrentTenant() || {}).tenantName || '',
      currentTenantName: '',
      // // eslint-disable-next-line react/no-unused-state
      // tenantList: [],
      popVisible: false,
      allTenantList: [], // 存储完整租户列表
    };

    this.ds = new DataSet({
      primaryKey: 'tenantId',
      autoQuery: false,
      selection: false,
      strictPageSize: false,
      fields: [
        {
          name: 'tenantName',
          type: FieldType.string,
          label: intl.get('hzero.common.model.common.tenantName').d('租户名称'),
        },
        {
          name: 'tenantNum',
          type: FieldType.string,
          label: intl.get('hzero.common.model.common.tenantCode').d('租户编码'),
        },
        {
          name: 'tenantId',
          type: FieldType.number,
        },
        {
          name: 'defaultTenantId',
          type: FieldType.number,
          label: intl.get('hzero.common.view.tenantSelect.defaultTenant').d('默认租户'),
        },
      ],
      data: [],
    });
  }

  componentDidMount() {
    // 组件初始化时请求完整租户列表
    this.fetchAllTenantList();
  }

  /**
   * 获取完整租户列表
   */
  @Bind()
  fetchAllTenantList(callback?: Function) {
    const { dispatch } = this.props as any;
    dispatch({
      type: 'user/fetchTenantList',
      payload: { accessOrder: 1 },
    }).then((res) => {
      this.setState({ allTenantList: res || [] });
      if (callback) {
        callback(res || []);
      }
    });
  }

  /**
   * 获取过滤后的最近访问租户列表
   */
  @Bind()
  getFilteredRecentTenants() {
    const { recentAccessTenantList = [] } = this.props as any;
    const { allTenantList } = this.state as any;

    if (!allTenantList.length) {
      return [];
    }

    const allTenantIdSet = new Set(allTenantList.map((item) => item.tenantId));
    return recentAccessTenantList.filter((item) => allTenantIdSet.has(item.tenantId));
  }

  /**
   * @function handleSelectTenant - 选择租户
   * @param {object} record - 选择的租户行数据
   * @param {string} record.tenantId - 租户ID
   * @param {string} record.tenantName - 租户名称
   * @param {string} record.tenantNum - 租户编码
   */
  @Bind()
  handleSelectTenant(record, isRecord) {
    const { dispatch } = this.props as any;
    this.setState({
      selectTenant: isRecord ? record?.get('tenantName') : record.tenantName,
    });
    // warn 清空 tabs 信息
    // cleanMenuTabs();
    // 缓存当前用户的租户
    const tenantId = isRecord ? record?.get('tenantId') : record.tenantId;
    dispatch({
      type: 'user/updateCurrentTenant',
      payload: {
        tenantId,
      },
    }).then(() => {
      let configureParams = getConfig('configureParams');

      if (typeof configureParams === 'function') {
        configureParams = configureParams();
      }

      if (configureParams.roleChangeCleanMenuTabs !== 'none') {
        if (configureParams.roleChangeRedirectWorkplace !== 'none') {
          cleanMenuTabs();
        } else {
          const hzeroRouteTabsApi = getTabsAction();
          hzeroRouteTabsApi?.handleRemoveOthers();
        }
      }
      // storeHistory([]);
      // cleanMenuTabs();
      // 成功 刷新页面
      window.location.reload();
    });
  }

  /**
   * 修改默认租户
   */
  @Bind()
  handleChangeDefaultTenant(record) {
    // 如果已经设置了 默认租户 则 不能切换
    const payload = {} as any;
    if (isUndefined(record?.get('defaultTenantId'))) {
      payload.tenantId = record?.get('tenantId');
    }
    const { dispatch } = this.props as any;
    dispatch({
      type: 'user/updateDefaultTenant',
      payload,
    }).then(() => {
      (notification as any).success();
      this.fetchAllTenantList((res) => {
        this.ds.loadData(res || []);
      });
    });
  }

  @Bind()
  handleTenantChange(tenantSelect) {
    const filteredRecentTenants = this.getFilteredRecentTenants();
    const record = filteredRecentTenants.find((item) => item.tenantId === tenantSelect) || {};

    if (record && tenantSelect !== 'see-all-tenant') {
      this.clickOption(record);
      this.setState({ currentTenantName: record.tenantName });
    } else {
      this.showModal();
      this.setState({ popVisible: false });
    }
  }

  /**
   * 选择器的点击事件
   * @param {object} record - 选择的租户行数据
   */
  @Bind()
  clickOption(record) {
    const { tenantId } = this.state as any;
    if (record.tenantId !== tenantId) {
      // 点击行和当前租户id不同才执行
      this.handleSelectTenant(record, false);
    }
  }

  @Bind()
  getColumns() {
    const { tenantId } = this.state as any;
    // const { tenantList = [] } = this.props;
    const columns = [
      {
        name: 'tenantName',
        renderer: ({ text, record }) => {
          return (
            <div className="tenant">
              {record?.get('tenantId') === tenantId && <div className="tenant-select-wrapper" />}
              <a onClick={() => this.handleSelectTenant(record, true)}>
                {text}
                {record?.get('tenantId') === tenantId &&
                  `(${intl.get('hzero.common.current').d('当前')})`}
              </a>
            </div>
          );
        },
      },
      {
        name: 'tenantNum',
        width: 180,
      },
      {
        name: 'defaultTenantId',
        width: 90,
        renderer: ({ record }) => {
          return (
            <RecordCheckbox
              record={record}
              onClick={this.handleChangeDefaultTenant}
              checked={!isUndefined(record?.get('defaultTenantId'))}
            />
          );
        },
      },
    ];
    return columns;
  }

  getTable = () => {
    const columns = this.getColumns() as ColumnProps[];

    return (
      <>
        <Alert
          message={intl
            .get('hzero.common.view.tenantSelectAlert')
            .d('选择租户：双击任意行或单击租户名称')}
          showIcon
        />
        <Table
          key="tenantId"
          pagination={false}
          dataSet={this.ds}
          highLightRow={false}
          // loading={allLoading}
          columns={columns}
          onRow={({ record }) => {
            return {
              onDoubleClick: () => this.handleSelectTenant(record, true),
            };
          }}
        />
      </>
    );
  };

  /**
   * @function showModal - 显示和隐藏租户切换模态框
   * @param {boolean} flag - 显示或隐藏标识
   */
  @Bind()
  showModal() {
    const { allTenantList } = this.state as any;

    if (!allTenantList.length) {
      return;
    }

    this.ds.loadData(allTenantList);
    open({
      title: intl.get('hzero.common.view.tenantSelect.title').d('选择租户'),
      children: this.getTable(),
      style: { width: '620px' },
      bodyStyle: {
        paddingTop: 0,
        height: '460px',
        overflow: 'auto',
      },
      footer: null,
      closable: true,
    });
  }

  render() {
    const {
      tenantName,
      // allLoading = false,
      className,
      mergeAllTenantRoles,
    } = this.props;
    const {
      selectTenant = {},
      currentTenantName = '',
      popVisible,
      allTenantList,
    } = this.state as any;
    const realTenantName = selectTenant.tenantName || tenantName || '';

    if (!realTenantName || mergeAllTenantRoles) {
      return null;
    }

    const filteredRecentTenants = this.getFilteredRecentTenants();
    const hasAnyTenant = allTenantList.length > 0;

    // 构建下拉列表
    const displayArr = hasAnyTenant
      ? filteredRecentTenants.concat([
          {
            tenantId: 'see-all-tenant',
            tenantName: intl.get('hzero.common.view.tenantSelect.seeAll').d('查看所有租户'),
          },
        ])
      : [];

    const isHader = this.props.entryDetail?.entryCategory === 'NAVIGATE';

    // 空状态内容
    const emptyContent = !displayArr?.length ? (
      <div className="default-tenant-select-dropdown">
        <div className="default-tenant-select-dropdown-empty">
          {intl.get('hzero.common.view.tenantSelect.noTenant').d('当前没有可切换的租户')}
        </div>
      </div>
    ) : null;

    return (
      <Popover
        overlayClassName={classNames(className)}
        trigger="hover"
        placement={isHader ? 'bottomRight' : 'leftTop'}
        visible={popVisible}
        onVisibleChange={() => {
          this.setState({ popVisible: !popVisible });
        }}
        content={
          emptyContent || (
            <div className="default-tenant-select-dropdown">
              {displayArr.map((item) => {
                return (
                  <div
                    key={`key_${item.tenantId}`}
                    onClick={() => this.handleTenantChange(item.tenantId)}
                    className={classNames({
                      'default-tenant-select-dropdown-item': true,
                      'default-tenant-select-dropdown-item-active':
                        item.tenantName === (currentTenantName || realTenantName),
                    })}
                  >
                    <div className="default-tenant-select-dropdown-item-title">
                      {item.tenantName}
                    </div>
                    {item.tenantName === (currentTenantName || realTenantName) && (
                      <Icon type="check" />
                    )}
                  </div>
                );
              })}
            </div>
          )
        }
      >
        <div
          className="default-tenant-select-container"
          style={isHader ? { marginRight: '12px' } : {}}
        >
          {!isHader && <Icon className="default-tenant-select-icon" type="keyboard_arrow_left" />}
          <div className="default-tenant-select-title">{currentTenantName || realTenantName}</div>
          {isHader && <Icon className="default-tenant-select-icon" type="keyboard_arrow_down" />}
        </div>
      </Popover>
    );
  }
}

export default formatterCollections({ loadingComponent: null, code: ['hpfm.tenantSelect'] })(
  connect(
    ({
      user: {
        tenantList = [],
        currentUser: { tenantName, recentAccessTenantList = [], mergeAllTenantRoles },
      },
      loading,
    }: any) => ({
      mergeAllTenantRoles,
      tenantList,
      tenantName,
      recentAccessTenantList,
      allLoading:
        loading.effects['user/updateDefaultTenant'] || loading.effects['user/fetchTenantList'],
    })
  )(NormalTenantSelect)
);
