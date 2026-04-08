import classNames from 'classnames';
// import { Spin } from 'choerodon-ui/pro';
import { Icon } from 'choerodon-ui';
import React from 'react';
import NormalWrapDropdown from '../NormalWrapDropdown';
// import Icons from '../../../../../components/Icons';
import DefaultIcon from '../DefaultSuspensionBall/DefaultIcon';

const emptyArrar = [];
// 导航栏-更多
const HeaderMoreDropdown = ({ getHeaderClassName, extraLeft }) => {
  const [dropdownVisible2, handleDropdownVisibleChange2] = React.useState(false);

  const [items, setItems] = React.useState(emptyArrar);

  const extraLeftRef = React.useRef(null);

  React.useEffect(() => {
    if ((items === emptyArrar || extraLeftRef.current !== extraLeft) && dropdownVisible2) {
      setItems(
        // extraLeft,
        extraLeft.map((i) => {
          const entryDetail = i.ele.props.entryDetail || {};

          const newEle = React.cloneElement(i.ele, {
            loadingEle: (
              <DefaultIcon
                key={entryDetail.entryCode}
                spinning
                style={i.ele.props.style}
                entryDetail={entryDetail}
              />
              // <Spin spinning size="small">
              //   <div>
              //     {entryDetail.icon ? <Icons type={entryDetail.icon} /> : null}
              //     <span style={{ marginLeft: '10px' }}>{entryDetail.entryName}</span>
              //   </div>
              // </Spin>
            ),
            key: i.key,
          });

          return {
            key: i.key,
            ele: newEle,
          };
        })
      );
    }
    extraLeftRef.current = extraLeft;
  }, [dropdownVisible2, extraLeft]);

  // return null;

  return (
    <NormalWrapDropdown
      key="__EXTRA_LEFT__"
      menuClassName={classNames(getHeaderClassName('right', 'item', 'extra', 'dropdown'))}
      host={
        <span
          style={{ marginRight: '12px' }}
          className={classNames(
            getHeaderClassName('right', 'item'),
            getHeaderClassName('right', 'item', 'avatar')
          )}
        >
          <span className={getHeaderClassName('right', 'item', 'avatar', 'name')}>
            <Icon
              type="more_horiz"
              className={getHeaderClassName('right', 'item', 'avatar', 'name', 'realName')}
            />
          </span>
        </span>
      }
      items={items}
      visible={dropdownVisible2}
      onVisibleChange={handleDropdownVisibleChange2}
    />
  );
};

export default HeaderMoreDropdown;
