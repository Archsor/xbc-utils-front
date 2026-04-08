import DataSet from 'choerodon-ui/dataset';
import { FieldType } from 'choerodon-ui/dataset/data-set/interface';

export const filterMenu = (item: any, newSearchValue: string) => {
  const trimValue = newSearchValue ? newSearchValue.trim() : undefined;
  if (!trimValue) {
    return false;
  }
  if (item.title.toLowerCase().includes(trimValue.toLowerCase())) {
    return true;
  }
  const quickIndex = item && item.quickIndex && item.quickIndex.toLowerCase();
  if (quickIndex) {
    return quickIndex.startsWith(trimValue.toLowerCase());
  }
};

export const getSearchDs = (menuLeafNode: any) => {
  return new DataSet({
    paging: false,
    data: menuLeafNode.map((v: any) => ({
      ...v,
      value: v.id,
      meaning: v.title,
    })),
    fields: [
      {
        name: 'id',
        type: FieldType.string,
      },
      {
        name: 'value',
        type: FieldType.string,
      },
      {
        name: 'meaning',
        type: FieldType.string,
      },
      {
        name: 'title',
        type: FieldType.string,
      },
      {
        name: 'quickIndex',
        type: FieldType.string,
      },
    ],
  });
};

export const getMenuSearchKeyboard = (): string => {
  const agent = navigator.userAgent.toLowerCase();
  const isMac = /macintosh|mac os x/i.test(navigator.userAgent);
  if (agent.indexOf('win') >= 0 || agent.indexOf('wow') >= 0) {
    return '（Ctrl+/）';
  }
  if (isMac) {
    return '（⌘+/）';
  }
  return '';
};
