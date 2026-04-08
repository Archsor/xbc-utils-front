import {useState,FC} from 'react'
import {Row,Col,DataSet,Form} from 'choerodon-ui/pro'
import uuid from 'uuid'
import cs from 'classnames'
import Button from '../Button'
import styles from './index.less'
import { LabelAlign } from 'choerodon-ui/pro/lib/form/enum'
import { set } from 'choerodon-ui/dataset/object-chain-value'

interface SearchFormProps {
    children:any                              //内容
    dataSet:DataSet                          //数据源
    buttonNewLine?:boolean                  //按钮是否换行
    defaultColumns?:number                 //默认列数
    defaultExpand?:boolean                 //默认展开
    handleClickSearch:(page?:number,pageSize?:number)=>Promise<void>     //点击搜索按钮 
    buttons?:React.ReactNode               
}
const SearchForm:FC<SearchFormProps>=({dataSet,children,defaultColumns=6,defaultExpand,handleClickSearch})=>{

    const  [expand,setExpand]=useState(defaultExpand)

    const handleClickExpand=()=>{
        setExpand(!expand)
    }
    const renderHandle = ele => {
        if (['boolean', 'string', 'number'].includes(typeof ele)) {
            return ele
        }
        return {
            ...ele,
            props: {
                ...ele.props,
            }
        }
    }

    const renderContent=()=>{
        const result: any[][] = []
        if(children&&Array.isArray(children)){
            children.forEach(item=>{
                if(item&&!['boolean', 'string', 'number'].includes(typeof item)){
                    result.push(item)
                }
            })
        }else if (children&&!['boolean', 'string', 'number'].includes(typeof children)) {
            result.push(children)
        }
        const len=result.length
        let expandColumns:Array<any>=[],toggleColumns:Array<any>=[]
        if(len>=defaultColumns*2){
            if(expand){
                expandColumns=result.slice(0,defaultColumns*2)
                toggleColumns=result.slice(defaultColumns*2,len)
            }else{
                expandColumns=result.slice(0,defaultColumns*2-1)
                toggleColumns=[]
            }
        }else{
            expandColumns=result
        }
        const expandButton=len>=defaultColumns*2?<Button.BaseButton onClick={handleClickExpand} icon={expand?'expand_less':"expand_more"}>
            {expand?'收起':'展开'}
        </Button.BaseButton>:null
        return <>
            <Form dataSet={dataSet} columns={defaultColumns} labelAlign={LabelAlign.right}>
                {expandColumns.map(renderHandle)}
                {toggleColumns.map(renderHandle)}
            </Form>
            <div className={cs(styles['button-group'],styles['button-inline'])}>
                <Button.BaseButton className="main-empty-btn" onClick={()=>dataSet.reset()}>重置</Button.BaseButton>
                <Button.SearchButton onClick={()=>handleClickSearch()}/>
                {expandButton}
            </div>
        </>
    }

    return <div className={styles['search-box']}>{renderContent()}</div>
}

export default SearchForm