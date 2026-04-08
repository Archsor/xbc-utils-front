import React from 'react';
import { Icon, message } from 'choerodon-ui';
import { Tooltip, Modal } from 'choerodon-ui/pro';
import copy from 'copy-to-clipboard';
// import { connect } from 'dva';

import intl from '../../../../../utils/intl';

const TraceComp = (props) => {
  const { onTrace = (e) => e, hasTrace, isStart } = props;
  return hasTrace ? (
    <Tooltip
      title={
        !isStart
          ? intl.get('hzero.common.view.title.apmTraceStart').d('启动服务链路追踪')
          : intl.get('hzero.common.view.title.apmTraceStop').d('结束服务链路追踪')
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
    // hasTrace: false,
    isStart: false,
  };

  handleTrace = () => {
    const { isStart } = this.state;
    if (isStart) {
      this.handleTraceEnd();
    } else {
      this.handleTraceStart();
    }
  };

  handleTraceStart = () => {
    window.ClientMonitor.startTrace();
    this.setState({ isStart: true });
  };

  handleTraceEnd = () => {
    const contextId = window.ClientMonitor.stopTrace();
    this.setState({ isStart: false });
    Modal.confirm({
      style: { width: '500px' },
      title: intl
        .get('hzero.common.view.title.apmTrace', { contextId })
        .d(` 服务链路追踪上下文：${contextId} `),
      children: (
        <div>
          {intl
            .get('hzero.common.view.message.apmTrace', { contextId })
            .d(
              ` 请将此时段操作产生的服务链路追踪上下文提供给系统管理员（例如，拷贝后附带到问题工单中一并提交），帮助排查及定位您在开启追踪及结束追踪这一时段操作过程中遇到的系统问题`
            )}
        </div>
      ),
      // footer: null,
      cancelText: intl.get('hzero.common.button.copy').d('复制'),
      // eslint-disable-next-line no-unused-vars
      onCancel: (_) => {
        this.handleCopy(contextId);
        return false;
      },
    });
  };

  handleCopy = (res) => {
    copy(res);
    if (copy(res) && res) {
      message.success(<span>{intl.get('hadm.apiTest.view.message.copy').d('复制成功')}</span>);
    } else {
      message.error(<span>{intl.get('hadm.apiTest.view.message.copyFail').d('复制失败')}</span>);
    }
  };

  render() {
    const { hasTrace, isStart } = this.state;
    return <TraceComp onTrace={this.handleTrace} hasTrace={hasTrace} isStart={isStart} />;
  }
}

export default DefaultTraceLog;
