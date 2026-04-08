import React, { useState, useMemo } from 'react';
import { Button, DataSet, Form, TextField } from 'choerodon-ui/pro'
import { Table, SearchComponent, PageWrapper, Content, Card } from '../../component'
import type { ColumnType } from '../../component'
import { ButtonColor } from 'choerodon-ui/pro/lib/button/enum';
import { FieldType } from 'choerodon-ui/dataset/data-set/enum';

const Hello = () => {

  const [data, setData] = useState<Array<any>>([])

  const tableDs = useMemo(() => new DataSet({
    fields: [{ name: "ttt", type: FieldType.string, maxLength: 5, label: "测试" }]
  }), [])

  const columns = [
    {
      title: "文本",
      dataIndex: 'text',
      columnType: "text" as ColumnType,
      width: 120,
    },
    {
      title: "下拉",
      dataIndex: 'selection',
      columnType: "selection" as ColumnType,
      width: 120,
    },
    {
      title: "数字",
      dataIndex: 'number',
      columnType: "number" as ColumnType,
      width: 120,
    },
    {
      title: "日期",
      dataIndex: 'date',
      columnType: "date" as ColumnType,
      width: 120,
    },
    {
      title: "时间",
      dataIndex: 'dateTime',
      columnType: "dateTime" as ColumnType,
      width: 120,
    },
    {
      title: "值集",
      dataIndex: 'lov',
      columnType: "lov" as ColumnType,
      width: 120,
    },
  ]

  const handleClickBtn = () => {
    setData([
      {
        _isCreate: true
      }
    ])
  }

  const handleClickSave = () => {
    console.log("获取值", data)
  }
  const handleSearch = (searchPrams) => {
    console.log("查询参数", searchPrams)
  }

  return (
    <PageWrapper>
      <Content>
        <Card>
          <div><SearchComponent
            onSearch={handleSearch}
            tableColumns={columns}
          />
            <Button color={ButtonColor.primary} onClick={handleClickBtn}>新增行</Button>
            <Button color={ButtonColor.primary} onClick={handleClickSave}>获取值</Button>
          </div>
         
        </Card>
        <Card>
           <Table
            tableProps={{
              columns: columns,
              data
            }}
          />
        </Card>

      </Content>
    </PageWrapper>
  );
};

export default Hello;
