import React, { FC, ReactNode,forwardRef,useState,useRef } from "react";
import cs from 'classnames'
import styles from './index.less'

interface ContentProps{
    children?: ReactNode
    withHeader?:boolean
    otherClass?:string
}

const Content:FC<ContentProps>=forwardRef(({children,withHeader,otherClass},ref)=>{
    const wrapRef=useRef(null)
    return <div  className={!withHeader?styles['page-container-noHeader']:styles['page-container']}>
        <div ref={ref??wrapRef} className={cs(styles['page-content-wrap'],otherClass)}>
            {children}
        </div>
    </div>
}
)
export default Content