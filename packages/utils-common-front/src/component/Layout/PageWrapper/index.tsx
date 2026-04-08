import {FC, ReactNode,forwardRef,useRef} from 'react'
import {Spin} from 'choerodon-ui'
import cs from 'classnames'
import styles from  './index.less'

interface PageWrapperProps{
    children:ReactNode|string|ReactNode[]
    loading?:boolean
    className?:string
    noBottom?:boolean
    style?:any
}
const PageWrapper:FC<PageWrapperProps>=forwardRef(({children,loading,className,style,noBottom},ref)=>{
    const wrapRef=useRef(null)
    return <div ref={ref??wrapRef} className={className?cs('xbc-page',className,{[styles['noPaddingBottom']]:noBottom}):'xbc-page'} style={style}>
        <Spin spinning={loading??false}>
            {children}
        </Spin>
    </div>
})

export default PageWrapper