/**
 * 获取样式, 给样式加上公共前缀等操作
 * @param {string} cls - 样式
 */
export function getClassName(...clss: string[]) {
  return `hzero-normal-${clss.join('-')}`;
}

/**
 * 根据用户名首个字符，划分六类，获取头像背景色
 * @param name 用户名
 * @returns 背景色
 */
export function getAvatarBgBaseName(name: string) {
  const colors = [
    'linear-gradient(135deg, #3889FF 0%, #FFADD9 100%)',
    'linear-gradient(135deg, #E62EA3 0%, #FFEEA3 100%)',
    'linear-gradient(135deg, #F07630 0%, #FFE27A 100%)',
    'linear-gradient(135deg, #6FD686 0%, #18CCF0 100%)',
    'linear-gradient(135deg, #3889FF 0%, #FFD3AD 100%)',
    'linear-gradient(135deg, #82ACFF 0%, #18CCF0 100%)',
  ];

  let index = 0;
  if (!name || name.length <= 0) {
    return colors[index];
  }

  // 所有字符划分为六类
  const code = name.toUpperCase().charCodeAt(0);
  index = code % 6;
  return colors[index];
}
