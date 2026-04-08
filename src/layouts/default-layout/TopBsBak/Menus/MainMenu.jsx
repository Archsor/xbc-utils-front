/**
 * @date: 2020-10-12
 * @author: jmy <mingyang.jin@hand-china.com>
 * @copyright Copyright (c) 2020, Hand
 */

import React, { useContext } from 'react';
import { Divider, Spin } from 'choerodon-ui';
import { uniq, isEmpty } from 'lodash';
import classNames from 'classnames';
import ScrollView from 'react-custom-scrollbars';

import { MenuContext, findMenuIndex } from './utils';
import intl from 'utils/intl';

import { defaultGetClassName } from '../utils';

// import MenuIcon from './MenuIcon';
import SubMenu from './SubMenu';
import CommonlyUsed from '../CommonlyUsed';

import nodata from '@/assets/no-data.svg';
// import { INDEX_ROUTE_PATH } from '../../../../../utils/config';

const MainMenu = () => {
  const [splitNumber, setSplitNumber] = React.useState([0]);
  const [currentNavMenu, setCurrentNavMenu] = React.useState({});

  const context = useContext(MenuContext);

  const {
    getClassName = defaultGetClassName,
    menus = [],
    leafMenus = [],
    updateUserDbd = (e) => e,
    userDbdMenus = [],
    activeMenus = [],
    menuLoad = false,
    menuQuickIndex = '',
    planeMenuVisible = false,
    history,
    handlePlaneMenuTrigger,
  } = context;

  React.useEffect(() => {
    if (menus && menus.length > 0 && !isEmpty(activeMenus)) {
      const parent = activeMenus[0]?.parent?.parent || activeMenus[0]?.parent || activeMenus[0];
      setCurrentNavMenu(parent);
    } else if (
      menus &&
      menus.length > 0 &&
      isEmpty(activeMenus)
      // && history.location.pathname === INDEX_ROUTE_PATH
    ) {
      if (!history.location.search) {
        setCurrentNavMenu({});
      } else if (menuQuickIndex) {
        const selectedMenu = menus.filter((item) => item.quickIndex === menuQuickIndex)[0] || {};
        setCurrentNavMenu(selectedMenu);
        setTimeout(() => {
          const source = document.querySelector(`[data-id='${selectedMenu.id}']`);
          if (source) {
            source.scrollIntoView({
              behavior: 'smooth',
            });
          }
        }, 0);
      }
    }
  }, [activeMenus]);

  React.useEffect(() => {
    if (planeMenuVisible) {
      const source = document.querySelector(`[data-id='${currentNavMenu.id}']`);
      if (source) {
        source.scrollIntoView();
      } else {
        const target = document.querySelector(`.${getClassName('menu')}`);
        if (target) {
          target.scrollTo(0, 0);
        }
      }
    }
  }, [planeMenuVisible]);

  React.useEffect(() => {
    if (menus.length > 0) {
      if (menus.length < 4) {
        setSplitNumber([0, 1, 2]);
      } else if (leafMenus.length > 0) {
        const count = Math.floor(leafMenus.length / 3);
        const a = findMenuIndex(
          menus,
          leafMenus[count].parent?.parent || leafMenus[count].parent || leafMenus[count]
        );
        const b = findMenuIndex(
          menus,
          leafMenus[count * 2].parent?.parent || leafMenus[count * 2].parent || leafMenus[count * 2]
        );
        setSplitNumber(uniq([0, a + 1, b + 1]));
      } else {
        const count = Math.floor(menus.length / 3);
        setSplitNumber([0, count, count * 2]);
      }
      if (menuQuickIndex) {
        const selectedMenu = menus.filter((item) => item.quickIndex === menuQuickIndex)[0] || {};
        setCurrentNavMenu(selectedMenu);
        setTimeout(() => {
          const source = document.querySelector(`[data-id='${selectedMenu.id}']`);
          if (source) {
            source.scrollIntoView({
              behavior: 'smooth',
            });
          }
        }, 0);
      }
    }
  }, [menus]);

  const handleClick = (item) => {
    setCurrentNavMenu(item);
    const source = document.querySelector(`[data-id='${item.id}']`);
    if (source) {
      source.scrollIntoView({
        behavior: 'smooth',
      });
    }
  };

  const renderThumb = ({ style, ...rest }) => {
    const thumbStyle = {
      backgroundColor: 'rgb(193, 193, 193)',
      borderRadius: '5px',
      width: '4px',
    };
    return <div style={{ ...style, ...thumbStyle }} {...rest} />;
  };

  const renderThumbRight = ({ style, ...rest }) => {
    const thumbStyle = {
      backgroundColor: 'rgb(193, 193, 193)',
      borderRadius: '5px',
      width: '4px',
    };
    return <div style={{ ...style, ...thumbStyle }} {...rest} />;
  };

  const renderView = ({ style, ...props }) => {
    const viewStyle = {
      overflow: 'hiddren',
      overflowY: 'scroll',
      marginBottom: 0,
    };
    return <div className="box" style={{ ...style, ...viewStyle }} {...props} />;
  };
  return (
    <>
      {/* eslint-disable-next-line no-nested-ternary */}
      {menuLoad ? (
        menus.length > 0 ? (
          <>
            <div className={getClassName('menu')}>
              <ScrollView
                style={{ width: 784 }}
                renderThumbVertical={renderThumb}
                thumbSize={160}
                renderView={renderView}
              >
                <div className={getClassName('commonly', 'used', 'container')}>
                  <CommonlyUsed {...context} />
                </div>
                <div className={getClassName('menu-container')}>
                  {splitNumber.map((item, index) => {
                    return (
                      <div key={index} className={getClassName('menu-main-container-column')}>
                        {menus
                          .slice(item, splitNumber[index + 1] ? splitNumber[index + 1] : undefined)
                          .map((temp) => {
                            return (
                              <div key={temp.id} className={getClassName('menu-main-container')}>
                                <div className={getClassName('menu-main')}>
                                  <div
                                    className={classNames({
                                      [getClassName('menu-main-content-active')]:
                                        currentNavMenu.id === temp.id,
                                      [getClassName('menu-main-content-unActive')]:
                                        currentNavMenu.id !== temp.id,
                                    })}
                                    data-id={temp.id}
                                  >
                                    {/* <MenuIcon style={{ fontSize: '15px' }} menu={temp} classPrefix={getClassName('menu-main')} /> */}
                                    <span className={getClassName('menu-main-content-title')}>
                                      {temp.title || (temp.name && intl.get(temp.name)) || '...'}
                                    </span>
                                  </div>
                                </div>
                                <Divider
                                  className={currentNavMenu.id === temp.id ? 'active-divider' : ''}
                                  style={
                                    currentNavMenu.id === temp.id
                                      ? { background: 'transparent' }
                                      : {}
                                  }
                                />
                                <SubMenu
                                  handlePlaneMenuTrigger={handlePlaneMenuTrigger}
                                  activeMenus={activeMenus}
                                  menu={temp.type !== 'root' ? { ...temp, children: [temp] } : temp}
                                  updateUserDbd={updateUserDbd}
                                  userDbdMenus={userDbdMenus}
                                />
                              </div>
                            );
                          })}
                      </div>
                    );
                  })}
                </div>
              </ScrollView>
            </div>

            <div className={getClassName('menu-main-container-column-right')}>
              <ScrollView
                style={{ width: 188, marginRight: -5 }}
                renderThumbVertical={renderThumbRight}
                thumbSize={160}
              >
                {menus.map((item) => {
                  return (
                    <div
                      className={classNames(getClassName('menu-main-content-right'), {
                        [getClassName('menu-main-content-right-active')]:
                          currentNavMenu.id === item.id,
                      })}
                      onClick={() => {
                        handleClick(item);
                      }}
                      key={item.id}
                    >
                      {item.title || (item.name && intl.get(item.name)) || '...'}
                    </div>
                  );
                })}
              </ScrollView>
            </div>
          </>
        ) : (
          <div className={getClassName('menu-svg')}>
            <img src={nodata} alt="no-data" />
            <div>{intl.get('hzero.common.basicLayout.noData').d('暂无菜单数据哦~')}</div>
          </div>
        )
      ) : (
        <Spin spinning size="large" className={getClassName('menu-spin')} />
      )}
    </>
  );
};

export default MainMenu;
