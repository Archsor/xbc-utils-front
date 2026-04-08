import React, { useState } from 'react';
import { Bind } from 'lodash-decorators';
import { isEmpty } from 'lodash';
import { connect } from 'dva';
// import { Icon } from 'choerodon-ui';
import { getConfig } from 'hzero-boot';
import { getPrimaryColor } from '@hzero-front-ui/core';
import classNames from 'classnames';

import { getAccessToken } from 'utils/utils';
import { getCurrentUser } from 'utils/utils/user';
import styles from './index.less';
import { getComputedEntryList } from './utils';
import DefaultIcon from './DefaultIcon';
import { getEnvConfig } from 'utils/iocUtils';

const HelpIcon = ({ color = '#0840F8', ...otherProps }) => {
  return (
    <svg version="1.1" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg" {...otherProps}>
      <title>canvas</title>
      <defs>
        <path
          d="M30.1502034,21.1313764 C24.6369774,12.6744379 18.918865,9.62278956 13.3682923,11.0764593 C7.81771967,12.530129 7.14206514,19.5306754 7.81771967,27.1323554 C8.4933742,34.7340354 11.0186167,37.8888299 19.5536008,36.7048544 C28.0885849,35.520879 35.6634293,29.5883148 30.1502034,21.1313764 Z"
          id="p4sds"
        />
        <filter
          x="-24.6%"
          y="-22.9%"
          width="149.1%"
          height="145.8%"
          filterUnits="objectBoundingBox"
          id="fjovi"
        >
          <feMorphology radius="2" operator="erode" in="SourceAlpha" result="shadowSpreadInner1" />
          <feGaussianBlur stdDeviation="5" in="shadowSpreadInner1" result="shadowBlurInner1" />
          <feOffset dx="0" dy="0" in="shadowBlurInner1" result="shadowOffsetInner1" />
          <feComposite
            in="shadowOffsetInner1"
            in2="SourceAlpha"
            operator="arithmetic"
            k2="-1"
            k3="1"
            result="shadowInnerInner1"
          />
          <feColorMatrix
            values="0 0 0 0 1   0 0 0 0 1   0 0 0 0 1  0 0 0 1 0"
            type="matrix"
            in="shadowInnerInner1"
          />
        </filter>
      </defs>
      <g id="help-c13" stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
        <g id="help-g13">
          <circle id="help-sc13" fill={color} cx="25" cy="25" r="25" />
          <path
            d="M24.9669773,12.559203 C30.2409579,11.7805328 34.5931116,11.1201295 37.3972683,12.078908 C38.4318064,12.4326304 39.2414545,13.0177389 39.7784699,13.9337865 C40.3043918,14.8309108 40.5703803,16.0293426 40.5703803,17.595503 C40.5703803,22.1788867 39.293458,30.1209605 36.4219044,35.8759024 C35.3804548,37.9630939 34.1306183,39.7618389 32.6452903,40.9870467 C31.3795919,42.0310879 29.9424162,42.6529284 28.3179464,42.6529284 C24.3398452,42.6529284 20.9058925,40.3567209 18.3396415,37.1681401 C15.2493573,33.3284451 13.4031833,28.1770806 13.4031833,24.0000011 C13.4031833,20.2125683 13.9412122,17.6669408 15.6962707,15.9199804 C17.4453597,14.1789621 20.3605367,13.2393151 24.9669773,12.559203 Z"
            id="help-sc13"
            stroke="#FFFFFF"
          />
          <path
            d="M30.9844581,39.1101969 C34.2812902,39.3294832 38.4781162,32.6131576 41.4945358,27.7858773 C44.5109553,22.9585969 37.9920904,22.2517978 32.1526933,21.1185781 C26.3132962,19.9853583 23.5058194,20.7168552 23.5058194,26.360447 C23.5058194,32.0040387 27.6876259,38.8909106 30.9844581,39.1101969 Z"
            id="help-sc13"
            fill="#FFFFFF"
            transform="translate(32.881336, 29.890657) rotate(-32.000000) translate(-32.881336, -29.890657) "
          />
          <g id="help-scg13">
            <use fillOpacity="0.0987770774" fill="#FFFFFF" fillRule="evenodd" xlinkHref="#p4sds" />
            <use fill="black" fillOpacity="1" filter="url(#fjovi)" xlinkHref="#p4sds" />
          </g>
        </g>
      </g>
    </svg>
  );
};
@connect(({ loading, global }) => ({
  loading,
  entryList: global.entryList,
  accessToken: getAccessToken(),
  activeTabMenuId: global.activeTabMenuId,
  IMLoading: loading.effects['global/baseLazyInit'],
}))
export default class DefaultSuspensionBall extends React.Component {
  constructor(props) {
    super(props);
    this.divRef = (value) => {
      this.divRef.current = value;
      if (value) {
        value.addEventListener('mousedown', this.handleWindowMouseDown);
        value.addEventListener('mouseup', this.handleWindowMouseUp);
      }
    };
    this.imgRef = React.createRef();
    let { helpImg } = this.props;
    if (!helpImg) {
      const hzeroFloatIcon = getConfig('hzeroFloatImg');
      if (hzeroFloatIcon) {
        if (typeof hzeroFloatIcon === 'function') {
          helpImg = hzeroFloatIcon();
        } else {
          helpImg = hzeroFloatIcon;
        }
      }
    }
    this.state = {
      suspensionComponents: [],
      helpImg,
      style: {
        lineHeight: '32px',
        fontSize: '18px',
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        boxShadow: 'rgba(13, 26, 38, 0.2) 0px 4px 8px 0',
      },
      oldEntryList: [],
      // arrStyles: [],
      display: 'none',
      collapse: false,
      hasContent: false,
      primaryColor: getPrimaryColor(),
      // menuLayoutTheme: getCurrentUser()?.userThemeConfig?.menuLayoutTheme || 'nightingale',
    };
  }

  /**
   * 控制半受控属性 dataSource
   * 当 父组件 dataSource 改变时, 使用父组件的 dataSource, 之后都是本组件自己的dataSource
   * @param {Object} nextProps - 接收的属性
   * @param {Object} prevState - 上一个State
   */
  calcSuspensionCompoenents() {
    const { entryList = null } = this.props;
    if (entryList === null) {
      return null;
    }
    const { oldEntryList, style } = this.state;
    if (!isEmpty(entryList) && oldEntryList.length !== entryList.length) {
      const { userThemeConfig: { menuLayout = '' } = {} } = getCurrentUser();
      const menuLayoutFlag = !(
        menuLayout === 'leftSideCallout' ||
        menuLayout === 'side-all' ||
        menuLayout === 'horizontal'
      );

      const res = entryList.filter((temp) => {
        if (menuLayoutFlag) {
          return temp.entryCategory === 'MENU' || temp.entryCategory === 'FLOAT';
        }
        return temp.entryCategory === 'FLOAT';
      });

      if (!isEmpty(res)) {
        const newStyle = {
          ...style,
          width: '18px',
          height: '18px',
          fontSize: '18px',
          lineHeight: '18px',
          boxShadow: 'none',
        };
        const suspensionComponents = getComputedEntryList({
          entryList: res,
          // limits: 8,
          entryCategory: menuLayoutFlag ? 'FLOAT,MENU' : 'FLOAT',
          style: newStyle,
        }).map((item) => {
          // eslint-disable-next-line prefer-destructuring

          const { entryDetail } = item;

          if (!entryDetail) {
            return item;
          }

          // item.entryType === '50' ? 'HZERO.DGC' :

          let ele = item.value;

          if (entryDetail.entryType === '50') {
            ele = React.cloneElement(ele, {
              isMountAutoOpen: true,
            });

            const oldEle = ele;

            // eslint-disable-next-line react/no-unstable-nested-components
            const SuspensionItem = () => {
              const [isClicked, setIsClicked] = useState(false);

              if (isClicked) {
                return oldEle;
              }

              return (
                <DefaultIcon
                  onClick={() => setIsClicked(true)}
                  key={entryDetail.entryCode}
                  style={newStyle}
                  entryDetail={entryDetail}
                />
              );
            };
            ele = <SuspensionItem />;

            // eslint-disable-next-line no-param-reassign
            item.value = ele;
          }
          return item;
        });

        if (suspensionComponents.length > 0) {
          return {
            oldEntryList: entryList,
            suspensionComponents,
            // helpImg,
          };
        }
      } else {
        return {
          oldEntryList: entryList,
        };
      }
    }
    return null;
  }

  //  eslint-disable-next-line
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.state.hasContent) {
      return;
    }

    const { entryList = null } = nextProps;
    if (!entryList) {
      return;
    }

    if (entryList.find((item) => item.entryCategory === 'FLOAT' && item.enableFlag)) {
      this.setState({ hasContent: true });
    }
  }

  componentDidMount() {
    this.firstMove = true;

    const { dispatch } = this.props;
    dispatch({
      type: 'global/checkEntryDirectory',
    });
  }

  componentWillUnmount() {
    this.divRef.current?.removeEventListener('mousedown', this.handleWindowMouseDown);
    this.divRef.current?.removeEventListener('mouseup', this.handleWindowMouseUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
  }

  @Bind()
  handleWindowMouseDown() {
    this.flag = false;
    this.firstMove = true;
  }

  @Bind()
  handleWindowMouseUp() {
    window.removeEventListener('mousemove', this.handleMouseMove);
    this.handleMouseUp();
  }

  @Bind()
  handleClick() {
    const { display } = this.state;

    let initState = null;

    if (display === 'none') {
      const _initState = this.calcSuspensionCompoenents();
      if (_initState) {
        initState = _initState;
      }

      setTimeout(() => {
        window.addEventListener(
          'click',
          (e) => {
            e.stopPropagation();
            e.preventDefault();

            if (!this.divRef.current || !e.target) {
              return;
            }

            //   function isChildOf(child, parent) {
            //     let parentNode;
            //     if(child && parent) {
            //         parentNode = child.parentNode;
            //         while(parentNode) {
            //             if(parent === parentNode) {
            //                 return true;
            //             }
            //             parentNode = parentNode.parentNode;
            //         }
            //     }
            //     return false;
            // }

            // if(isChildOf(e.target, this.divRef.current) ) {
            //   return;
            // }

            this.setState({ display: 'none' });
          },
          { once: true }
        );
      }, 0);
    }

    this.setState({ ...initState, display: display ? '' : 'none' });
  }

  @Bind()
  handleMouseDown(downEvent) {
    const { collapse } = this.state;
    downEvent.stopPropagation();
    downEvent.preventDefault();
    const img = this.imgRef.current;
    if (!img) {
      return;
    }
    img.style.transition = `width 0.25s linear`;
    img.style.transform = `scale(0.8)`;
    img.style.animation = ``;
    if (collapse) {
      this.handleUnCollapse();
    } else {
      const element = this.divRef.current;
      if (element) {
        const { clientX, clientY } = downEvent;
        this.clientX = clientX - 10;
        this.clientY = clientY - 10;
        this.flag = true;
        this.firstMove = true;
        window.addEventListener('mousemove', this.handleMouseMove);
      }
    }
  }

  @Bind()
  handleMouseUp() {
    window.removeEventListener('mousemove', this.handleMouseMove);
    const img = this.imgRef.current;
    if (!img) {
      return;
    }
    img.style.transition = ``;
    img.style.transform = ``;
    img.style.animation = `${styles.scale2} 0.5s ease 1`;
    const { collapse } = this.state;
    if (this.flag && !collapse) {
      this.handleClick();
    }
  }

  @Bind()
  handleMouseMove(moveEvent) {
    const { collapse } = this.state;
    if (!this.firstMove && !collapse) {
      this.flag = false;

      const element = this.divRef.current;
      if (!element) {
        return;
      }
      const { clientX, clientY } = this;
      const { offsetLeft, offsetTop } = element;
      const { clientX: moveX, clientY: moveY } = moveEvent;
      const { innerHeight, innerWidth } = window;
      const left = Math.min(Math.max(offsetLeft + moveX - clientX, 10), innerWidth - 30);
      const top = Math.min(Math.max(offsetTop + moveY - clientY, 10), innerHeight - 30);
      this.clientX = left;
      this.clientY = top;
      Object.assign(element.style, {
        right: `${innerWidth - left + 10}px`,
        bottom: `${innerHeight - top + 7.5}px`,
      });
    } else if (!collapse) {
      this.firstMove = false;
    }
  }

  // @Bind()
  // handleMouseEnter() {
  //   const { collapse } = this.state;
  //   if (collapse) {
  //     const element = this.divRef.current;
  //     Object.assign(element.style, {
  //       right: `30px`,
  //       transition: 'all 0.2s',
  //     });
  //   }
  // }

  // @Bind()
  // handleMouseLeave() {
  //   const { collapse } = this.state;
  //   if (collapse) {
  //     const element = this.divRef.current;
  //     Object.assign(element.style, {
  //       right: `20px`,
  //       transition: 'none',
  //     });
  //   }
  // }

  // @Bind()
  // handleCollapse(e) {
  //   e.preventDefault();
  //   e.stopPropagation();
  //   const element = this.divRef.current;
  //   Object.assign(element.style, {
  //     right: `20px`,
  //   });
  //   this.setState({ collapse: true });
  // }

  @Bind()
  handleUnCollapse() {
    const element = this.divRef.current;
    if (!element) {
      return;
    }
    Object.assign(element.style, {
      right: `80px`,
      transition: 'none',
    });
    this.setState({ collapse: false, display: '' });
  }

  render() {
    // return <div>aaa</div>;
    const { suspensionComponents, display, collapse, helpImg, hasContent, primaryColor } =
      this.state;

    if (!hasContent) {
      return null;
    }

    const { activeTabMenuId } = this.props;
    const {
      configureParams: { suspensionballStyle },
    } = getEnvConfig();
    // [...(Array.from({ length: 20 }).map((_item, _index) => {return { key: `${_index}`, value: `item_${_index}`}; } )), ...suspensionComponents].

    return (
      <div
        style={{
          width: '1px',
          height: '1px',
          position: 'fixed',
          zIndex: '999',
          cursor: 'pointer',
          textAlign: 'center',
          bottom: '110px',
          right: '40px',
          ...suspensionballStyle,
        }}
        className="suspension-ball-container"
        ref={this.divRef}
      >
        <div
          className={classNames(styles['suspension-ball-main-icon-container'], {
            [styles['suspension-ball-main-icon-container-collapse']]: collapse,
          })}
          onMouseDown={this.handleMouseDown}
        >
          {helpImg ? (
            React.cloneElement(helpImg, {
              ref: this.imgRef,
              // style: { width: '40px', height: '40px' },
              alt: 'help',
            })
          ) : (
            <div
              ref={this.imgRef}
              className={styles['suspension-ball-main-icon-img']}
              // src={nightingaleSvg}
              style={{ width: '40px', height: '40px' }}
              alt="help"
            >
              <HelpIcon color={primaryColor} />
            </div>
          )}
        </div>
        <div
          style={display ? { display: 'none', opacity: 0, zIndex: -1 } : {}}
          className={styles['suspension-ball-item-container-icon']}
        />
        <div
          style={display ? { display: 'none', opacity: 0, zIndex: -1 } : {}}
          className={styles['suspension-ball-item-container']}
        >
          {suspensionComponents.map((item) => {
            return (
              <div
                key={item.key}
                style={
                  // eslint-disable-next-line no-nested-ternary
                  isEmpty(item.assignedMenu)
                    ? {}
                    : !item.assignedMenu.includes(activeTabMenuId)
                    ? { opacity: 0, display: 'none', zIndex: -1 }
                    : {}
                }
                className={styles['suspension-ball-item']}
              >
                <div className={styles['suspension-ball-item-value']}>{item.value}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
}
