import { useState, FC, useRef, useCallback } from 'react'
import { Dropdown, Icon, TextField, Button, CheckBox } from 'choerodon-ui/pro'
import { debounce } from 'lodash'
import moment from 'moment'
import styles from './index.less'
import type { TableColumns } from './index'
import { set } from 'choerodon-ui/dataset/object-chain-value'

interface TableSearchProps {
    column: TableColumns
    data: any
}

function countPropertyValues(
    list: Array<any>,
    key: string
): Record<string, number> {
    return list.reduce((acc, item) => {
        const value = String(item[key] ?? "(空白)");
        acc[value] = (acc[value] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
}

const TableSearch: FC<TableSearchProps> = ({ data, column }) => {

    const [visible, setVisible] = useState(true)

    const [checkValues, setCheckValues] = useState<Array<number>>([])

    const [uniqKey,setUniqKey]=useState(moment().valueOf())

    const listRef = useRef<Array<any>>([])

    const inputRef=useRef<any>(null)

    const handleClickOk=()=>{


    }

    const handleClickVisible = () => {
        const obj = countPropertyValues(data, column.dataIndex)
        listRef.current = Object.keys(obj).map((key, index) => {
            return {
                label: key,
                value: index + 1,
                count: obj[key]
            }
        })
        listRef.current = [{ label: "全部", value: -1, count: data.length }, ...listRef.current]
        setVisible(prev => !prev)
    }

    const handleEnter = () => {
        if ((inputRef.current?.value ?? '').length === 0) {
            listRef.current = listRef.current.map((ele, index) => {
                if (index === 0) {
                    return {
                        ...ele,
                        count: data.length
                    }
                }
                return { ...ele, hidden: false }
            })
        } else {
            const newList = listRef.current.filter((item, index) => {
                if (index === 0) return false
                return item.label.indexOf(inputRef.current?.value ?? '') >= 0
            })
            listRef.current = listRef.current.map((ele, index) => {
                if (index === 0) {
                    return {
                        ...ele,
                        count: newList.length
                    }
                }
                return { ...ele, hidden: ele.label.indexOf(inputRef.current?.value ?? '') < 0 }
            })
        }
        setUniqKey(moment().valueOf())
    }

    const handleChangeValue = (value, oldValue) => {
        if (Number(value)) {
            if (value === -1) {
                setCheckValues(listRef.current.map(ele => ele.value))
            } else {
                setCheckValues(prev => [...prev, value])
            }
        } else {
            if (oldValue === -1) {
                setCheckValues([])
            } else {
                setCheckValues(prev => prev.filter(ele => ele !== oldValue))
            }
        }
    }

    const handleClickCancel = () => {
        inputRef.current.value=""
        setVisible(prev => !prev)
    }

    const getIndeterminateFlag = (item) => {
        const middle = checkValues.filter(ele => ele !== -1)
        return middle.length > 0 && checkValues.length != listRef.current.length && item.value === -1
    }

    const renderOverlay = () => {
        return <div className={styles['search-overlay']}>
            <div><TextField placeholder="请输入关键词" prefix={<Icon type="search" />}
                onEnterDown={handleEnter}
                ref={inputRef}
                style={{ width: "300px" }} /></div>
            <div key={uniqKey}>
                {listRef.current.filter(ele=>!ele.hidden).map(item => <div className={styles['search-overlay-item']}>
                    <div>
                        <CheckBox name="check"
                            indeterminate={getIndeterminateFlag(item)}
                            value={item.value} checked={checkValues.includes(item.value)} onChange={handleChangeValue}>{item.label}</CheckBox>
                    </div>
                    <div>{item.count}</div>
                </div>)}
            </div>
            <div className={styles['search-overlay-footer']}>
                <Button onClick={handleClickCancel}>取消</Button>
                <Button onClick={handleClickOk}>确认</Button>
            </div>
        </div>
    }
    return <Dropdown overlay={renderOverlay} hidden={visible}>
        <span onClick={handleClickVisible}><Icon type="filter2" /></span>
    </Dropdown>
}

export default TableSearch