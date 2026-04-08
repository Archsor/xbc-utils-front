import { isEmpty, cloneDeep } from 'lodash';
import pathToRegexp from 'path-to-regexp';

// import { isMenu, isLink } from '@/layouts/components/DefaultMenu/utils';
import { isMenu, isLink } from '../../components/DefaultMenu/utils';

/**
 * 深度遍历, 计算一次
 * 计算激活的 菜单
 * @param {object[]} leafMenus - 所有的三级菜单
 * @param {string} activeTabKey - 激活的 tab 的key
 * @return {[object, object, object]} 激活的菜单
 */
export function computeActiveMenus(leafMenus = [], activeTabKey, menuId) {
  const menu = leafMenus.find((i) => i.id === menuId);
  if (menu) {
    const activeMenus = [];
    const curMenu = menu;
    activeMenus.push(curMenu);
    return activeMenus;
  }
  for (let i = 0; i < leafMenus.length; i++) {
    const leafMenu = leafMenus[i];
    if (leafMenu.__pathExp.test(activeTabKey) && leafMenu.type !== 'inner-link') {
      const activeMenus = [];
      const curMenu = leafMenu;
      activeMenus.push(curMenu);
      return activeMenus;
    } else if (leafMenu.type === 'inner-link' && `/link/${leafMenu.id}` === activeTabKey) {
      const activeMenus = [];
      const curMenu = leafMenu;
      activeMenus.push(curMenu);
      return activeMenus;
    }
  }
  return [];
}

// /**
//  * 将菜单转成 合适 的结构
//  * @param {object[]} menus - 菜单
//  */
// export function computeMenus(menus = [], parent) {
//   // 存储所有的叶子节点
//   const retLeafMenus = [];
//   const retMenus = menus.map((mainMenu) => {
//     const { children = [], ...childMenu } = mainMenu;
//     childMenu.parent = parent;
//     const { leafMenus: reLeafMenus, menus: reMenus } = computeMenus(children, childMenu);
//     retLeafMenus.push(...reLeafMenus);
//     childMenu.children = reMenus
//       .filter((item) => !!item.path)
//       .concat(reMenus.filter((item) => !item.path));

//     if (isLeafMenu(mainMenu)) {
//       childMenu.__pathExp = pathToRegexp(childMenu.path, [], { end: false });
//       retLeafMenus.push(childMenu);
//     }

//     return childMenu;
//   });

//   return {
//     leafMenus: retLeafMenus,
//     menus: retMenus,
//   };
// }

/**
 * 判断是否是叶子菜单
 * @param {object} menu - 菜单
 */
export function isLeafMenu(menu = {}) {
  return !!menu.path && isEmpty(menu.children);
}

/**
 *
 * @param {object} menu - 菜单
 */
export function findMenuIndex(menus = [], menu = {}) {
  return menus.findIndex((item) => item.id === menu.id);
}

/**
 * 将菜单转化为 SideMenu 需要的格式, 以及计算currentMenu
 * @param menus
 * @param activeTabKey
 */
export function computeMenus(menus = []) {
  const retLeafMenus = [];
  const retMenus = travelMapTree(menus, (item, parent) => {
    const tran = {
      ...item,
      parent,
    };
    // TODO: 一般菜单 必定有 type, low-code 可能没有 type
    if (tran.type === undefined) {
      if (tran.path) {
        if (!tran.parent) {
          // 如果当前 low-code 菜单是一级菜单 那么需要拼接
          const c = { ...tran, parent: tran, type: 'menu' };
          tran.type = 'dir';
          tran.children = [c];
        } else {
          tran.type = 'menu';
        }
      }
    }
    if (isMenu(item) || item.pathToRegexp) {
      if (isLink(item)) {
        tran.__pathExp = pathToRegexp(`/link/${item.id}`, [], { end: false });
      } else {
        tran.__pathExp = pathToRegexp(item.path, [], { end: false });
      }
      retLeafMenus.push(tran);

      let cur = tran;
      const treePath = [cur];
      while (cur.parent) {
        cur = cur.parent;
        treePath.push(cur);
      }
      treePath.forEach((m, index) => {
        // eslint-disable-next-line no-param-reassign
        m.level = treePath.length - index;
        // eslint-disable-next-line no-param-reassign
        m.height = index;
      });
    }

    if (parent && !parent.parent && !isMenu(item)) {
      const dir = cloneDeep(tran);
      if (dir.children) {
        const children = [];
        travelTree(
          item.children,
          (c) => {
            if (isMenu(c) || c.path) {
              children.push({ ...transformMenu(c), parent: dir });
            }
          },
          { childrenNullable: false, childrenName: 'children', parent: dir }
        );
        dir.children = children;
        return dir;
      }
    }

    return tran;
  });
  return {
    leafMenus: retLeafMenus,
    menus: retMenus,
  };
}

function transformMenu(menu) {
  return {
    type: menu.type || 'menu',
    children: [],
    title: menu.title,
    id: menu.id,
    path: menu.path,
    name: menu.name,
    icon: menu.icon, // menu shouldn't have icon
    key: `${menu.type}-${menu.id}`,
    quickIndex: menu.quickIndex,
    __pathExp: menu.__pathExp,
  };
}

/**
 * 遍历并转化树
 * @param tree
 * @param iter
 * @param options
 */
function travelMapTree(tree, iter, options = {}) {
  return (tree || []).map((item) => {
    const { childrenName = 'children', parent, childrenNullable = false } = options || {};
    const tran = iter(item, parent);
    if (tran[childrenName] || !childrenNullable) {
      tran[childrenName] = travelMapTree(tran[childrenName] || [], iter, {
        ...options,
        parent: tran,
      });
    }
    return tran;
  });
}
function travelTree(tree, iter, options) {
  return (tree || []).map((item) => {
    const { childrenName = 'children', parent, childrenNullable = false } = options || {};
    iter(item, parent);
    if (item[childrenName] || !childrenNullable) {
      travelTree(item[childrenName] || [], iter, {
        ...options,
        parent: item,
      });
    }
    return item;
  });
}

export { MenuContext } from 'utils/menuContext';
