/**
 * FlatTenantSelect
 * @author WY <yang.wang06@hand-china.com>
 * @date 2019/8/27
 * @copyright 2019 © HAND
 */

import React, { Component } from 'react';
import { connect } from 'dva';
// import { Modal, Table } from 'choerodon-ui';
import { Select, Spin, Table, DataSet } from 'choerodon-ui/pro';

import { routerRedux } from 'dva/router';
import { isUndefined } from 'lodash';
import { Bind } from 'lodash-decorators';
import classNames from 'classnames';

import { open } from 'choerodon-ui/pro/lib/modal-container/ModalContainer';
import { ColumnProps } from 'choerodon-ui/pro/lib/table/Column';
import { FieldType } from 'choerodon-ui/dataset/data-set/enum';
import intl from '../../../../../utils/intl';
import notification from '../../../../../utils/notification';
import formatterCollections from '../../../../../utils/intl/formatterCollections';
import { cleanMenuTabs } from '../../../../../utils/menuTab';
import { getCurrentTenantId, getCurrentTenant } from '../../../../../utils/utils';
import RecordCheckbox from '../FlatTenantSelect/RecordCheckbox';
import style from './index.less';
import { storeHistory } from '../DefaultHeaderSearch/utils';

class FlatTenantSelect extends Component<any> {
  /**
   * constructor - constructor方法
   * 组件构造函数
   */
  ds: DataSet;

  constructor(props: any) {
    super(props);
    this.state = {
      tenantId: getCurrentTenantId(),
      selectTenant: (getCurrentTenant() || {}).tenantName || '',
      currentTenantName: '',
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
  fetchAllTenantList() {
    const { dispatch } = this.props;
    dispatch({
      type: 'user/fetchTenantList',
      payload: { accessOrder: 1 },
    }).then((res) => {
      this.setState({ allTenantList: res || [] });
    });
  }

  /**
   * 获取过滤后的最近访问租户列表
   */
  @Bind()
  getFilteredRecentTenants() {
    const { recentAccessTenantList = [] } = this.props;
    const { allTenantList } = this.state as any;

    if (!allTenantList.length) {
      return [];
    }

    const allTenantIdSet = new Set(allTenantList.map((item: any) => item.tenantId));
    return recentAccessTenantList.filter((item: any) => allTenantIdSet.has(item.tenantId));
  }

  /**
   * @function showModal - 显示租户切换模态框
   */
  @Bind()
  showModal() {
    const { allTenantList } = this.state as any;

    if (!allTenantList.length) {
      return;
    }

    this.ds.loadData(allTenantList);
    this.modalOpen();
  }

  /**
   * @function handleSelectTenant - 选择租户
   * @param {object} record - 选择的租户行数据
   * @param {string} record.tenantId - 租户ID
   * @param {string} record.tenantName - 租户名称
   * @param {string} record.tenantNum - 租户编码
   */
  @Bind()
  handleSelectTenant(record: any, isRecord: boolean) {
    const { dispatch } = this.props;
    this.setState({
      // modalVisible: false,
      // 设置 loading
      updateTenantLoading: true,
      selectTenant: isRecord ? record?.get('tenantName') : record.tenantName,
    });
    // warn 清空 tabs 信息
    // cleanMenuTabs();
    // 切换租户成功后跳转首页，刷新页面
    dispatch(routerRedux.push({ pathname: '/' }));
    // 缓存当前用户的租户
    const tenantId = isRecord ? record?.get('tenantId') : record.tenantId;
    dispatch({
      type: 'user/updateCurrentTenant',
      payload: { tenantId },
    }).then(() => {
      storeHistory([]);
      cleanMenuTabs();
      // 成功 刷新页面
      window.location.reload();
    });
  }

  /**
   * 修改默认租户
   */
  @Bind()
  handleChangeDefaultTenant(record: any) {
    // 如果已经设置了 默认租户 则 不能切换
    const payload: any = {};
    if (isUndefined(record?.get('defaultTenantId'))) {
      payload.tenantId = record?.get('tenantId');
    }
    const { dispatch } = this.props;
    dispatch({
      type: 'user/updateDefaultTenant',
      payload,
    }).then(() => {
      (notification as any).success();
      this.fetchAllTenantList();
    });
  }

  @Bind()
  handleTenantChange(tenantSelect: any) {
    // console.log('tenantSelect', tenantSelect);
    const filteredRecentTenants = this.getFilteredRecentTenants();
    const record =
      filteredRecentTenants.find((item: any) => item.tenantName === tenantSelect) || {};

    if (tenantSelect !== 'see-all-tenant') {
      this.clickOption(record);
      this.setState({ currentTenantName: tenantSelect });
    } else {
      this.showModal();
    }
  }

  /**
   * 选择器的点击事件
   * @param {object} record - 选择的租户行数据
   */
  @Bind()
  clickOption(record: any) {
    const { tenantId } = this.state as any;
    if (record.tenantId !== tenantId) {
      // 点击行和当前租户id不同才执行
      this.handleSelectTenant(record, false);
    }
  }

  getColumns() {
    const { tenantId } = this.state as any;
    return [
      {
        name: 'tenantName',
        renderer: ({ text, record }: { text: string; record: any }) => (
          <div className={style.tenant}>
            {record?.get('tenantId') === tenantId && (
              <div className={style['tenant-select-wrapper']} />
            )}
            <a onClick={() => this.handleSelectTenant(record, true)}>
              {text}
              {record?.get('tenantId') === tenantId &&
                `(${intl.get('hzero.common.current').d('当前')})`}
            </a>
          </div>
        ),
      },
      {
        name: 'tenantNum',
        width: 180,
      },
      {
        name: 'defaultTenantId',
        width: 90,
        renderer: ({ record }: { record: any }) => {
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
  }

  modalOpen() {
    // const { tenantList = [], allLoading = false } = this.props;
    const { updateTenantLoading = false } = this.state as any;
    const columns = this.getColumns() as ColumnProps[];
    open({
      title: intl.get('hzero.common.view.tenantSelect.title').d('选择租户'),
      style: { width: '620px' },
      bodyStyle: { paddingTop: 0, height: '460px', overflow: 'scroll' },
      footer: null,
      closable: true,
      children: (
        <Spin spinning={updateTenantLoading}>
          <Table
            // bordered
            style={{ marginTop: 24 }}
            key="tenantId"
            pagination={false}
            // loading={allLoading}
            // @ts-ignore
            dataSet={this.ds}
            columns={columns}
            // @ts-ignore
            // queryBar="none"
            // filterBar={false}
          />
        </Spin>
      ),
    });
  }

  render() {
    const { tenantName, allLoading = false, className, mergeAllTenantRoles } = this.props;
    const { selectTenant = {}, currentTenantName = '', allTenantList } = this.state as any;

    const realTenantName = selectTenant.tenantName || tenantName || '';

    if (!realTenantName || mergeAllTenantRoles) {
      return null;
    }

    const filteredRecentTenants = this.getFilteredRecentTenants();
    const hasAnyTenant = allTenantList.length > 0;
    const hasRecentTenant = filteredRecentTenants.length > 0;

    // 如果没有任何租户,显示禁用的选择器
    if (!hasAnyTenant) {
      return (
        <Select
          className={classNames(
            'select-no-border',
            'default-language-select',
            className,
            style.select
          )}
          value={realTenantName}
          disabled
          clearButton={false}
        >
          <Select.Option key="no-tenant" value={realTenantName}>
            {realTenantName}
          </Select.Option>
        </Select>
      );
    }

    return (
      <Select
        className={classNames(
          'select-no-border',
          'default-language-select',
          className,
          style.select
        )}
        value={currentTenantName || realTenantName}
        onChange={this.handleTenantChange}
        disabled={allLoading}
        dropdownMenuStyle={{ padding: 0 }}
        clearButton={false}
      >
        {hasRecentTenant ? (
          <>
            {filteredRecentTenants.map((item: any) => (
              <Select.Option key={item.tenantId} value={item.tenantName}>
                {item.tenantName}
              </Select.Option>
            ))}
            <Select.Option key="see-all-tenant" value="see-all-tenant">
              {intl.get('hzero.common.view.tenantSelect.seeAll').d('查看所有租户')}
            </Select.Option>
          </>
        ) : (
          <Select.Option key="see-all-tenant" value="see-all-tenant">
            {intl.get('hzero.common.view.tenantSelect.seeAll').d('查看所有租户')}
          </Select.Option>
        )}
      </Select>
    );
  }
}

export default formatterCollections({ code: ['hpfm.tenantSelect'], loadingComponent: null })(
  connect(
    ({
      user: {
        tenantList = [],
        currentUser: {
          tenantName = '',
          recentAccessTenantList = [],
          mergeAllTenantRoles = undefined,
        },
      } = {
        tenantList: [],
        currentUser: {},
      },
      loading,
    }: any) =>
      ({
        mergeAllTenantRoles,
        tenantList,
        tenantName,
        recentAccessTenantList,
        allLoading:
          loading.effects['user/updateDefaultTenant'] || loading.effects['user/fetchTenantList'],
      } as any)
  )(FlatTenantSelect)
);
