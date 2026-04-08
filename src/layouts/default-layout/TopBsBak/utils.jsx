import { kebabCase } from 'lodash';

/**
 * build the className by paths
 * 1. prefix plane-layout in paths,
 * 2. let paths join with -
 * 3. call lodash.kebabCase
 * 4. return className
 * @param {...string} [paths] - the strings of className
 */
function defaultGetClassName(...paths) {
  return kebabCase(['hzero-plane-layout', ...paths].join('-'));
}

function getStyle(suffix) {
  return `hzero-${suffix}`;
}


export { defaultGetClassName,getStyle };
