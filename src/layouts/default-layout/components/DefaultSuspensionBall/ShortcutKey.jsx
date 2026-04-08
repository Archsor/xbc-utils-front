/**
 *
 * 快捷键提示弹窗
 * @data: 2021/6/7
 * @author: Nemo <yingbin.jiang@hand-chian.com>
 * @copyright: Copyright (c) 2021, Hand
 */

import React, { useCallback } from 'react';
import { Modal } from 'choerodon-ui/pro';
import intl from '../../../../../utils/intl';
import help from '../../../../../assets/help.svg';
import TooltipContent from './TooltipContent';
import { queryStaticText } from '../../../../../services/api';

const DefaultHelpIcon = (props) => {
  const { style, entryDetail } = props;
  const { icon, entryName, entryCategory } = entryDetail;

  const handleClick = useCallback(() => {
    queryStaticText('HZERO.SHORTCUT_KEY').then((res) => {
      if (res) {
        handleOpen(res);
      }
    });
  }, []);

  const handleOpen = useCallback((res) => {
    Modal.open({
      key: 'help',
      destroyOnClose: true,
      closable: true,
      title: (
        <span>
          <img src={help} alt="help" style={{ width: 50, height: 40 }} />
          {intl.get('hzero.common.title.shortcutkey').d('快捷键说明')}
        </span>
      ),
      style: { width: 800 },
      mask: false,
      movable: true,
      autoCenter: true,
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
  return (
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
