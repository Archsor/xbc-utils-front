import React from 'react';
import { Icon } from 'choerodon-ui';
import { Tooltip } from 'choerodon-ui/pro';
// import { withRouter } from 'dva/router';
import { connect } from 'dva';

import intl from '../../../../../utils/intl';
import { openTab } from '../../../../../utils/menuTab';
import notification from '../../../../../utils/notification';
import { getResponse, setSession } from '../../../../../utils/utils';
import { endTrace, getTraceStatus, startTrace } from '../../../../../services/traceLogService';

import { loadTraceLogAsync, watchTraceLogSetComponent } from '../../../../../customize/traceLog';
import formatterCollections from '../../../../../utils/intl/formatterCollections';

const TraceComp = (props) => {
  const { onTrace = (e) => e, hasHims, isStart } = props;
  return hasHims ? (
    <Tooltip
      title={
        !isStart
          ? intl.get('hadm.traceLog.view.title.start').d('启动日志追溯分析')
          : intl.get('hadm.traceLog.view.title.end').d('结束日志追溯分析')
      }
      // theme="dark"
    >
      <Icon
        type={isStart ? 'pause_circle_outline' : 'play_circle_outline'}
        onClick={onTrace}
        style={{
          color: isStart ? '#ff0000' : 'inherit',
          fontSize: '20px',
          cursor: 'pointer',
          lineHeight: 1,
          marginRight: '12px',
        }}
      />
    </Tooltip>
  ) : null;
};

class DefaultTraceLog extends React.Component {
  state = {
    hasHims: false,
    traceStatus: false,
    // eslint-disable-next-line react/no-unused-state
    traceGroupId: undefined,
  };

  componentDidMount() {
    this.unListener = watchTraceLogSetComponent(() => {
      this.importCard().then((res) => {
        if (res) {
          this.setState({
            hasHims: true,
          });
        } else {
          this.setState({
            hasHims: false,
          });
        }
      });
    }, true);
  }

  componentWillUnmount() {
    if (this.unListener) {
      this.unListener();
    }
  }

  handleTrace = () => {
    return getTraceStatus().then((_res) => {
      const res = getResponse(_res);
      if (res) {
        this.handleTraceEnd();
      } else {
        this.handleTraceStart();
      }
    });
  };

  handleTraceStart = () => {
    // const { dispatch } = this.props;

    return startTrace().then((_res) => {
      const res = getResponse(_res);
      if (res) {
        // 启动成功后，此时trace状态为启动,并清除历史记录
        sessionStorage.removeItem('traceLog');
        // dispatch({
        //   type: 'global/updateState',
        //   payload: { traceGroupId: undefined, traceStatus: true },
        // });
        this.setState({
          // eslint-disable-next-line react/no-unused-state
          traceGroupId: undefined,
          traceStatus: true,
        });
        notification.success();
      }
    });
  };

  handleTraceEnd = () => {
    // const { dispatch } = this.props;
    endTrace().then((_res) => {
      const res = getResponse(_res);
      if (res) {
        const { traceList = [], traceGroupId } = res;
        // 缓存数据到session
        setSession('traceLog', traceList);
        notification.success();
        // 启动结束后，此时trace状态为false
        this.setState({
          // eslint-disable-next-line react/no-unused-state
          traceGroupId,
          traceStatus: false,
        });
        // 清除  traceGroupId，5分钟后控制导出不可点击
        setTimeout(() => {
          this.setState({
            // eslint-disable-next-line react/no-unused-state
            traceGroupId: null,
          });
        }, 300000);
        openTab({
          key: '/hadm/trace-log',
          path: '/hadm/trace-log/list',
          title: intl.get('hadm.traceLog.view.title').d('日志追溯分析'),
        });
      }
    });
  };

  importCard = async () => {
    let loadCard = null;
    try {
      loadCard = await loadTraceLogAsync('TraceLog');
    } catch (e) {
      loadCard = null;
    }
    return loadCard;
  };

  render() {
    const { hasHims, traceStatus } = this.state;
    return <TraceComp hasHims={hasHims} onTrace={this.handleTrace} isStart={traceStatus} />;
  }
}

export default formatterCollections({
  code: ['hadm.traceLog'],
  loadingComponent: null,
})(connect()(DefaultTraceLog));
