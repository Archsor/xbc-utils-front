import PermissionButton from '../PermissionButton/PermissionButton'
import intl from 'utils/intl';

const MODEL_PROMPT="xbc.common"

//保存按钮
const SaveButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="success-btn" icon="save" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.save`).d('保存')}
    </PermissionButton>
  )
}

//重置按钮
const ResetButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="main-btn" icon="replay" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.reset`).d('重置')}
    </PermissionButton>
  )
}

//修改按钮
const  ModifyButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="yellow-btn" icon="edit-o" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.modify`).d('修改')}
    </PermissionButton>
  )
}

//新增按钮
const AddButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="light-green-btn" icon="add" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.add`).d('新增')}
    </PermissionButton>
  )
}

//复制新增
const CopyAddButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="light-pink-btn" icon="library_add-o" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.copyAdd`).d('复制新增')}
    </PermissionButton>
  )
}

//导出
const ExportButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="yellow-btn" icon="file_upload_black-o" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.export`).d('导出')}
    </PermissionButton>
  )
}

//导入
const ImportButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="yellow-btn" icon="file_download_black-o" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.import`).d('导入')}
    </PermissionButton>
  )
}

//删除按钮
const DeleteButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="danger-btn" icon="delete_black-o" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.delete`).d('删除')}
    </PermissionButton>
  )
}

//取消按钮
const CancelButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="light-green-btn" icon="quxiao" {...props} >
        {intl.get(`${MODEL_PROMPT}.button.cancel`).d('取消')}
    </PermissionButton>
  )
}

//查询按钮
const  SearchButton = (props:any) => {
  return (
    <PermissionButton type="c7n-pro" className="light-green-btn" icon="search"  {...props} >
        {intl.get(`${MODEL_PROMPT}.button.search`).d('查询')}
    </PermissionButton>
  )
}

//基础按钮
const BaseButton=PermissionButton

const Button={
    SaveButton,
    ResetButton,
    ModifyButton,
    AddButton,
    CopyAddButton,
    ExportButton,
    ImportButton,
    DeleteButton,
    CancelButton,
    SearchButton,
    BaseButton
}

export default Button