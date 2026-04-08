import React from 'react';
import { connect } from 'dva';
import DefaultDataHierarchiesSelect from './index';

const NewDataHierarchiesList = ({ hierarchicalSelectList }) => {
  if (!hierarchicalSelectList || hierarchicalSelectList.length === 0) {
    return [];
  }

  return hierarchicalSelectList.map((item) => {
    return (
      <DefaultDataHierarchiesSelect
        key={item.dataHierarchyCode}
        dataHierarchyCode={item.dataHierarchyCode}
      />
    );
  });
};

const WithDataDH = connect(({ user = {} }) => ({
  hierarchicalSelectList: user.hierarchicalSelectList, // 数据层级下拉框列表
}))(NewDataHierarchiesList);

export default WithDataDH;
