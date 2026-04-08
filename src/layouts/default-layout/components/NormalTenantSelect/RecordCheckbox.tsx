import React from 'react';
import { CheckBox } from 'choerodon-ui/pro';

export default class RecordCheckbox extends React.Component<any> {
  handleClick = () => {
    const { record, onClick } = this.props;
    onClick(record);
  };

  render() {
    const { record, ...rest } = this.props;
    return (
      <div onClick={this.handleClick}>
        <CheckBox name="tenantListCheck" {...rest} />
      </div>
    );
  }
}
