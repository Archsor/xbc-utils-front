/* eslint-disable no-nested-ternary */
/**
 * 租户切换
 */
import React, { PureComponent } from 'react';
import { Icon } from 'choerodon-ui';
import { Spin, Table, DataSet } from 'choerodon-ui/pro';

import { connect } from 'dva';
import { Bind } from 'lodash-decorators';
import { isUndefined } from 'lodash';

import { open } from 'choerodon-ui/pro/lib/modal-container/ModalContainer';
import { ColumnProps } from 'choerodon-ui/pro/lib/table/Column';
import { FieldType } from 'choerodon-ui/pro/lib/data-set/enum';
import { getCurrentTenantId, getCurrentTenant } from '../../../../../utils/utils';
import formatterCollections from '../../../../../utils/intl/formatterCollections';
import intl from '../../../../../utils/intl';
import notification from '../../../../../utils/notification';
import { cleanMenuTabs } from '../../../../../utils/menuTab';
import RecordCheckbox from '../NormalTenantSelect/RecordCheckbox';

import style from './index.less';

/**
 * 租户切换 Tenant
 *
 * @author wangjiacheng <jiacheng.wang@hand-china.com>
 * @extends {PureComponent} - React.PureComponent
 * @reactProps {!boolean} [modalVisible=false] - 是否显示选择租户的模态框
 * @reactProps {!string} [selectTenant=''] - 用户选择的租户名称
 * @reactProps {!array} [historyTenantList=[]] - 缓存用户选择的租户数据
 * @reactProps {!array} [tenantList=[]] - 租户列表数据
 * @reactProps {!number} [organizationId] - 当前登录用户的租户ID
 * @reactProps {!string} [tenantName] - 当前登录用户的租户名称
 * @returns React.element
 */
class DefaultTenantSelect extends PureComponent<any> {
  /**
   * constructor - constructor方法
   * 组件构造函数
   */
  ds: DataSet;

  constructor(props: any) {
    super(props);
    this.state = {
      // modalVisible: false,
      tenantId: getCurrentTenantId(),
      selectTenant: (getCurrentTenant() || {}).tenantName || '',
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

  /**
   * @function showModal - 显示和隐藏租户切换模态框
   * @param {boolean} flag - 显示或隐藏标识
   */
  @Bind()
  showModal(flag: boolean) {
    const { dispatch } = this.props;
    if (flag) {
      dispatch({
        type: 'user/fetchTenantList',
      }).then((res) => {
        this.modalOpen();
        this.ds.loadData(res);
      });
    }
  }

  /**
   * @function handleSelectTenant - 选择租户
   * @param {object} record - 选择的租户行数据
   * @param {string} record.tenantId - 租户ID
   * @param {string} record.tenantName - 租户名称
   * @param {string} record.tenantNum - 租户编码
   */
  @Bind()
  handleSelectTenant(record) {
    const { dispatch } = this.props;
    this.setState({
      // modalVisible: false,
      // 设置 loading
      updateTenantLoading: true,
      selectTenant: record?.get('tenantName'),
    });
    // TODO 历史记录只需要缓存历史 而不需要缓存当前租户
    // 设置当前租户ID缓存
    // const saveTenant = setSession('currentTenant', record);
    // 重新设置租户历史数据缓存
    // warn 清空 tabs 信息
    // cleanMenuTabs();
    // 切换租户成功后跳转首页，刷新页面
    // dispatch(routerRedux.push({ pathname: '/' }));
    // 缓存当前用户的租户
    dispatch({
      type: 'user/updateCurrentTenant',
      payload: { tenantId: record?.get('tenantId') },
    }).then((res) => {
      if (res) {
        cleanMenuTabs();
        // 成功 刷新页面
        window.location.reload();
      } else {
        // 失败 不关闭模态框
        this.setState({
          updateTenantLoading: false,
        });
      }
    });
  }

  /**
   * 修改默认租户
   */
  @Bind()
  handleChangeDefaultTenant(record) {
    // 如果已经设置了 默认租户 则 不能切换
    const payload: any = {};
    if (isUndefined(record?.get('defaultTenantId'))) {
      payload.tenantId = record?.get('tenantId');
    }
    const { dispatch } = this.props;
    dispatch({
      type: 'user/updateDefaultTenant',
      payload,
    }).then((_res) => {
      (notification as any).success();
      dispatch({
        type: 'user/fetchTenantList',
      }).then((res2: any) => {
        this.ds.loadData(res2);
      });
    });
  }

  /**
   * 获取列信息
   */
  @Bind()
  getColumns() {
    const { tenantId } = this.state as any;
    // const { tenantList = [] } = this.props;
    const columns = [
      {
        name: 'tenantName',
        renderer: ({ text, record }) => {
          return (
            <div className={style.tenant}>
              {record?.get('tenantId') === tenantId && (
                <div className={style['tenant-select-wrapper']} />
              )}
              <a onClick={() => this.handleSelectTenant(record)}>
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

  /**
   * 打开弹框
   */
  @Bind()
  modalOpen() {
    const { updateTenantLoading = false } = this.state as any;
    const columns = this.getColumns() as ColumnProps[];
    open({
      title: intl.get('hzero.common.view.tenantSelect.title').d('选择租户'),
      children: (
        <Spin spinning={updateTenantLoading}>
          <Table
            key="tenantId"
            pagination={false}
            dataSet={this.ds}
            // loading={allLoading}
            columns={columns}
            border
            // queryBar="none"
            // filterBar={false}
          />
        </Spin>
      ),
      style: { width: '620px' },
      bodyStyle: {
        paddingTop: 0,
        height: '460px',
        overflow: 'scroll',
      },
      footer: null,
      closable: true,
    });
  }

  render() {
    const { selectTenant } = this.state as any;
    const { tenantName, mergeAllTenantRoles } = this.props;
    return mergeAllTenantRoles ? null : selectTenant ? (
      <span
        style={{
          width: '100%',
          display: 'inline-block',
          marginRight: '12px',
          backgroundColor: 'rgba(255, 255, 255,.1)',
          color: '#666',
        }}
        // size="small"
        onClick={() => this.showModal(true)}
      >
        {selectTenant}
      </span>
    ) : tenantName ? (
      <span
        style={{
          width: '100%',
          display: 'inline-block',
          marginRight: '12px',
          backgroundColor: 'rgba(255, 255, 255,.1)',
        }}
        // size="small"
        onClick={() => this.showModal(true)}
      >
        <Icon type="home" />
        {tenantName}
      </span>
    ) : null;
  }
}

export default formatterCollections({ code: ['hpfm.tenantSelect'], loadingComponent: null })(
  connect(
    ({
      user: {
        tenantList = [],
        currentUser: { tenantName, mergeAllTenantRoles },
      },
      loading,
    }: any) => ({
      mergeAllTenantRoles,
      tenantList,
      tenantName,
      allLoading:
        loading.effects['user/updateDefaultTenant'] || loading.effects['user/fetchTenantList'],
    })
  )(DefaultTenantSelect)
);
