/**
 * 数据层级配置
 */
import React, { PureComponent, useState } from 'react';
import { Progress, Tag } from 'choerodon-ui';
import { Lov, DataSet, Menu, Modal, Table, Icon } from 'choerodon-ui/pro';
import { connect } from 'dva';
import { Bind } from 'lodash-decorators';
import { isEmpty, isArray } from 'lodash';
import qs from 'querystring';
import classNames from 'classnames';
import intl from '../../../../../utils/intl';
import { getCurrentOrganizationId, getResponse } from '../../../../../utils/utils';
import { TextTooltip } from '../../../../../utils/renderer';
import notification from '../../../../../utils/notification';
import { cleanMenuTabs } from '../../../../../utils/menuTab';
import request from '../../../../../utils/request';
import {
  queryLov,
  queryLovData,
  recordLov,
  deleteRecord,
  queryRecord,
} from '../../../../../services/api';
import style from './index.less';

const { ProfessionalBar } = Table;

export const QueryBar2 = ({ handleSwitch, lov, ...rest }) => {
  const [tagList, setTagList] = useState(lov?.topList || []);
  const handleTagClick = (item) => {
    // 先判断有没有这个数据，没有删除，有则保存
    request(lov.queryUrl, {
      method: 'GET',
      query: {
        tenantId: getCurrentOrganizationId(),
        [item.valueField]: item[item.valueField],
        [item.displayField]: item[item.displayField],
        lovCode: lov.lovCode,
      },
    }).then((res) => {
      if (getResponse(res)) {
        if (res.length > 0 || res?.content?.length > 0) {
          handleSwitch({
            [item.valueField]: item[item.valueField],
            [item.displayField]: item[item.displayField],
          });
        } else {
          deleteRecord(item, { viewCode: lov.lovCode }).then((resp) => {
            if (getResponse(resp)) {
              queryRecord({ viewCode: lov.lovCode }).then((_res) => {
                if (getResponse(_res)) {
                  setTagList(_res.topList);
                }
              });
            }
          });
          notification.warning({
            message: intl
              .get('hzero.common.components.lov.notification.recordDeleted')
              .d('此常用数据无效，已自动删除'),
          });
        }
      }
    });
  };
  return (
    <>
      <ProfessionalBar {...rest} />
      {tagList.length > 0 ? (
        <div
          style={{
            padding: '0 4px',
            margin: '-10px 0 5px',
          }}
        >
          <span style={{ marginRight: '5px' }}>最近:</span>
          <span>
            {tagList.map((item) => {
              return (
                <Tag
                  onClick={() => handleTagClick(item)}
                  style={{ marginBottom: '2px', marginTop: '2px' }}
                  closable={false}
                >
                  {item[item.displayField]}
                </Tag>
              );
            })}
          </span>
        </div>
      ) : null}
    </>
  );
};
/**
 * 数据层级配置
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

class DefaultDataHierarchies extends PureComponent {
  /**
   * constructor - constructor方法
   * 组件构造函数
   */
  constructor(props) {
    super(props);
    this.state = {
      dataHierarchyCode: '', // 配置编码
      // dataHierarchyMeaning: '', // 配置显示值
      // dataHierarchyValue: '',
      dataHierarchyName: '',
      hierarchicalList: [],
      lov: {},
    };
    this.ds = new DataSet({
      autoCreate: true,
      fields: [
        {
          name: 'code',
          type: 'object',
          lovCode: '',
          lovPara: { tenantId: getCurrentOrganizationId() },
        },
      ],
    });
  }

  componentDidMount() {
    const { dispatch, dataHierarchyCode = 'TEST.DH.TENANT' } = this.props;
    dispatch({
      type: 'user/fetchDataHierarchiesSelectList',
      payload: {
        organizationId: getCurrentOrganizationId(),
        dataHierarchyCode,
      },
    }).then((res) => {
      if (res && getResponse(res)) {
        this.ds.getField('code')?.set('lovCode', res.valueSourceCode);
        this.setState({
          dataHierarchyName: res.dataHierarchyName,
          // dataHierarchyValue: res.dataHierarchyValue,
          trueDataHierarchyValue: res.dataHierarchyMeaning,
          // valueSourceCode: res.valueSourceCode,
          // dataHierarchyMeaning: res.dataHierarchyMeaning,
          dataHierarchyCode,
        });

        queryLov({ viewCode: res.valueSourceCode }).then((resp) => {
          if (getResponse(resp)) {
            let ret = resp.queryUrl;
            const organizationRe = /\{organizationId\}|\{tenantId\}/g;
            if (organizationRe.test(resp.queryUrl)) {
              ret = ret.replace(organizationRe, getCurrentOrganizationId());
            }
            this.setState({ lov: resp });
            const queryIndex = ret.indexOf('?');
            let sourceQueryParams = {};
            if (queryIndex !== -1) {
              sourceQueryParams = qs.parse(ret.substr(queryIndex + 1));
            }
            const sourceParams = {
              page: 0,
              size: 5,
              tenantId: getCurrentOrganizationId(),
              ...sourceQueryParams,
              lovCode: resp.lovTypeCode === 'URL' ? undefined : res.valueSourceCode,
            };
            queryLovData(ret, sourceParams).then((res2) => {
              if (getResponse(res2)) {
                if (isArray(res2)) {
                  this.setState({ hierarchicalList: res2.slice(0, 5) || [] });
                } else {
                  this.setState({ hierarchicalList: res2.content || [] });
                }
              }
            });
          }
        });
      }
    });
  }

  /**
   * @function handleChange - 切换层级配置
   */
  @Bind()
  handleHierarchyChange({ key }) {
    const { lov, hierarchicalList } = this.state;
    const { trueDataHierarchyValue } = this.props;
    const arr = hierarchicalList.filter((item) => {
      return item[lov.valueField].toString() === key;
    });
    if (key !== 'see-all-hierarchical') {
      this.handleSwitch({
        [lov.valueField]: key,
        [lov.displayField]: !isEmpty(arr) ? arr[0][lov.displayField] : trueDataHierarchyValue,
      });
    }
  }

  /**
   * @function handleSwitch - 切换层级配置请求
   */
  @Bind()
  handleSwitch(e) {
    const { dispatch } = this.props;
    const { lov, dataHierarchyCode } = this.state;
    dispatch({
      type: 'user/switchDataHierarchies',
      payload: {
        dataHierarchyMeaning: e[lov.displayField],
        dataHierarchyCode,
        dataHierarchyValue: e && e[lov.valueField],
        organizationId: getCurrentOrganizationId(),
      },
    }).then((res) => {
      if (res) {
        if (e && e[lov.valueField]) {
          this.setState({
            // dataHierarchyValue: e[displayField],
            trueDataHierarchyValue: e[lov.displayField],
            // dataHierarchyMeaning: e[displayField],
          });
        }
        cleanMenuTabs(true);
        notification.success();
        window.location.reload();
      }
    });
  }

  render() {
    const { fetchLoading } = this.props;
    const { dataHierarchyName, trueDataHierarchyValue, hierarchicalList, lov } = this.state;

    const renderBar = (rest) => {
      return <QueryBar2 handleSwitch={this.handleSwitch} lov={lov} {...rest} />;
    };
    return (
      <Menu
        className={classNames('default-hierarchical-select-dropdown', {
          'default-hierarchical-select-dropdown-showborder': !fetchLoading,
        })}
        onClick={this.handleHierarchyChange}
      >
        {fetchLoading ? (
          <Menu.Item key="loading-spin">
            <Progress style={{ marginLeft: 16 }} type="loading" />
          </Menu.Item>
        ) : (
          <Menu.SubMenu
            className={style['select-hierarchical-wrap']}
            title={
              <TextTooltip
                itemProps={{
                  className: style['select-hierarchical'],
                }}
                title={<span>{trueDataHierarchyValue || dataHierarchyName}</span>}
              >
                <span>
                  <span className={classNames('hzero-user-dropdown-label-color', style.dot)} />
                  <span className="hzero-user-dropdown-label-color">{dataHierarchyName}</span>
                </span>
                <span className="hzero-user-dropdown-text-color">{trueDataHierarchyValue}</span>
              </TextTooltip>
            }
          >
            {hierarchicalList.map((n) => (
              <Menu.Item
                key={n[lov.valueField]}
                className={classNames(style['select-hierarchical-item'], 'hzero-user-submenu-item')}
              >
                <div
                  className={classNames(
                    style['select-hierarchical-item-divider'],
                    'hzero-user-submenu-item-text'
                  )}
                >
                  {n[lov.displayField]}
                </div>
              </Menu.Item>
            ))}
            <Menu.Item
              key="see-all-hierarchical"
              className={classNames(style['select-hierarchical-item'], 'hzero-user-submenu-item')}
            >
              <div className={classNames('hzero-user-submenu-item-text')}>
                <Lov
                  dataSet={this.ds}
                  tooltip="none"
                  name="code"
                  mode="button"
                  clearButton={false}
                  className={style.lovButton}
                  modalProps={{
                    bodyStyle: { minHeight: 'auto' },
                  }}
                  tableProps={{
                    selectionMode: 'dbclick',
                    queryBar: renderBar,
                    alwaysShowRowBox: true,
                  }}
                  onBeforeSelect={(records) => {
                    if (records) {
                      recordLov({
                        [lov.valueField]: records.get(lov.valueField),
                        [lov.displayField]: records.get(lov.displayField),
                        valueField: lov.valueField,
                        displayField: lov.displayField,
                        lovViewCode: lov.lovCode,
                      });
                      this.handleSwitch({
                        [lov.valueField]: records.get(lov.valueField),
                        [lov.displayField]: records.get(lov.displayField),
                      });
                      return true;
                    } else {
                      Modal.warning(
                        intl.get('hzero.common.validation.atLeast').d('请至少选择一条数据')
                      );
                      return false;
                    }
                  }}
                >
                  {intl.get('hzero.common.button.more').d('更多')}
                </Lov>
              </div>
            </Menu.Item>
          </Menu.SubMenu>
        )}
      </Menu>
    );
  }
}

export default connect(({ loading }) => ({
  fetchLoading:
    loading.effects['user/switchDataHierarchies'] ||
    loading.effects['user/fetchDataHierarchiesSelectList'],
}))(DefaultDataHierarchies);
