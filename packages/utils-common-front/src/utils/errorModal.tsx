import {Icon} from 'choerodon-ui'
import { Record, ValidationResult } from 'choerodon-ui/dataset'
import { flattenDeep } from 'lodash'
import DataSet, { RecordValidationErrors } from 'choerodon-ui/dataset/data-set/DataSet'
import openModal from './ErrorModalContent'
import { ReactNode } from 'react'


interface MessageInfo {
  message: string,
  line?: number
  seq?: number
  ruleName?: string
}

const openErrorModal = (dataSet: DataSet, errorInfo: Record | Record[], batch: boolean = false) => {
  let messageList: Array<MessageInfo> = []
  let errorList: Array<Record> = errorInfo instanceof Array ? errorInfo : [errorInfo]
  let modalContent: ReactNode[] | ReactNode
  for (let i = 0; i < errorList.length; i++) {
    const current = errorList[i]
    const index = dataSet.findIndex(record => record === current)
    const _recordErrors: RecordValidationErrors[] = current.getValidationErrors()
    const _errors = flattenDeep(_recordErrors.map(ele => ele.errors?.map(item => ({
      message: item.validationMessage,
      ruleName: ele.field.get('label'),
      line: index + 1,
      seq: current?.get('seq') ?? undefined
    }))))
    if (_errors.length !== 0) {
      messageList.push(..._errors)
    }
  }

  if (errorInfo instanceof Array) {
    if (batch) {
      modalContent = messageList.map(ele => {
        let desc = ele.seq ? `序号${ele.seq}：` : `第${ele.line}行：`
        // let desc=`第${ele.line}行：`
        let content = ele.message.indexOf(ele.ruleName ?? '') >= 0 ? ele.message : `字段${ele.ruleName}${ele.message}`
        return <div style={{
          fontSize: '14px',
          color: 'rgb(0,0,0)'
        }}><Icon type='warning' className='error-modal-content-icon' />{desc}{content}</div>
      });
    } else {
      let desc = messageList[0].seq ? `序号${messageList[0].seq}：` : `第${messageList[0].line}行：`
      // let desc=`第${messageList[0].line}行：`
      let content = messageList[0].message.indexOf(messageList[0].ruleName ?? '') >= 0 ? messageList[0].message : `字段${messageList[0].ruleName}${messageList[0].message}`
      modalContent = <div style={{
        fontSize: '14px',
        color: 'rgb(0,0,0)'
      }}> <Icon type='warning' className='error-modal-content-icon' /> {desc}{content}</div>;
    }
  } else {
    if (batch) {
      modalContent = messageList.map(ele => {
        let content = ele.message.indexOf(ele.ruleName ?? '') >= 0 ? ele.message : `字段${ele.ruleName}${ele.message}`
        return <div style={{ fontSize: '14px', color: 'rgb(0,0,0)' }}><Icon type='info' className='error-modal-content-icon' />{content}</div>
      })
    } else {
      let content = messageList[0].message.indexOf(messageList[0].ruleName ?? '') >= 0 ? messageList[0].message : `字段${messageList[0].ruleName}${messageList[0].message}`
      modalContent = <div style={{ fontSize: '14px', color: 'rgb(0,0,0)' }}><Icon type='info' className='error-modal-content-icon' />{content}</div>
    }
  }

  openModal(modalContent)
}

export default openErrorModal