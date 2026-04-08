import React from 'react';
import { CheckBox } from 'choerodon-ui/pro';

export default class RecordCheckbox extends React.Component<{
  record: any;
  onClick: Function;
}> {
  handleClick = () => {
    const { record, onClick } = this.props;
    onClick(record);
  };

  render() {
    const { record, ...rest } = this.props;
    return <CheckBox {...rest} onClick={this.handleClick} />;
  }
}
