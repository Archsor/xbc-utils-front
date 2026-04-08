import type { TableColumns } from './index'
import { DataSet } from 'choerodon-ui/pro'
import { omit } from 'lodash'
import moment  from 'moment'
import editCell from './EditCell'
import TableSearch from './TableSearch'
import * as XLSX from 'xlsx';
import styles from './index.less'

const renderTitle = (config, column) => {
    let title = column.title
    let filter: any
    if (!config.disabledFilter) {
        filter = <TableSearch column={column} data={config.data} />
    }
    return <div className={styles['header-box']}><div className={styles['header-title']}>{title}</div>{filter}</div>
}
export const columnsHandle = (originColumns: Array<TableColumns>, config: { rowKey: string, disabledFilter: boolean, disabledSort: boolean, data: Array<any>, dataSet?: DataSet }) => {
    let newColumns: Array<any> = []
    for (let i = 0; i < originColumns.length; i++) {
        const middle = originColumns[i]
        const other: any = omit(middle, ['title', 'dataIndex', '_isEdit', 'editField', 'render', 'renderTitile', 'columnType'])
        other.render = editCell(middle, config.rowKey, config.dataSet)
        newColumns.push({
            title: renderTitle(config, middle),
            dataIndex: middle.dataIndex,
            key: middle.dataIndex,
            width: middle.width,
            ...other
        })
    }
    return newColumns
}

export const generateExcel = (rawData: Array<any>, tableColumns:Array<TableColumns>,fileName?: string) => {
    // A. 获取数据源

    if (!rawData || rawData.length === 0) {
        console.warn('没有可导出的数据');
        return;
    }

    // B. 获取列定义，用于生成表头和筛选需要导出的列
    const columns = tableColumns.filter(col => !col.unExport); // 排除选择列

    // C. 格式化数据：将原始数据转换为 [{ 标题1: 值1, 标题2: 值2 }] 格式
    const excelData = rawData.map(row => {
        const rowObj: any = {};
        columns.forEach(col => {
            // 使用 title 作为 Excel 表头，dataIndex 作为取值键
            // 如果存在自定义 render，这里可能需要特殊处理，但简单导出通常直接取原始值
            // 如果需要格式化后的值（如日期格式化、Lov文本），需要在 dataSet 中获取或使用 render 逻辑
            let value = row[col.dataIndex];

            if(col.columnType === 'date'){
                value=value?moment(value).format('YYYY-MM-DD'):'';
            }else if(col.columnType === 'dateTime'){
                value=value?moment(value).format('YYYY-MM-DD HH:mm:ss'):'';
            }

            let title=col.title
            if(col.exportTitle){
                if(typeof col.exportTitle === 'string'){
                    title=col.exportTitle;
                }else{
                    title=col.exportTitle();
                }
            }

            rowObj[title] = value;
        });
        return rowObj;
    });

    // D. 创建 Worksheet
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    const colWidths = columns.map(col => {
        // 如果列定义了 width，则使用它；否则使用默认值 150px
        const pxWidth = col.width || 150;
        // 转换为 wch，并设置最小宽度为 10，最大宽度为 50 (避免过宽)
        const wch = Math.min(50, Math.max(10, Math.floor(pxWidth / 7)));
        return { wch };
    });

    worksheet['!cols'] = colWidths;

    // E. 创建 Workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // F. 生成文件名
    const finalFileName = fileName ? `${fileName}.xlsx` : `export_${new Date().getTime()}.xlsx`;

    // G. 导出文件
    XLSX.writeFile(workbook, finalFileName);
}