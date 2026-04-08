/**
 *
 * 菜单帮助
 * @data: 2021/1/6
 * @author: jmy <mingyang.jin@hand-chian.com>
 * @copyright: Copyright (c) 2021, Hand
 */

import React, { useRef, useCallback, useEffect, useState, useMemo } from 'react';
import { message } from 'choerodon-ui';
import { Modal } from 'choerodon-ui/pro';
import Icons from '../../../../../components/Icons';
import intl from '../../../../../utils/intl';
import { getDvaApp, getEnvConfig } from '../../../../../utils/iocUtils';
import { getCurrentOrganizationId, getResponse, getAccessToken } from '../../../../../utils/utils';
import { queryFileList, queryToolTip } from '../../../../../services/api';
import help from '../../../../../assets/help.svg';
import TooltipContent from '../DefaultSuspensionBall/TooltipContent';

/**
 * 菜单帮助
 */
const DefaultHelpIcon = (props) => {
  // TODO: 不想重新渲染应该使用useRef，作为存储数据的手段
  const [that] = useState({
    clientX: 0,
    clientY: 0,
    flag: true,
  });

  const divRef = useRef(null);

  const { style, isOnlyOne, entryDetail } = props;
  const { icon, entryName, entryCategory } = entryDetail;
  const handleMouseMove = useCallback((moveEvent) => {
    if (!that.firstMove) {
      that.flag = false;

      const element = divRef.current;
      const { clientX, clientY } = that;
      const { offsetLeft, offsetTop } = element;
      const { clientX: moveX, clientY: moveY } = moveEvent;
      const { innerHeight, innerWidth } = window;
      const left = Math.min(Math.max(offsetLeft + moveX - clientX, 10), innerWidth - 75);
      const top = Math.min(Math.max(offsetTop + moveY - clientY, 10), innerHeight - 22);
      that.clientX = left;
      that.clientY = top;

      Object.assign(element.style, {
        right: `${innerWidth - left + 10}px`,
        bottom: `${innerHeight - top + 10}px`,
      });
    } else {
      that.firstMove = false;
    }
  }, []);

  useEffect(() => {
    if (isOnlyOne) {
      window.addEventListener('mousedown', handleWindowMouseDown);
      window.addEventListener('mouseup', handleWindowMouseUp);
      return () => {
        window.removeEventListener('mousedown', handleWindowMouseDown);
        window.removeEventListener('mouseup', handleWindowMouseUp);
      };
    }
  }, []);

  const handleWindowMouseDown = useCallback(() => {
    that.flag = false;
    that.firstMove = true;
  }, []);

  const handleWindowMouseUp = useCallback(() => {
    window.removeEventListener('mousemove', handleMouseMove);
    that.firstMove = true;
  }, []);

  const handleMouseDown = useCallback((downEvent) => {
    downEvent.stopPropagation();
    downEvent.preventDefault();
    const element = divRef.current;
    if (element) {
      const { clientX, clientY } = downEvent;
      that.clientX = clientX - 10;
      that.clientY = clientY - 10;
      that.flag = true;
      that.firstMove = true;
      that.a = handleMouseMove;
      window.addEventListener('mousemove', handleMouseMove);
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    window.removeEventListener('mousemove', handleMouseMove);
    if (that.flag) {
      handleClick();
    }
  }, []);

  const { HZERO_HFLE, BKT_PLATFORM, API_HOST } = useMemo(() => getEnvConfig(), []);

  const handleClick = useCallback(() => {
    const state = getDvaApp()._store.getState();
    const { global: { menuLeafNode = [], activeTabKey, language } = {} } = state;
    const { helpType, helpValue } = menuLeafNode.find((item) => item.path === activeTabKey) || {};
    if (helpType === 'STATIC_TEXT') {
      queryToolTip({ textCode: helpValue, lang: language }).then((res) => {
        if (res) {
          handleOpen(res);
        }
      });
    } else if (helpType === 'LINK') {
      window.open(helpValue);
    } else if (helpType === 'PDF') {
      queryFileList({
        tenantId: getCurrentOrganizationId(),
        bucketName: BKT_PLATFORM,
        attachmentUUID: helpValue,
      }).then((res) => {
        if (getResponse(res)) {
          const url = res?.[0]?.fileUrl;
          // const params = [
          //   { name: 'bucketName', value: BKT_PLATFORM },
          //   { name: 'bucketDirectory', value: 'hpfm09' },
          //   { name: 'url', value: url },
          //   { name: 'watermarkCode', value: 'HIAM.MENU_HELP' },
          // ];
          // downloadFileByAxios({
          //   requestUrl: `${HZERO_HFLE}/v1/${getCurrentOrganizationId()}/watermark/with-config/url`,
          //   queryParams: params,
          // });
          window.open(
            `${API_HOST}${HZERO_HFLE}/v1/${getCurrentOrganizationId()}/watermark/with-config/url?bucketName=${BKT_PLATFORM}&bucketDirectory=hpfm09&watermarkCode=HIAM.MENU_HELP&url=${encodeURIComponent(
              url
            )}&access_token=${getAccessToken()}`
          );
        }
      });
    } else {
      message.info(intl.get('hzero.common.message.noHelp').d('该页面没有帮助文档'), 3, 'top');
    }
  }, []);

  const handleOpen = useCallback((res) => {
    Modal.open({
      drawer: false,
      key: 'help',
      destroyOnClose: true,
      closable: true,
      className: 'help-document',
      title: (
        <span>
          <img src={help} alt="help" />
          {intl.get('hzero.common.title.helpDocument').d('帮助文档')}
        </span>
      ),
      style: { width: 500, top: 0, right: 0 },
      resizable: true,
      mask: false,
      movable: true,
      autoCenter: false,
      children: (
        <div
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: res.text,
          }}
        />
      ),
      footer: null,
    });
  }, []);

  return isOnlyOne ? (
    <div
      style={{
        width: '1px',
        height: '1px',
        position: 'fixed',
        bottom: '110px',
        right: '80px',
        zIndex: '999',
        cursor: 'pointer',
        textAlign: 'center',
      }}
      ref={divRef}
    >
      <div
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        style={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          width: '85px',
          fontSize: '14px',
        }}
      >
        <Icons
          type={icon || 'xinxitishi'}
          size={24}
          style={{
            fontSize: '32px',
            background: 'white',
            lineHeight: '32px',
            color: 'black',
            ...style,
          }}
        />
        <span>{entryName}</span>
      </div>
    </div>
  ) : (
    <TooltipContent
      entryName={entryName}
      entryCategory={entryCategory}
      handleClick={handleClick}
      icon={icon}
      iconstyle={{
        background: 'white',
        marginRight: '10px',
        lineHeight: '18px',
        ...style,
      }}
    />
  );
};

export default DefaultHelpIcon;
