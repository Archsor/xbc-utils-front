import { uniqBy } from 'lodash';
import { getSession, setSession } from 'utils/utils';

const menuHistorySessionKey = 'menuHistoryKey';

function storeHistory(history: any[] = []) {
  setSession(menuHistorySessionKey, history);
}

function loadHistory() {
  return uniqBy(getSession(menuHistorySessionKey) || [], (t: any) => t.path) as any[];
}

function setHistory(history: any) {
  const { dispatch } = (window as any).dvaApp?._store || {};
  if (!dispatch) return;
  dispatch({
    type: 'global/updateState',
    payload: {
      history,
    },
  });
}

export { menuHistorySessionKey, storeHistory, loadHistory, setHistory };
