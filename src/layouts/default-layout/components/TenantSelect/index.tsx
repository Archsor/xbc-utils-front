// import { useSelector } from 'dva';
// import React from 'react';

// // const ImportDefaultTenantSelect = React.lazy(() => import('../DefaultTenantSelect'));
// const ImportFlatTenantSelect = React.lazy(() => import('../FlatTenantSelect'));
// const ImportNormalTenantSelect = React.lazy(() => import('../NormalTenantSelect'));

// const TenantSelect = (props) => {

//     // plane require('../../../components/FlatTenantSelect
//     // leftSideCallout side-all require('../../../components/NormalTenantSelect
//     // horizontal ../DefaultTenantSelect

//     // 'plane', // 顶部悬浮菜单
//     // 'horizontal', // 顶部及左侧固定菜单
//     // 'leftSideCallout', // 左侧呼出菜单
//     // 'side-all', // 左侧平铺菜单

//     const menuLayout = useSelector(
//     (state: any) => (state.user.currentUser?.userThemeConfig?.menuLayout ||
//         state.user.currentUser?.menuLayout)
//     );

//     let Com: any = ImportNormalTenantSelect;

//     if(menuLayout === 'plane') {
//         Com = ImportFlatTenantSelect;
//     }
//     // else if(menuLayout === 'horizontal') {
//     //     Com = ImportDefaultTenantSelect;
//     // }

//     return (
//       <React.Suspense fallback={<div>error</div>}>
//         <Com {...props} />
//       </React.Suspense>
//     );
// };

// export default TenantSelect;

import NormalTenantSelect from '../NormalTenantSelect';

export default NormalTenantSelect;
