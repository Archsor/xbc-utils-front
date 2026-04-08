import React, { useState } from 'react';
import { Tooltip } from 'choerodon-ui/pro';

import Icons from '../../../../../components/Icons';
import styles from './index.less';

const TooltipContent = ({
  entryName,
  entryCategory,
  handleClick = () => {},
  icon,
  iconstyle,
  popoverClassName,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const handleMouseEnter = (event) => {
    // 当clientWidth与scrollWidth不相等时 说明文本长度超出可展示长度 已触发text-overflow:ellipsis
    if (entryCategory !== 'MENU') {
      setShowTooltip(!(event.currentTarget.clientWidth === event.currentTarget.scrollWidth));
    } else {
      setShowTooltip(true);
    }
  };
  return (
    <Tooltip mouseEnterDelay={0.5} title={entryName} hidden={!showTooltip}>
      <div
        className={popoverClassName || styles.popover}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => {
          setShowTooltip(false);
        }}
      >
        <Icons type={icon || 'xinxitishi'} size={18} style={iconstyle} />
        <span onMouseEnter={handleMouseEnter}>{entryCategory !== 'MENU' && entryName}</span>
      </div>
    </Tooltip>
  );
};
export default TooltipContent;
