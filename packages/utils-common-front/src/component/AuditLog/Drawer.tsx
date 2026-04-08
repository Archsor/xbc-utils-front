import {useState,useEffect} from 'react'
import {debounce} from 'lodash'
import AuditLogTimeLine from 'hzero-front-hmnt/lib/components/AuditLogTimeLine'
const Drawer=({currentEditData,detailDs,history,isTenant,onClose})=>{
    const [dataSource,setDataSource]=useState({})

    useEffect(() => {
        setDataSource({});
        queryData();
      }, []);

      /**
   * 查询头行信息
   */
  const queryData = async () => {
    const auditDocumentId = currentEditData.auditDocumentId,
      businessKey = currentEditData.businessKey,
      tenantId = currentEditData.tenantId;
    detailDs.setQueryParameter('businessKey', businessKey);
    if (!isTenant) detailDs.setQueryParameter('tenantId', tenantId);
    detailDs.auditOpConfigId = auditDocumentId;
    await detailDs.query().then(res => {
      setDataSource(res);
    });
  };
  const handleMore = debounce((page, totalPage, setPage, content) => {
    if(page===totalPage){
        return
    }
    return new Promise((resolve, reject) => {
      detailDs.setQueryParameter('page', page);
      detailDs.query().then(res => {
        if (res) {
          setPage(page);
          const moreContent = res.content
            // r = _objectWithoutProperties(res, _excluded);
          setDataSource({
            ...res,
            content: [...content, ...moreContent],
          });
          if (page === totalPage - 1) {
            reject();
          } else {
            resolve({
              _page: page + 1,
              _totalPage: detailDs.totalPage,
              _content: [...content, ...moreContent]
            });
          }
        }
      });
    });
  }, 500);

  const handleClose = () => {
    onClose();
  };

    return <AuditLogTimeLine 
    dataSource={dataSource} 
    onMore={handleMore} 
    onClose={handleClose}
    history={history}
    dataSet={detailDs}
    width={520}
    />
}

export default Drawer