import { TextField,DataSet,Select,NumberField,Lov,DatePicker,DateTimePicker } from 'choerodon-ui/pro'
import type { TableColumns } from './index'

const editCell = (column:TableColumns,rowKey:string,dataSet?:DataSet) => {
    return ({ rowData, dataIndex }) => {
        if ((rowData['_isEdit'] || rowData['_isCreate'])&&column.editField) {
            const current=dataSet?.data.filter(ele=>ele.get(rowKey)===rowData[rowKey])[0]
            if(column.columnType==='selection'){
                return <Select name={column.editField}
                    record={current}
                    popupCls='xbc-popup'
                />
            }else if(column.columnType==='number'){
                return <NumberField name={column.editField}
                    record={current}
                />
            }else if(column.columnType==='date'){
                return <DatePicker name={column.editField}
                    record={current}
                />
            }else if(column.columnType==='dateTime'){
                return <DateTimePicker name={column.editField}
                    record={current}
                />
            }else if(column.columnType==='lov'){
                return <Lov name={column.editField}
/>
            }
            return <TextField name={column.editField}
            record={current}
            />
        }else{
            return  column?.render?.({rowData})??rowData[dataIndex]
        }
    }
}

export default editCell