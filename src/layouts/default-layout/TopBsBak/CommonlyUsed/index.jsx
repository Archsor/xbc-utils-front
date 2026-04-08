/**
 * CommonlyUsed -常用功能
 * @date: 2019-02-22
 * @author YKK <kaikai.yang@hand-china.com>
 * @version: 0.0.1
 * @copyright Copyright (c) 2019, Hand
 */
import React from 'react';
import { connect } from 'dva';
import { withRouter } from 'dva/router';
import { isEmpty, cloneDeep } from 'lodash';
import { Bind } from 'lodash-decorators';
import { Spin, Row, Icon } from 'choerodon-ui';
import { Button } from 'choerodon-ui/pro';

import intl from 'utils/intl';
import formatterCollections from 'utils/intl/formatterCollections';
import { treeToArr } from 'utils/tree';

import { defaultGetClassName } from '../utils';
import { openMenu } from '../../components/DefaultMenu/utils';

@connect(({ global }) => ({
  global,
}))
@formatterCollections({ code: ['hiam.commonlyUsed', 'hiam.common'] })
@withRouter
export default class CommonlyUsed extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      dataSource: [],
      loading: true,
    };
    this.addFunctionList = [];
    this.allCheckedKeys = {};
  }

  componentDidMount() {
    const { queryUserDbd = e => e } = this.props;
    queryUserDbd();
  }

  // 点击常用功能实现跳转
  @Bind()
  handleJump(menuId) {
    const { menus, handlePlaneMenuTrigger } = this.props;
    const jumpMenu = treeToArr(cloneDeep(menus)).find((item) => item.id === menuId);
    if (jumpMenu) openMenu(jumpMenu);
    handlePlaneMenuTrigger(false);
  }

  /**
   * 给allCheckedKeys赋初始值
   */
  @Bind()
  handleCheckedKey(index, data, nowSearchKey) {
    if (data.key === nowSearchKey) {
      this.allCheckedKeys[index] = [];
      this.allCheckedKeys[index].push(nowSearchKey);
      this.setState({
        allCheckedKeys: this.allCheckedKeys,
      });
      return true;
    }
    if (data.children) {
      this.handleCheckedList(index, data.children, nowSearchKey);
    }
  }

  @Bind()
  handleCheckedList(index, data, nowSearchKey) {
    for (let i = 0; i < data.length; i += 1) {
      if (data[i].key === nowSearchKey) {
        if (!this.allCheckedKeys[index]) {
          this.allCheckedKeys[index] = [];
        }
        this.allCheckedKeys[index].push(nowSearchKey);
        this.setState({
          allCheckedKeys: this.allCheckedKeys,
        });
        return true;
      } else if (data[i].children) {
        this.handleCheckedLists(index, data[i].children, nowSearchKey);
      }
    }
  }

  @Bind()
  handleCheckedLists(index, data, nowSearchKey) {
    for (let i = 0; i < data.length; i += 1) {
      if (data[i].key === nowSearchKey) {
        if (!this.allCheckedKeys[index]) {
          this.allCheckedKeys[index] = [];
        }
        this.allCheckedKeys[index].push(nowSearchKey);
        this.setState({
          allCheckedKeys: this.allCheckedKeys,
        });
        return true;
      }
    }
  }

  // 打开Modal框
  @Bind()
  openModal() {
    // this.handleAllSearch();
    const { dispatch } = this.props;
    dispatch({
      type: 'commonlyUsed/updateState',
      payload: {
        isListLoad: false,
      },
    });
    this.setState({
      drawerVisible: true,
    });
  }

  // 关闭Modal框
  @Bind()
  hideModal() {
    this.setState({
      allCheckedKeys: {},
      drawerVisible: false,
    });
  }

  /**
   * 只有请求model数据成功后才给allCheckedKeys重新赋初始值
   */
  handleIsListLoad() {
    const { dispatch } = this.props;
    dispatch({
      type: 'commonlyUsed/updateState',
      payload: {
        isListLoad: true,
      },
    });
  }

  render() {
    const { updateUserDbd = e => e, userDbdLoading, userDbdMenus } = this.props;
    return (
      <>
        <Spin spinning={userDbdLoading}>
          <Row className={defaultGetClassName('commonlyUsed')}>
            {isEmpty(userDbdMenus) ? (
              <div className={defaultGetClassName('card-text')}>
                {intl.get(`hiam.common.view.message.noStar`).d('暂无我的星标')}
              </div>
            ) : (
              <>
                {' '}
                <div className={defaultGetClassName('card-title-container')}>
                  <span className={defaultGetClassName('card-title')}>
                    {intl.get(`hiam.common.view.message.star`).d('我的星标')}
                  </span>
                </div>
                <div
                  className={defaultGetClassName('content-button-container')}
                >
                  {!isEmpty(userDbdMenus) &&
                    userDbdMenus.map(item => (
                      <span
                        key={item.menuId}
                        className={defaultGetClassName(
                          'content-button-item-container',
                        )}
                      >
                        {/* <Tooltip
                          trigger="hover"
                          theme="dark"
                          // hidden={false}
                          placement="top"
                          title={item.title}
                        > */}
                        <Button
                          key={`commonly-item-${item.menuId}`}
                          className={defaultGetClassName('content-button')}
                          onClick={() => this.handleJump(item.menuId)}
                        >
                          {item.title}
                        </Button>
                        {/* </Tooltip> */}{' '}
                        <Icon
                          type="star"
                          className={defaultGetClassName('content-icon')}
                          onClick={() =>
                            updateUserDbd(
                              userDbdMenus.findIndex(
                                temp => temp.menuId === item.menuId,
                              ) === -1
                                ? userDbdMenus
                                    .concat({ menuId: item.menuId })
                                    .map(tem => ({ menuId: tem.menuId }))
                                : userDbdMenus
                                    .filter(temp => temp.menuId !== item.menuId)
                                    .map(tem => ({ menuId: tem.menuId })),
                            )
                          }
                        />
                      </span>
                    ))}
                </div>
              </>
            )}
          </Row>
        </Spin>
      </>
    );
  }
}
