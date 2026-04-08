import {Modal} from 'choerodon-ui/pro'
import intl from 'utils/intl';

const openNoChangeModal=()=>{
    Modal.confirm({
        className: 'xbc-modal',
        title:intl.get(`xisc.common.only.change`).d('修改数据后才允许保存'),
        cancelButton:false,
    })
}

export default openNoChangeModal