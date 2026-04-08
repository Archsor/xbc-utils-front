
// 增量编译缓存配置
// 文档： https://open.hand-china.com/document-center/doc/component/3883/18620?doc_id=478649&doc_code=210703
module.exports = (api) => {
    return {
        // 新增环境变量时， 父模块需要重新编译
        '__env__names': Object.keys(api.config.define?.['process.env'] || {}).sort(),
        //  hzerojs 版本变化时，父模块应该需要重新编译
        'hzerojsVersion': require('@hzerojs/preset-hzero/package.json').version,
    };
};
