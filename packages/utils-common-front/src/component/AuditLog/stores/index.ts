import intl from "utils/intl";
import { HZERO_MNT } from "utils/config";
import { getCurrentOrganizationId, isTenantRoleLevel } from "utils/utils";
import { CODE_UPPER } from "utils/regExp";

const organizationId = getCurrentOrganizationId();
const isTenant = isTenantRoleLevel();
function documentCodeValidator(value) {
  const reg = CODE_UPPER;
  if (!reg.test(value)) {
    return intl.get('hzero.common.validation.codeUpper').d('全大写及数字，必须以字母、数字开头，可包含“-”、“_”、“.”、“/”');
  }
  return true;
}

const detailDS=()=> ({
    autoQueryAfterSubmit: false,
    fields: [{
      name: 'tenantLov',
      type: "object",
      label: intl.get('hzero.common.model.tenant').d('租户'),
      ignore: "always",
      noCache: true,
      lovCode: 'HPFM.TENANT',
      textField: 'tenantName',
      required: true
    }, {
      name: 'tenantId',
      type: "string",
      label: intl.get('hzero.common.model.tenant').d('租户'),
      bind: 'tenantLov.tenantId',
      required: true
    }, {
      name: 'tenantName',
      type: "string",
      label: intl.get('hzero.common.model.tenant').d('租户'),
      bind: 'tenantLov.tenantName',
      required: true
    }, {
      name: 'documentCode',
      type: "string",
      label: intl.get('hmnt.documentAuditLog.model.documentAuditLog.documentCode').d('单据编码'),
      validator: documentCodeValidator,
      maxLength: 60,
      required: true
    }, {
      name: 'documentName',
      type: "string",
      label: intl.get('hmnt.documentAuditLog.model.documentAuditLog.documentName').d('单据名称'),
      required: true,
      maxLength: 120
    }, {
      name: 'documentDescription',
      type: "string",
      label: intl.get('hmnt.documentAuditLog.model.documentAuditLog.documentDescription').d('单据描述'),
      maxLength: 480
    }, {
      name: 'enabledFlag',
      type: "boolean",
      label: intl.get('hmnt.documentAuditLog.model.enableFlag').d('是否启用'),
      defaultValue: 1,
      trueValue: 1,
      falseValue: 0
    }].filter(Boolean),
    transport: {
      read: ({
        dataSet,
        data
      }) => {
        // @ts-ignore
        // const auditOpConfigId = dataSet.auditOpConfigId;
        // const url = isTenantRoleLevel() ? `${HZERO_MNT}/v1/${organizationId}/audit-documents/log/detail` : `${HZERO_MNT}/v1/audit-documents/log/detail/${auditOpConfigId}`;
        const url=`${HZERO_MNT}/v2/${organizationId}/audit-documents/log/detail`
        return {
          url,
          method: 'POST',
          data:{
            ...data,
            businessKey:data.dataKey
          },
          params:{
            page: data.page,
            size: 10
          }
        };
      }
    }
  });

export default detailDS