import React from 'react';
import { Tooltip } from 'choerodon-ui/pro';
import Icons from 'components/Icons';
import intl from 'utils/intl';
import { getStyle } from '../utils';

class MainMenuItem extends React.Component {
  state = {
    tooltipShow: false,
  };

  render() {
    const { menu, renderIcon } = this.props;

    return (
      <>
        {renderIcon && (
          <span className={getStyle('menu-icon')} style={{ marginRight: 8 }}>
            <Icons type={menu.icon || 'system-management'} style={{ fontSize: '16px' }} />
          </span>
        )}
        <Tooltip
          title={menu.name && intl.get(menu.name).d(menu.title)}
          hidden={!this.state.tooltipShow}
          placement="topLeft"
        >
          <span
            className={getStyle('menu-text')}
            onMouseEnter={(event) => {
              // 当clientWidth与scrollWidth不相等时 说明文本长度超出可展示长度 已触发text-overflow:ellipsis

              this.setState({
                tooltipShow: !(event.currentTarget.clientWidth === event.currentTarget.scrollWidth),
              });
            }}
            onMouseLeave={() => {
              this.setState({
                tooltipShow: false,
              });
            }}
          >
            {(menu.name && intl.get(menu.name).d(menu.title)) || '...'}
          </span>
        </Tooltip>
      </>
    );
  }
}
export default MainMenuItem;
