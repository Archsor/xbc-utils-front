/**
 * 监听 websocket
 */

import React from 'react';
import { isEmpty } from 'lodash';
import { connect } from 'dva';
import { Bind } from 'lodash-decorators';
import { Button } from 'choerodon-ui/pro';
import { dynamic } from '@umijs/runtime';
// @ts-ignore
import uuid from 'uuid/v4';
// import ReactMarkdown from 'react-markdown/with-html';

import Icons from 'components/Icons';
import webSocketManager from 'utils/webSoket';
import notification from 'utils/notification';
import { getCurrentOrganizationId } from 'utils/utils';
import { openTab } from 'utils/menuTab';
import intl from 'utils/intl';
import { sanitizeHtml } from 'utils/renderer';
// import { getEnvConfig } from '../../../../../utils/iocUtils';

const ReactMarkdown = dynamic({
  loader: () => import('react-markdown/with-html'),
  loading: () => null,
});
// const ReactMarkdown = () => null;

class DefaultListenWebSocket extends React.Component {
  componentDidMount() {
    // const { configureParams } = getEnvConfig();
    // const publicKeyLoadTime = configureParams?.publicKeyLoadTime || 2000;
    // setTimeout(() => {
    // }, publicKeyLoadTime);
    this.initWebSocket();
    // eslint-disable-next-line react/no-unused-class-component-methods
    this.webSocketManagerListen = (messageData) => {
      const { saveNotices, count } = this.props;
      const { message } = messageData;
      const messageJson = isEmpty(message) ? undefined : JSON.parse(message);
      if (!isEmpty(messageJson)) {
        const {
          tenantId,
          number,
          content,
          subject,
          fixed = false,
          templateEditType,
          voice,
        } = messageJson;
        let newCount = count;
        if (tenantId === 0) {
          newCount = Number(count) + Number(number);
        } else if (tenantId === getCurrentOrganizationId()) {
          newCount = Number(count) + Number(number);
        }
        saveNotices({ count: newCount > 0 ? newCount : 0 });
        if (Number(number) > 0) {
          if (voice) {
            this.speak(`${intl.get('hzero.common.basicLayout.voiceMessage').d('您有新的消息')}`);
          }

          const key = uuid();
          if (subject && content) {
            const reg =
              /(<a)([\s]+|[\s]+[^<>]+[\s]+)(href=)("(inner:\/\/)([^<>"']*)"|'(inner:\/\/)([^<>"']*)')([^<>]*>)/g;
            const displayContent = content?.replace(reg, (...args) => {
              const url = args[6] || args[8];
              return `${args[1]}${
                args[2]
              } onclick="window.top.dvaApp._history.push('${
                !url?.startsWith('/') ? '/' : ''
              }${url}');window.closeNotification('${key}')"${args[9]}`;
            });
            notification.info({
              key,
              icon: <span />,
              message: (
                <span>
                  {templateEditType !== 'MD' ? (
                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(subject) }} />
                  ) : (
                    <ReactMarkdown source={subject} escapeHtml={false} />
                  )}
                </span>
              ),
              description: (
                <div>
                  {templateEditType !== 'MD' ? (
                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(displayContent) }} />
                  ) : (
                    <ReactMarkdown source={displayContent} escapeHtml={false} />
                  )}
                  {fixed && (
                    <div style={{ textAlign: 'right' }}>
                      <Button
                        onClick={() => {
                          this.handleClose(key);
                        }}
                      >
                        {intl.get('hzero.common.button.close').d('关闭')}
                      </Button>
                    </div>
                  )}
                </div>
              ),
              className: 'request html',
              duration: fixed ? null : 5,
            });
          } else {
            notification.info({
              key,
              icon: <span />,
              message: (
                <>
                  <Icons
                    type="bell"
                    width={30}
                    height={30}
                    size={30}
                    color="red"
                    style={{ position: 'relative', top: 4, right: 15 }}
                  />
                  {intl.get('hzero.common.basicLayout.newMessage').d('您有新的消息')}
                </>
              ),
              description: (
                <a
                  onClick={() => {
                    this.handleClick(key);
                  }}
                  style={{ paddingLeft: 35 }}
                >
                  {intl.get('hzero.common.basicLayout.watchMessage').d('查看消息')}
                </a>
              ),
              className: 'request info',
            });
          }
        }
      }
    };
    webSocketManager.addListener('hzero-web', this.webSocketManagerListen);
  }

  componentWillUnmount() {
    webSocketManager.destroyWebSocket();
    webSocketManager.removeListener('hzero-web', this.webSocketManagerListen);
  }

  // eslint-disable-next-line camelcase
  UNSAFE_componentWillReceiveProps(nextProps) {
    const { publicKeyLoad } = nextProps;
    if (this.props.publicKeyLoad === publicKeyLoad) {
      return;
    }
    if (publicKeyLoad) {
      // FIXME: 但函数有可能重复执行
      this.initWebSocket();
    }
  }

  // componentDidUpdate() {
  //   const { publicKeyLoad } = this.props;
  //   if (publicKeyLoad) {
  //     // FIXME: 但函数有可能重复执行
  //     this.initWebSocket();
  //   }
  // }

  // 多次执行不会重复建立连接
  @Bind()
  initWebSocket() {
    // 防止已经建立长连接，但建立失败还会执行函数。
    // 只有状态为unInit才能执行
    if (webSocketManager.socketStatus === 0) {
      webSocketManager.initWebSocket();
    }
  }

  @Bind()
  speak(sentence) {
    // 生成需要语音朗读的内容
    const utterance = new SpeechSynthesisUtterance(sentence);
    // 由浏览器发起语音朗读的请求
    window.speechSynthesis.speak(utterance);
  }

  @Bind()
  handleClick(key) {
    openTab({
      key: '/hmsg/user-message',
      path: '/hmsg/user-message/list',
      title: 'hzero.common.title.userMessage',
      icon: undefined,
      closable: true,
      search: '?tabKey=message',
    });
    this.handleClose(key);
  }

  @Bind()
  handleClose(key) {
    notification.close(key);
  }

  render() {
    return null;
  }
}

export default connect(
  ({ global = {} }) => ({
    count: global.count,
    publicKeyLoad: global.publicKeyLoad,
  }),
  (dispatch) => ({
    saveNotices: (payload) =>
      dispatch({
        type: 'global/updateState',
        payload,
      }),
  })
)(DefaultListenWebSocket);
