/*
 * @Author: XIKANG.HAN@HAND-CHINA.COM
 * @Date: 2024-11-15 16:55:01
 * @LastEditTime: 2024-11-18 11:52:54
 * @LastEditors: XIKANG.HAN@HAND-CHINA.COM
 * @Description: 
 */
import { useRef, useCallback, useState } from 'react'
import { render } from 'react-dom'
import { Modal, ModalProvider } from 'choerodon-ui/pro'
/**
 * TODO
 * 1.样式抽取，把style改成class
 * 2.样式与之前保持一致
 * 3.点击蒙层可以关闭
 * 4.关闭后需要删除root元素
 */
const App = ({ content }) => {
  const contentRef = useRef<HTMLDivElement>(null)
  const getContainer = useCallback(() => contentRef.current!, [])
  const onOk = () => {
    const elements = document.querySelectorAll('.error-modal-content');

    // 检查元素是否存在
    elements.forEach(element => {
      element.remove();
    });
  }

  return <div ref={contentRef} className='error-modal-content-msk'>
    <ModalProvider getContainer={getContainer}>
      <Modal
        className='xbc-modal xbc-page'
        onOk={onOk}
        okProps={{
          className:"danger-btn"
        }}
        maskClosable={true}
        cancelButton={false}
      >
        <div style={{padding:"8px"}}>{content}</div>
      </Modal>
    </ModalProvider>
  </div>
}

const openModal = (content) => {
  const root = document.createElement('div')
  root.className = 'error-modal-content'
  document.body.append(root)
  render(<App content={content} />, root)
}

export default openModal