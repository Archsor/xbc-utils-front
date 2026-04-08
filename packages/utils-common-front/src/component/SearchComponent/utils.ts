// filterUtils.ts
import moment from 'moment'

export type ConditionType = 'like' | 'eq' | 'neq' | 'gt' | 'lt' | 'ge' | 'le'

export interface SearchCondition {
    keyWord: string        // 字段名
    condition: ConditionType  // 条件类型
    searchValue: any       // 搜索值
    type: string           // 字段类型
}

/**
 * 单个条件匹配
 */
export const matchCondition = (recordValue: any, condition: SearchCondition): boolean => {
    const { condition: op, searchValue, type } = condition
    
    if (searchValue === null || searchValue === undefined || searchValue === '') {
        return true
    }
    
    if (recordValue === null || recordValue === undefined) {
        return false
    }
    
    // 日期类型处理
    if (type === 'date' || type === 'dateTime') {
        const recordTime = moment(recordValue).valueOf()
        const searchTime = moment(searchValue).valueOf()
        
        switch (op) {
            case 'eq': return recordTime === searchTime
            case 'gt': return recordTime > searchTime
            case 'lt': return recordTime < searchTime
            case 'ge': return recordTime >= searchTime
            case 'le': return recordTime <= searchTime
            default: return true
        }
    }
    
    // 数字类型处理
    if (type === 'number') {
        const numValue = Number(recordValue)
        const numSearch = Number(searchValue)
        
        switch (op) {
            case 'eq': return numValue === numSearch
            case 'neq': return numValue !== numSearch
            case 'gt': return numValue > numSearch
            case 'lt': return numValue < numSearch
            case 'ge': return numValue >= numSearch
            case 'le': return numValue <= numSearch
            default: return true
        }
    }
    
    // 文本类型处理
    const strValue = String(recordValue)
    const strSearch = String(searchValue)
    
    switch (op) {
        case 'like': return strValue.toLowerCase().includes(strSearch.toLowerCase())
        case 'eq': return strValue === strSearch
        case 'neq': return strValue !== strSearch
        default: return true
    }
}

/**
 * 多条件过滤
 * @param dataSource 原始数据
 * @param conditions 搜索条件列表
 * @param logic and/or 逻辑
 */
export const filterData = (
    dataSource: any[], 
    conditions: SearchCondition[], 
    logic: 'and' | 'or' = 'and'
): any[] => {
    if (!conditions || conditions.length === 0) {
        return dataSource
    }
    
    return dataSource.filter(record => {
        if (logic === 'and') {
            // 所有条件都满足
            return conditions.every(condition => {
                const recordValue = record[condition.keyWord]
                return matchCondition(recordValue, condition)
            })
        } else {
            // 任一条件满足
            return conditions.some(condition => {
                const recordValue = record[condition.keyWord]
                return matchCondition(recordValue, condition)
            })
        }
    })
}