/**
 * 数据层级配置
 */
import React, { PureComponent, useEffect } from 'react';
import { DataSet, Table, Lov, Icon } from 'choerodon-ui/pro';
import { connect } from 'dva';
import { Bind } from 'lodash-decorators';
import classNames from 'classnames';
import { open } from 'choerodon-ui/pro/lib/modal-container/ModalContainer';
import ModalManager from 'choerodon-ui/pro/lib/modal-manager';
import intl from '../../../../../utils/intl';
import { getCurrentOrganizationId } from '../../../../../utils/utils';
import notification from '../../../../../utils/notification';
import { QueryBar2 } from '../NewDataHierarchiesSelect';

import { queryLov } from '../../../../../services/api';

import styles from './index.less';

/**
 * 数据层级配置 Tenant
 *
 * @author jinmingyang <mingyang.jin@hand-china.com>
 * @extends {PureComponent} - React.PureComponent
 * @reactProps {!boolean} [modalVisible=false] - 是否显示选择数据层级的模态框
 * @reactProps {!array} [expandedRowKeys=[]] - 显示的数据层级值id
 * @reactProps {!array} [renderTree=[]] - 数据层级列表数据
 * @reactProps {!array} [queryParams=[]] - 值集视图配置
 * @reactProps {!string} [dataHierarchyCode] - 数据层级编码
 * @reactProps {!string} [dataHierarchyMeaning] - 数据层级值展示值
 * @returns React.element
 */

const RenderLov = ({
  record,
  state,
  lovDs,
  dataSet,
  handleFind,
  handleClear,
  handleSet,
  handleChange,
  handleQuickSwitch,
  lovData,
}) => {
  const { queryParams } = state;
  const valueSourceCode = record.get('valueSourceCode');
  const dataHierarchyId = record.get('dataHierarchyId');
  const dataHierarchyCode = record.get('dataHierarchyCode');
  const parentId = record.get('parentId');
  let param = {};
  if (parentId) {
    const { value, id } = handleFind(record, dataSet.toData());
    let code = '';
    queryParams.map((item) => {
      if (item[id]) {
        code = item[id].valueField;
      }
      return 0;
    });
    if (code) {
      param = { [code]: value, tenantId: getCurrentOrganizationId() };
    } else {
      param = { tenantId: getCurrentOrganizationId() };
    }
  } else {
    param = { tenantId: getCurrentOrganizationId() };
  }

  useEffect(() => {
    lovDs.addField(`dataHierarchy${dataHierarchyId}`, {
      type: 'object',
      lovCode: valueSourceCode,
      lovPara: param,
      optionsProps: (dataSetProps) => {
        return {
          ...dataSetProps,
          events: {
            ...dataSetProps.events,
            load: ({ dataSet: tableDs }) => {
              const textField = lovDs.getField(`dataHierarchy${dataHierarchyId}`)?.get('textField');
              const value = dataSet.current.get('dataHierarchyValue');
              const meaning = value && dataSet.current.get('dataHierarchyMeaning');
              const index = tableDs.findIndex((rec) => rec.get(textField) === meaning);
              tableDs.select(index);
            },
          },
        };
      },
    });
  }, []);

  return (
    <Lov
      dataSet={lovDs}
      name={`dataHierarchy${dataHierarchyId}`}
      autoSelectSingle={false}
      disabled={record.parent && !record.parent.get('dataHierarchyValue')}
      allowClear
      noCache
      onClear={() => handleClear(record)}
      onClick={() => handleSet(record)}
      onChange={(value) => handleChange(value, record)}
      style={{ width: 245 }}
      tableProps={{
        alwaysShowRowBox: true,
        // eslint-disable-next-line react/no-unstable-nested-components
        queryBar: (rest) => {
          const code = valueSourceCode;
          const lov = lovData[code];
          return (
            <QueryBar2
              handleSwitch={(val) => {
                handleQuickSwitch(val, lov, dataHierarchyCode, record);
              }}
              lov={lov}
              {...rest}
            />
          );
        },
        style: { height: 310 },
      }}
    />
  );
};

class DefaultDataHierarchies extends PureComponent {
  /**
   * constructor - constructor方法
   * 组件构造函数
   */
  constructor(props) {
    super(props);
    this.modal = null;
    this.topList = [];
    this.lovData = {};
    this.state = {
      queryParams: [], // 值集视图配置
      dataHierarchyMeaning: '', // 配置显示值
    };
  }

  lovDs = new DataSet({
    data: [],
    fields: [],
  });

  ds = new DataSet({
    data: [],
    selection: false,
    fields: [
      {
        type: 'string',
        name: 'dataHierarchyName',
        label: intl
          .get('hzero.common.components.dataHierarchies.dataHierarchyName')
          .d('数据层级名称'),
      },
      {
        type: 'string',
        name: 'dataHierarchyVal',
        label: intl.get('hzero.common.components.dataHierarchies.dataHierarchyVal').d('数据层级值'),
      },
    ],
    idField: 'dataHierarchyId',
    childrenField: 'children',
    events: {
      load: ({ dataSet }) => {
        const data = dataSet.toData();
        const lovData = {};
        for (const item of data) {
          lovData[`dataHierarchy${item.dataHierarchyId}`] = item.dataHierarchyMeaning;
        }
        this.lovDs.loadData([{ ...lovData }]);
      },
    },
  });

  columns = [
    {
      name: 'dataHierarchyName',
    },
    {
      name: 'dataHierarchyVal',
      renderer: ({ record, dataSet }) => (
        <RenderLov
          lovDs={this.lovDs}
          state={this.state}
          record={record}
          dataSet={dataSet}
          lovData={this.lovData}
          handleFind={this.handleFind}
          handleClear={this.handleClear}
          handleSet={this.handleSet}
          handleChange={this.handleChange}
          handleQuickSwitch={this.handleQuickSwitch}
        />
      ),
    },
  ];

  tableProps = {
    bordered: true,
    mode: 'tree',
    dataSet: this.ds,
    style: { marginTop: 24, height: 360 },
    className: 'data-hierarchies',
    rowKey: 'dataHierarchyId',
    pagination: false,
    columns: this.columns,
    rowHeight: 57,
    defaultRowExpanded: false,
    headerRowHeight: 36,
  };

  /**
   * @function renderTreeData - 渲染树
   * @param {!array} collections - 查询获取的数据
   */
  @Bind()
  renderTreeData(collections = [], levelPath = {}, value = [], query = []) {
    const pathMap = levelPath;
    const valueList = value;
    const queryParams = query;
    this.topList = [];
    const renderTree = collections.map((item) => {
      const temp = item;
      pathMap[temp.dataHierarchyId] = [...(pathMap[temp.parentId] || []), temp.dataHierarchyId];
      valueList.push(temp.dataHierarchyValue && temp.dataHierarchyId);
      queryLov({ viewCode: temp.valueSourceCode }).then((res) => {
        const { valueField, displayField } = res;
        this.topList.push({
          code: temp.valueSourceCode,
          list: res.topList,
          displayField,
          valueField,
        });
        queryParams.push({ [temp.dataHierarchyId]: { valueField, displayField } });
        this.lovData[res.lovCode] = res;
      });
      if (temp.children) {
        temp.children = [
          ...this.renderTreeData(temp.children || [], pathMap, valueList, queryParams).renderTree,
        ];
      }
      temp.isExpand = true;
      return temp;
    });
    this.setState({ queryParams });
    return {
      renderTree,
      pathMap,
      valueList,
      queryParams,
    };
  }

  /**
   * @function renderTreeData - 遍历获取父节点
   * @param {!array} record - 当前的数据
   */
  @Bind()
  handleFind(record = {}, renderTree = [], dataHierarchyValue = '', dataHierarchyId = '') {
    const { parentId } = record;
    let value = dataHierarchyValue;
    let id = dataHierarchyId;
    const traverse = renderTree.map((item) => {
      const temp = item;
      if (temp.dataHierarchyId === parentId) {
        value = temp.dataHierarchyValue;
        id = temp.dataHierarchyId;
      }
      if (temp.children) {
        temp.children = [...this.handleFind({ parentId }, temp.children || [], value, id).traverse];
      }
      return temp;
    });
    return { parentId, traverse, value, id };
  }

  /**
   * @function handleOpenModal - 显示和隐藏租户切换模态框
   * @param {boolean} flag - 显示或隐藏标识
   */
  @Bind()
  handleOpenModal(flag) {
    const { dispatch } = this.props;
    if (flag) {
      dispatch({
        type: 'user/fetchDataHierarchiesList',
        payload: { organizationId: getCurrentOrganizationId() },
      }).then((res) => {
        if (res) {
          const { renderTree } = this.renderTreeData(res);
          this.ds.loadData(renderTree);
          this.modal = open({
            title: intl.get('hzero.common.components.dataHierarchies.title').d('选择数据'),
            style: { width: 620 },
            bodyStyle: { height: 550, paddingTop: 0 },
            onCancel: () => this.handleOpenModal(false),
            footer: null,
            closable: true,
            children: <Table {...this.tableProps} />,
          });
        }
      });
    } else {
      this.modal.close();
      // 清缓存
      this.setState({
        dataHierarchyMeaning: '',
      });
    }
  }

  /**
   * @function handleClear - 清除层级编码
   */
  @Bind()
  handleClear(record) {
    record.set('dataHierarchyMeaning', '');
    record.set('dataHierarchyValue', '');
    this.modal.update({
      children: <Table {...this.tableProps} />,
    });
  }

  /**
   * @function handleSet - 设置层级编码
   */
  @Bind()
  handleSet(record) {
    const dataHierarchyId = record.get('dataHierarchyId');
    const { queryParams } = this.state;
    queryParams.map((item) => {
      if (item[dataHierarchyId]) {
        this.setState({
          dataHierarchyMeaning: item[dataHierarchyId].displayField,
        });
      }
      return 0;
    });
  }

  /**
   * @function handleChange - 切换层级配置
   */
  @Bind()
  handleChange(param, record) {
    const { dataHierarchyMeaning } = this.state;
    const meaning = dataHierarchyMeaning;
    if (param) {
      this.setState({ dataHierarchyMeaning: param[meaning] }, () =>
        this.handleSwitch(param, record)
      );
    } else {
      this.handleSwitch(null, record);
    }
  }

  /**
   * @function handleSwitch - 切换层级配置请求
   */
  @Bind()
  handleSwitch(param, record) {
    const { dispatch } = this.props;
    const dataHierarchyId = record.get('dataHierarchyId');
    const dataHierarchyCode = record.get('dataHierarchyCode');
    const valueField = this.lovDs.getField(`dataHierarchy${dataHierarchyId}`)?.get('valueField');
    const textField = this.lovDs.getField(`dataHierarchy${dataHierarchyId}`)?.get('textField');
    dispatch({
      type: 'user/switchDataHierarchies',
      payload: {
        dataHierarchyMeaning: param ? param[textField] : '',
        dataHierarchyCode,
        dataHierarchyValue: param ? param[valueField] : '',
        organizationId: getCurrentOrganizationId(),
      },
    }).then((res) => {
      if (res) {
        record.set('dataHierarchyMeaning', param ? param[textField] : '');
        record.set('dataHierarchyValue', param ? param[valueField] : '');
        notification.success();
        this.modal.update({
          children: <Table {...this.tableProps} />,
        });
      }
    });
  }

  /**
   * @function handleQuickSwitch -  快速选择
   */
  @Bind()
  handleQuickSwitch(val, lov, dataHierarchyCode, record) {
    const { dispatch } = this.props;
    dispatch({
      type: 'user/switchDataHierarchies',
      payload: {
        dataHierarchyMeaning: val[lov.displayField],
        dataHierarchyCode,
        dataHierarchyValue: val[lov.valueField],
        organizationId: getCurrentOrganizationId(),
      },
    }).then((res) => {
      if (res) {
        record.set('dataHierarchyMeaning', val[lov.displayField]);
        record.set('dataHierarchyValue', val[lov.valueField]);
        const lovRecord = this.lovDs.current;
        lovRecord.set(`dataHierarchy${record.get('dataHierarchyId')}`, val[lov.valueField]);

        notification.success();
        const { containerInstances } = ModalManager;
        const modal = containerInstances[0].state.modals.at(-1);
        modal.close();
      }
    });
  }

  render() {
    const { className } = this.props;
    return (
      <div
        className={classNames(className, styles['user-data-hierarchies'])}
        size="small"
        style={{
          cursor: 'pointer',
        }}
        onClick={() => this.handleOpenModal(true)}
      >
        <Icon
          type="repeat"
          style={{ marginRight: '4px' }}
          className="hzero-user-dropdown-label-color"
        />
        <span
          className={classNames(
            styles['user-data-hierarchies-text'],
            'hzero-user-dropdown-label-color'
          )}
        >
          {intl.get('hzero.common.components.dataHierarchies.title').d('选择数据')}
        </span>
        <Icon type="tiaozhuan" className="hzero-user-dropdown-text-color" />
      </div>
    );
  }
}

export default connect(({ user: { hierarchicalList = [] } = {}, loading }) => ({
  hierarchicalList,
  fetchLoading:
    loading.effects['user/fetchDataHierarchiesList'] ||
    loading.effects['user/switchDataHierarchies'],
}))(DefaultDataHierarchies);
