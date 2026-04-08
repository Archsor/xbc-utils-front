/**
 * 语言切换
 */
import React from 'react';
import { Select } from 'choerodon-ui/pro';
import { connect } from 'dva';
import { Bind } from 'lodash-decorators';
import classNames from 'classnames';
import styles from './index.less';

class DefaultLanguageSelect extends React.PureComponent<any, any> {
  @Bind()
  handleLanguageSelectChange(language: string) {
    const { onUpdateDefaultLanguage } = this.props;
    Promise.all([onUpdateDefaultLanguage({ language })]).then(() => {
      localStorage.setItem('__hzero_language__', language);
      const e: any = new Event('storage');
      e.key = '__hzero_language__';
      e.newValue = 'a';
      e.oldValue = 'b';
      window.dispatchEvent(e);
    });
  }

  render() {
    const { language, supportLanguage = [], className } = this.props;

    return (
      <div className={styles['language-select-wrapper']}>
        <Select
          className={classNames('select-no-border', 'default-language-select', className)}
          value={language}
          onChange={this.handleLanguageSelectChange}
          clearButton={false}
          dropdownMenuStyle={{
            padding: 0,
            fontSize: 14,
          }}
        >
          {supportLanguage.map((locale: any) => (
            <Select.Option
              key={locale.code}
              value={locale.code}
              className="header-container-language"
            >
              {locale.name}
            </Select.Option>
          ))}
        </Select>
      </div>
    );
  }
}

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
)(DefaultLanguageSelect);
