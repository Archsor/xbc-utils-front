import { DataSet as PreDataSet } from 'choerodon-ui/pro';
import { Record } from 'choerodon-ui/dataset';
import {
  DataSetContext,
  DataSetProps,
} from 'choerodon-ui/dataset/data-set/DataSet';
import { autorun, observable } from 'mobx';
import { debounce } from 'lodash'
import openErrorModal from '../../utils/errorModal';
import openNoChangeModal from '../../utils/noChangeModal';
import intl from 'utils/intl';
import notification from 'utils/notification';

interface newRecord {
  validate(
    all: boolean | undefined,
    noCascade: boolean | undefined,
    showErrorModal: boolean | undefined,
    showNoChangeModal?: boolean,
  ): Promise<boolean>;
}

class DataSet extends PreDataSet {
  // 定义一个字符串类型的属性 `validator`，用来拦截当ds校验时候进行的record校验中展示错误信息弹窗的逻辑
  validator = 'current';

  // 使用 `@observable` 装饰器声明一个可观察的数组 `records`
  @observable records = [];

  // 构造函数接收 `props` 参数
  constructor(props: DataSetProps = {}, context?: DataSetContext) {
    // super()
    const { events = {}, primaryKey = 'id' } = props;
    const newEvents = {
      ...events,
    };
    // 如果没有数据，则添加一个 `load` 事件
    if (!props.data) {
      newEvents.load = ({ dataSet }) => {
        if (events['load']) events['load']({ dataSet });
        if (dataSet.getState('currentRecordId')) {
          const current =
            dataSet.all.find(
              e => e.get(primaryKey) === dataSet.getState('currentRecordId'),
            ) || dataSet.current;
          dataSet.current = current;
        }
      };
    }
    super({ ...props, events: newEvents }, context);
    let queryDataSet;
    if (props?.queryFields) {
      queryDataSet = new DataSet(
        {
          autoCreate: true,
          fields: props?.queryFields,
        },
        this.context,
      );
    }
    if (queryDataSet) {
      this.queryDataSet = queryDataSet;
    }

    this.query = debounce(super.query, 500, {
      leading: true,
      trailing: false
    })
    // 使用 `autorun` 自动运行函数，当 `records` 发生变化时自动重新执行该函数
    autorun(() => {
      this.setState('currentRecordId', this.current?.get(primaryKey));
      // 遍历 `records` 数组中的每个 `record`
      this.records.map((record: Record) => {
        if (record.getState('validateFc')) {
          return record;
        }
        // 获取原始的 `validate` 方法
        const preValidate = record.validate.bind(record);

        // 定义一个新的 `validate` 方法
        const validate = async (
          all?: boolean,
          noCascade?: boolean,
          showErrorModal = true,
        ) => {
          // 如果 `showErrorModal` 为真且 `validator` 不等于 'dataSet'
          if (showErrorModal && this.validator !== 'dataSet') {
            // 执行原始的 `validate` 方法
            preValidate(all, noCascade).then(res => {
              // 如果验证失败
              if (!res) {
                // 显示错误模态框
                openErrorModal(this, record);
              }
            });
          }
          // 返回原始的 `validate` 方法的结果
          return preValidate(all, noCascade);
        };

        // 将新的 `validate` 方法赋值给 `record` 的 `validate` 属性
        record.validate = validate;
        record.setState('validateFc', true);
        return record;
      });
    });
  }

  // 定义 `validate` 方法
  validate(
    isSelected?: boolean,
    noCascade?: boolean,
    showErrorModal = true,
    showNoChangeModal = false,
  ): Promise<boolean> {
    // 设置 `validator` 为 'dataSet'
    this.validator = 'dataSet';

    const promise = Promise.all(
      (isSelected ? this.selected : this.all).map((record: newRecord) =>
        record.validate(true, noCascade, showErrorModal),
      ),
    ).then(function (results) {
      return results.every(function (result) {
        return result;
      });
    });

    // 调用父类的 `validate` 方法
    // const promise = super.validate(isSelected, noCascade);

    // 如果 `showErrorModal` 为真
    if (showErrorModal) {
      // 当 `promise` 完成后
      promise.then(res => {
        // 如果验证失败
        if (!res) {
          // 显示错误模态框
          openErrorModal(this, isSelected ? this.selected : this.records);
        }
        // 重置 `validator` 为 'current'
        this.validator = 'current';
      });
    }
    if (showNoChangeModal) {
      const flag = this.selected.some((record: Record) => {
        const jsonData = record.toJSONData();
        return jsonData?.['__dirty'];
      });
      if (!flag) {
        const modalName = (window.location.pathname.match(/\/(\S+[^\/])\//) ?? [])[1]
        if (['qd', 'qe'].includes(modalName)) {
          notification.warning({
            message: intl.get(`xisc.common.only.change`).d('修改数据后才允许保存'),
          });
        } else {
          openNoChangeModal();
        }

        return Promise.resolve(false);
      }
    }
    // 返回 `promise`
    return promise;
  }

  // 创建新记录的方法（暂时没啥用）
  // create(data?: object, dataIndex?: number): Record {
  //   const record = super.create(data, dataIndex);
  //   const preValidate = record.validate.bind(record);
  //   const validate = async (
  //     all?: boolean,
  //     noCascade?: boolean,
  //     showErrorModal = true,
  //   ) => {
  //     if (showErrorModal && this.validator !== 'dataSet') {
  //       preValidate(all, noCascade).then(res => {
  //         if (!res) {
  //           openErrorModal(this, record);
  //         }
  //       });
  //     }
  //     return preValidate(all, noCascade);
  //   };
  //   record.validate = validate;
  //   return record;
  // }

  // query(page?: number, params?: object, cache?: boolean): Promise<any> {
  //   return this.pending.add(this.doQuery(page, params, cache));
  // }
}

export default DataSet;
