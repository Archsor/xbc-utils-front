import React, { useMemo, useRef } from 'react';
import { DataSet, Modal } from 'choerodon-ui/pro';
import { Button as PermissionButton } from 'components/Permission';
import intl from 'utils/intl';
import { isTenantRoleLevel } from 'utils/utils';
import { closeTab } from 'utils/menuTab';
import queryString from 'query-string';
import Drawer from './Drawer';
// import Drawer from 'hzero-front-hmnt/lib/routes/DocumentAuditLog/Drawer';
import { ButtonColor } from 'choerodon-ui/pro/lib/button/enum';
import detailDS from './stores';

const isTenant = isTenantRoleLevel();

interface PropsType {
  permission: string;
  history: any;
  match: any;
  documentCode: string;
  businessKey: string;
  documentType?: string;
}

const useAuditLog = ({
  permission,
  history,
  match: { path },
  documentCode,
  businessKey,
  documentType,
}: PropsType) => {
  //@ts-ignore
  const detailDs = useMemo(() => new DataSet(detailDS()), []);

  const modalRef = useRef<any>();

  const handleDetail = record => {
    modalRef.current?.close?.();
    closeTab('/hmnt/audit-query');
    history.push({
      pathname: '/hmnt/audit-query',
      search: queryString.stringify({
        businessKey: record?.['businessKey'],
      }),
    });
  };

  const handleClose = () => {
    modalRef.current?.close?.();
  };

  const handleEdit = record => {
    detailDs.create({});
    detailDs.setQueryParameter('documentCode', documentCode);
    detailDs.setQueryParameter('dataKey', record?.['businessKey']);
    if (documentType) {
      detailDs.setQueryParameter('documentType', documentType);
    }
    const currentEditData = record
    const title = intl.get('hzero.common.status.detail').d('查看详情');
    modalRef.current = Modal.open({
      drawer: true,
      key: 'documentAudit',
      destroyOnClose: true,
      closable: true,
      title,
      children: (
        <Drawer
          currentEditData={currentEditData}
          detailDs={detailDs}
          path={path}
          history={history}
          onClose={handleClose}
          isTenant={isTenant}
        />
      ),
      footer: (
        <PermissionButton
          type="c7n-pro"
          color={ButtonColor.primary}
          permissionList={[
            {
              code: permission,
              type: 'button',
              meaning: '履历-查看详情',
            },
          ]}
          onClick={() => handleDetail(record)}
        >
          {intl.get('hzero.common.status.detail').d('查看详情')}
        </PermissionButton>
      ),
      onCancel: () => {
        detailDs.removeAll();
      },
      onClose: () => {
        detailDs.removeAll();
      },
    });
  };

  return [handleEdit];
};

export default useAuditLog;
