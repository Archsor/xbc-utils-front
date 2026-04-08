/**
 * 语言切换
 */
import React, { useMemo } from 'react';
import { connect } from 'dva';
import { isEmpty } from "lodash";
import { Icon, Progress } from 'choerodon-ui/pro';
import { Menu } from 'choerodon-ui';
import classNames from 'classnames';
import intl from '../../../../../utils/intl';
import styles from "./index.less";

const NewLanguageSelect = (props: any) => {
  const { onUpdateDefaultLanguage, language, supportLanguage = [] } = props;
  const value = useMemo(() => {
    if (supportLanguage?.length) {
      return supportLanguage?.find((item) => item.code === language)?.name || language;
    }
    return language;
  }, [supportLanguage, language]);
  const handleLanguageSelectChange = ({ key }) => {
    Promise.all([onUpdateDefaultLanguage({ language: key })]).then(() => {
      localStorage.setItem('__hzero_language__', key);
      const e: any = new Event('storage');
      e.key = '__hzero_language__';
      e.newValue = 'a';
      e.oldValue = 'b';
      window.dispatchEvent(e);
    });
  };
  return (
    <Menu
      className="default-language-select-dropdown"
      // selectedKeys={[`${(currentRole || {}).id}`]}
      onClick={handleLanguageSelectChange}
    >
      {isEmpty(supportLanguage) ? (
        <Menu.Item key="loading-spin">
          <Progress style={{ marginLeft: 16 }} type="loading" />
        </Menu.Item>
      ) : (
        <Menu.SubMenu
          className={styles['select-language-wrap']}
          title={
            <span className={styles['select-language']}>
              <span className="hzero-user-dropdown-label-color">
                <Icon type="language" />
                {intl.get('hzero.common.model.language').d('语言')}
              </span>
              <span className="hzero-user-dropdown-text-color">{value || ''}</span>
            </span>
          }
        >
          {supportLanguage.map((n) => (
            <Menu.Item
              key={n.code}
              className={classNames(styles['select-language-item'], 'hzero-user-submenu-item', {
                'hzero-user-submenu-item-active': language === n.code,
              })}
            >
              <div
                className={classNames(
                  styles['select-language-item-divider'],
                  'hzero-user-submenu-item-text'
                )}
              >{n.name}
              </div>
            </Menu.Item>
          ))}
        </Menu.SubMenu>
      )}
    </Menu>
  );
};

export default connect(
  ({ global = {}, loading = { effects: {} } }: any) => ({
    supportLanguage: global.supportLanguage, // 可供切换的语言
    language: global.language, // 当前的语言
    loading:
      loading.effects['global/changeLanguage'] ||
      loading.effects['global/updateDefaultLanguage'] ||
      loading.effects['global/querySupportLanguage'],
  }),
  (dispatch) => ({
    onUpdateDefaultLanguage: (payload: any) =>
      dispatch({
        type: 'global/updateDefaultLanguage',
        payload,
      }),
  })
)(NewLanguageSelect);
