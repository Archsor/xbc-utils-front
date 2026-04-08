/**
 *
 * 非自定义悬浮球逻辑
 * @data: 2021/1/6
 * @author: jmy <mingyang.jin@hand-chian.com>
 * @copyright: Copyright (c) 2021, Hand
 */

import React, { useCallback, useState } from 'react';
import { getComponent } from 'umi';
import { Tooltip } from 'choerodon-ui/pro';
import { routerRedux } from 'dva/router';
import { connect } from 'dva';
import Icons from 'components/Icons';

import request from 'utils/request';
import { getDvaApp } from 'utils/iocUtils';
import notification from 'utils/notification';
import { getCurrentOrganizationId, getResponse } from 'utils/utils';

import styles from './index.less';

/**
 * 菜单帮助
 */
const DefaultIcon = (props) => {
  const [spinning, setSpinning] = useState(props.spinning);
  const [showTooltip, setShowTooltip] = useState(false);
  const { style, entryDetail, menuLoad, onClick } = props;
  const {
    entryType,
    entryValue,
    entryMethod = 'get',
    entryParameter,
    entryName,
    icon,
    entryCategory,
  } = entryDetail;
  const [mfComponentEle, setMfComponentEle] = useState(null);

  const handleClick = useCallback(async () => {
    if (entryType === '40') {
      return;
    }

    if (entryType === '30') {
      window.open(entryValue);
    } else if (entryType === '20') {
      const queryIndex = entryValue.indexOf('?');
      const { dispatch } = getDvaApp()._store;
      dispatch(
        routerRedux.push({
          pathname: queryIndex === -1 ? entryValue : entryValue.substr(0, queryIndex),
          search: queryIndex === -1 ? '' : entryValue.substr(queryIndex + 1),
        })
      );
    } else if (entryType === '10') {
      if (!spinning) {
        return;
      }
      const organizationRe = /\{organizationId\}|\{tenantId\}/g;
      let url = entryValue;
      if (organizationRe.test(entryValue)) {
        url = entryValue.replace(organizationRe, getCurrentOrganizationId());
      }
      setSpinning(true);
      const payload = {
        method: entryMethod.toUpperCase(),
      };
      let obj = {};
      try {
        obj = JSON.parse(entryParameter || '{}');
      } catch (e) {
        console.error(e);
      }

      if (entryMethod === 'get') {
        payload.params = obj;
      } else {
        payload.body = obj;
      }
      request(url, payload)
        .then((res) => {
          setSpinning(false);
          if (getResponse(res)) {
            notification.success();
          }
        })
        .catch(() => {
          setSpinning(false);
        });
    } else {
      // entryType === '60' || entryType === '70' || entryType === '80'
      let MfCode =
        {
          60: 'HZERO.CHAT',
          70: 'HZERO.QA',
          80: 'HZERO.DGC',
        }[entryType] || entryType;

      if (entryType === '50') {
        MfCode = entryDetail.entryCode;
      }

      setSpinning(true);

      let MMfComponent = await getComponent('_custom-suspension-component', MfCode);

      MMfComponent = MMfComponent?.default || MMfComponent;

      if (MMfComponent) {
        const entryDetail2 = { ...entryDetail, entryCode: MfCode };
        const _mfComponentEle = (
          <MMfComponent {...props} entryDetail={entryDetail2} isMountAutoOpen />
        );
        setMfComponentEle(_mfComponentEle);
      }

      setSpinning(false);
    }
  }, []);
  const handleMouseEnter = (event) => {
    // 当clientWidth与scrollWidth不相等时 说明文本长度超出可展示长度 已触发text-overflow:ellipsis
    if (entryCategory !== 'MENU') {
      setShowTooltip(!(event.currentTarget.clientWidth === event.currentTarget.scrollWidth));
    } else {
      setShowTooltip(true);
    }
  };

  if (mfComponentEle) {
    return mfComponentEle;
  }

  return menuLoad ? (
    <div
      style={{
        cursor: spinning ? 'not-allowed' : 'pointer',
      }}
    >
      <Tooltip mouseEnterDelay={0.5} title={entryName} hidden={!showTooltip}>
        <div
          className={styles.popover}
          style={!spinning && !icon ? { alignItems: 'center' } : {}}
          onClick={onClick || handleClick}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={() => setShowTooltip(false)}
        >
          {/* eslint-disable-next-line no-nested-ternary */}
          {spinning ? (
            <Icons
              type="icon_loading"
              size={18}
              style={{
                cursor: 'not-allowed',
                color: '#CCC',
                background: 'white',
                marginRight: '10px',
                fontSize: '18px',
                lineHeight: '18px',
                ...style,
              }}
            />
          ) : (
            <Icons
              type={icon || 'multi'}
              size={18}
              style={{
                background: 'white',
                marginRight: entryCategory !== 'MENU' ? '10px' : '0px',
                fontSize: '18px',
                lineHeight: '18px',
                ...style,
              }}
            />
          )}
          <span onMouseEnter={handleMouseEnter} style={spinning ? { color: '#CCC' } : {}}>
            {entryCategory !== 'MENU' && entryName}
          </span>
        </div>
      </Tooltip>
    </div>
  ) : (
    <div
      style={{
        cursor: 'not-allowed',
      }}
      className={styles.popover}
    >
      <Icons
        type={icon || 'multi'}
        size={18}
        style={{
          cursor: 'not-allowed',
          color: '#CCC',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          lineHeight: '18px',
          fontSize: '18px',
          marginRight: '10px',
          ...style,
        }}
      />
      <span style={{ color: '#CCC' }}>{entryCategory !== 'MENU' && entryName}</span>
    </div>
  );
};

export default connect(({ global = {} }) => ({
  menuLoad: global.menuLoad,
}))(DefaultIcon);
