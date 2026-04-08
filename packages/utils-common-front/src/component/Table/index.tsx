import { useEffect, useRef, FC, useState, forwardRef, useImperativeHandle } from 'react'
import { PerformanceTable, Pagination, DataSet } from 'choerodon-ui/pro'
import { ResizeObserver } from '@juggle/resize-observer';
import cs from 'classnames'
import { columnsHandle,generateExcel } from './utils'
import styles from './index.less'
import { Size } from 'choerodon-ui/lib/_util/enum';
import { TableProps } from 'choerodon-ui/pro/lib/performance-table/Table'
import { PaginationProps } from 'choerodon-ui/pro/lib/pagination/Pagination'

export type ColumnType = 'selection' | 'text' | 'number' | 'date' | 'dateTime' | "lov" | "switch" | "checkbox"

export interface TableColumns {
    title: string                                //标题
    dataIndex: string                               //列索引
    columnType?: ColumnType                          //列类型
    editField?: string                             //编辑字段属性
    width?: number                              //列宽
    disabledHeaderFilter?: boolean            //表头过滤
    disabledHeaderSort?: boolean              //表头排序
    unExport?:boolean                         //不需要导出的列
    exportTitle?:string|(()=>string)                      //如果说是自定义标题，请返回一个字符串用于导出
    render?: ({ rowData }) => any,              //自定义单元格
    renderTitile?: () => React.ReactNode   //自定义标题
    _isEdit?: boolean                     //是否编辑
    _isCreate?: boolean                    //是否新建
}

interface InnerTableProps extends Omit<TableProps, 'columns'> {
    columns: Array<TableColumns>
}

interface CustomizedTableProps {
    closeAutoHeight?: boolean    //是否关闭自动高度
    className?: string           //容器样式
    tableProps: InnerTableProps        //大数据表格原始样式
    disabledFilter?: boolean           //禁用表头过滤
    disabledSort?: boolean           //禁用表头排序
    topButton?: React.ReactNode       //顶部按钮
    pagination?: PaginationProps     //分页配置
    parityRow?: boolean               //奇偶行
    ds?: DataSet
    topHidden?: boolean             //隐藏顶部工具栏
    cacluteWrapHeight?: (p: number) => number
}

export default forwardRef((props: CustomizedTableProps, ref) => {

    const [wrapHeight, setWrapHeight] = useState<number>(0)

    const wrapRef = useRef<HTMLDivElement>(null)

    useImperativeHandle(ref,()=>{
        return {
            //如果不需要明确指明导出数据，则默认导出全部数据
            exportExcel:(fileName?:string,exportData?:Array<any>)=>{
                generateExcel(exportData??props.tableProps.data,props.tableProps.columns,fileName)
            }
        }
    })

    useEffect(() => {
        if (!wrapRef.current || props.closeAutoHeight) {
            return;
        }
        const resizeObserver = new ResizeObserver(() => {
            const { height } = document.body.getBoundingClientRect();
            const { top, width } = wrapRef.current!.getBoundingClientRect();
            if (width >= 0) {
                setWrapHeight(height - top);
            }
        })
        resizeObserver.observe(wrapRef.current);
        return () => {
            resizeObserver.disconnect();
        }
    }, [])

    const countHeight = () => {
        const base = props.cacluteWrapHeight?.(typeof wrapHeight === 'string' ? 310 : wrapHeight) ?? wrapHeight
        return base - 60
    }
    return <div className={cs(styles['table-wrap'], props.className)} ref={wrapRef}>
        {!props.topHidden && <div className={styles['top-bar']}>
            <div className={styles['top-pagination']}>
                <Pagination
                    showSizeChanger={true}
                    showTotal={true}
                    size={Size.small}
                    style={{ float: 'right' }}
                    pageSize={100}
                    pageSizeOptions={['100', '200', '500', '1000', '5000']}
                    {...props.pagination}
                />
            </div>
            <div className={styles['top-button-box']}>
                {props.topButton}
            </div>
        </div>}
        {/* @ts-ignore */}
        <PerformanceTable
            headerHeight={34}
            rowHeight={34}
            virtualized
            columnDraggable
            shouldUpdateScroll={false}
            {...props.tableProps}
            height={props.closeAutoHeight ? (props.tableProps?.height ?? 250) : countHeight()}
            className={cs({ ['xbc-parity-row']: props.parityRow }, props.tableProps.className)}
            columns={columnsHandle(props.tableProps.columns, {
                disabledFilter: Boolean(props.disabledFilter),
                disabledSort: Boolean(props.disabledSort),
                data: props.tableProps.data,
                dataSet: props.ds,
                rowKey: props.tableProps.rowKey || 'id',
            })}
        />
    </div>
})

