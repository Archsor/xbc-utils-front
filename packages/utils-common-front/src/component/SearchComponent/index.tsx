import { useState, useEffect, FC, useRef } from 'react'
import { Icon, Dropdown, Row, Col, Button, Modal, Select, DatePicker, TextField, DateTimePicker, Lov, NumberField } from 'choerodon-ui/pro'
import { TableColumns, ColumnType } from '../Table'
import { CONDITION_DATE, CONDITION_NUMNER, CONDITION_TEXT } from './constants'
import moment from 'moment'
import cs from 'classnames'
import {matchCondition,filterData} from './utils'
import styles from './index.less'
import { ButtonColor, FuncType } from 'choerodon-ui/pro/lib/button/enum'

interface SearchComponentProps {
    onSearch: (searchPrams: any,logic:'and' | 'or') => void
    tableColumns: Array<any>
}



const SearchComponent: FC<SearchComponentProps> = ({ onSearch, tableColumns }) => {

    const searchListRef = useRef<any[]>([])

    const iconRef = useRef<HTMLSpanElement>(null)

    const modalRef = useRef<any>(null)

    const [isActive, setIsActive]=useState(false)

    const totalCondition=useRef<'and' | 'or'>('and')

    /**
     * 打开搜索面板
     */
    const handleClickOpen = () => {
        const modalWidth = 624
        const { bottom, left } = iconRef.current?.getBoundingClientRect()!
        const { width } = document.body.getBoundingClientRect()
        let baseLeft = left
        if ((width - left) < modalWidth) {
            baseLeft = width - modalWidth
        }
        if(modalRef.current){
            return
        }
        modalRef.current = Modal.open({
            title: '搜索',
            mask: false,
            className: "xbc-modal xbc-page",
            style: {
                top: bottom,
                left: baseLeft,
                width: modalWidth,
                "align-items": "unset"
            },
            children: renderOverylay(),
            footer: <div className={styles['footer-box']}>
                <div className={styles['footer-logic']}><span>符合以上</span><Select value={totalCondition.current} onChange={handleChangeAllCondition} style={{width:"70px",margin:"0 8px"}}>
                        <Select.Option value="and">所有</Select.Option>
                        <Select.Option value="or">任一</Select.Option>
                    </Select><span>条件</span></div>
                <div>
                    <Button onClick={()=>handleClickCancel(true)}>取消</Button>
                    <Button className='main-btn' onClick={handleClickSearch}>查询</Button>
                </div>
            </div>
        })
        // setVisible(true)
    }

    const handleChangeAllCondition=value=>{
        totalCondition.current=value
    }

    /**
     * 关闭搜索面板并且进行搜索
     */
    const handleClickSearch = () => {
        handleClickCancel(false)
        onSearch(searchListRef.current.map(ele => {
            if (ele.type === 'date' || ele.type === 'dateTime') {
                return {
                    ...ele,
                    searchValue: ele.searchValue ? moment(ele.searchValue).format('YYYY-MM-DD HH:mm:ss') : null
                }
            } else {
                return ele
            }
        }),totalCondition.current)
    }

    /**
     * 关闭搜索面板
     */
    const handleClickCancel = (bool: boolean = true) => {
        modalRef.current.close()
        modalRef.current=null
        if(bool&&searchListRef.current.length===0){
            onSearch([],'and')
        }
    }

    /**
     * 选择需要过滤的字段
     */
    const handleChangeType = (value: string, index: number) => {
        const currentColumn = tableColumns.find(ele => ele.dataIndex === value) ?? {}
        let _contition: any = CONDITION_TEXT
        if (currentColumn.columnType === 'number') {
            _contition = CONDITION_NUMNER
        } else if (['date', 'dateTime'].includes(currentColumn.columnType)) {
            _contition = CONDITION_DATE
        }
        const newValue = {
            name: currentColumn.title,
            keyWord: value,
            type: currentColumn.columnType,
            condition: _contition[0][0],
            conditionList: _contition,
            searchValue: null,
        }
        // setSearchList(prev=>prev.map((ele,_index)=>_index===index?newValue:ele))
        searchListRef.current[index] = newValue
        modalRef.current.update({
            children: renderOverylay(),
        })
    }

    /**
     * 选择过滤的条件
     */
    const handleChangeCondition = (value: string, index: number) => {
        searchListRef.current[index] = {
            ...searchListRef.current[index],
            condition: value,
        }
        modalRef.current.update({
            children: renderOverylay(),
        })
    }

    /**
     * 录入条件的值
     */
    const handleChangeValue = (value: string | number | Array<string>, index: number) => {
        searchListRef.current[index] = {
            ...searchListRef.current[index],
            searchValue: value,
        }
    }

    const handleClickAdd = () => {
        let _contition: any = CONDITION_TEXT
        if (tableColumns[0].columnType === 'number') {
            _contition = CONDITION_NUMNER
        } else if (['date', 'dateTime'].includes(tableColumns[0].columnType)) {
            _contition = CONDITION_DATE
        }
        searchListRef.current = [...searchListRef.current, {
            name: tableColumns[0].title,
            keyWord: tableColumns[0].dataIndex,
            condition: _contition[0][0],
            conditionList: _contition,
            type: tableColumns[0].columnType,
            searchValue: null,
        }]
        setIsActive(searchListRef.current.length!==0)
        modalRef.current.update({
            children: renderOverylay(),
        })
    }

    const handleClickDeleteRow = (index: number) => {
        searchListRef.current = searchListRef.current.filter((ele, _index) => _index !== index)
        setIsActive(searchListRef.current.length!==0)
        modalRef.current.update({
            children: renderOverylay(),
        })
    }

    const renderSearchComponent = (item, index) => {
        if (item.type === 'text' || item.type === 'selection') {
            return <TextField value={item.searchValue} onChange={value => handleChangeValue(value, index)} className={styles['input-wrap']} />
        } else if (item.type === 'number') {
            return <NumberField value={item.searchValue} onChange={value => handleChangeValue(value, index)} className={styles['input-wrap']} />
        } else if (item.type === 'date') {
            return <DatePicker value={item.searchValue} className={styles['input-wrap']} onChange={value => handleChangeValue(value, index)} />
        } else if (item.type === 'dateTime') {
            return <DateTimePicker value={item.searchValue} className={styles['input-wrap']} onChange={value => handleChangeValue(value, index)} />
        } else if (item.type === 'lov') {
            return <Lov value={item.searchValue} className={styles['input-wrap']} />
        }
    }

    const renderFormItem = () => {
        return <Row>
            {searchListRef.current.map((item, index) => {
                return <>
                    <Col span={8} className={styles['marginBttom8']}>
                        <Select onChange={e => handleChangeType(e, index)} value={item['keyWord']} className={styles['input-wrap']} popupCls='xbc-popup'>
                            {tableColumns.map(ele => <Select.Option key={ele.dataIndex} value={ele.dataIndex} >{ele.title}</Select.Option>)}
                        </Select>
                    </Col>
                    <Col span={7} className={styles['marginBttom8']}><Select value={item['condition']} popupCls='xbc-popup' onChange={e => handleChangeCondition(e, index)} className={styles['input-wrap']}>
                        {item.conditionList.map(ele => <Select.Option key={ele[0]} value={ele[0]}>{ele[1]}</Select.Option>)}
                    </Select></Col>
                    <Col span={8} className={styles['marginBttom8']}>
                        {renderSearchComponent(item, index)}
                    </Col>
                    <Col span={1} className={styles['marginBttom8']}>
                        <span onClick={() => handleClickDeleteRow(index)} className={styles['delete-icon']}><Icon type="close" /></span>
                    </Col>
                </>
            })}
        </Row>
    }

    const renderOverylay = () => {
        return <div className={styles['box']}>
            <div className={styles['form-content']}>
                {renderFormItem()}
            </div>
            <div className={styles['add-row']}>
                <Button icon="add" funcType={FuncType.flat} onClick={handleClickAdd}>添加条件</Button>
            </div>

        </div>
    }
    return <span ref={iconRef} onClick={handleClickOpen} className={cs(styles['icon-box'],{[styles['icon-active']]:isActive})}><Icon type="filter2" /></span>
}

export default SearchComponent