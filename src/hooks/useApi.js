import { useCallback, useEffect, useRef, useState } from 'react';
import { getRoleTypes, getSkills } from '../api/endpoints.js';

/**
 * Выполняет запрос к API и отдаёт одно из четырёх состояний:
 *   loading — запрос выполняется
 *   error   — запрос не удался
 *   empty   — запрос удался, но данных нет (пустой массив или страница без элементов)
 *   ready   — есть данные
 * FR-UX-03: каждый экран со списком обрабатывает загрузку, ошибку и пустой результат.
 * Счётчик requestIdRef защищает от гонки запросов и при смене deps, и при ручном reload().
 */
export function useApi(fetcher, deps = []) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fetcher, deps);

  const load = useCallback(
    ({ silent = false } = {}) => {
      const requestId = ++requestIdRef.current;
      if (!silent) setState({ status: 'loading', data: null, error: null });

      run()
        .then((data) => {
          if (!mountedRef.current || requestId !== requestIdRef.current) return;
          const items = Array.isArray(data) ? data : data?.items;
          const isEmpty = data == null || (Array.isArray(items) && items.length === 0);
          setState({ status: isEmpty ? 'empty' : 'ready', data, error: null });
        })
        .catch((error) => {
          if (!mountedRef.current || requestId !== requestIdRef.current) return;
          setState({ status: 'error', data: null, error });
        });
    },
    [run],
  );

  useEffect(() => {
    load();
  }, [load]);

  const reload = useCallback(() => load({ silent: true }), [load]);

  return { ...state, reload };
}

let cachedDictionaries = null;
let dictionariesPromise = null;

function fetchDictionaries() {
  if (cachedDictionaries) return Promise.resolve(cachedDictionaries);
  if (!dictionariesPromise) {
    dictionariesPromise = Promise.all([getSkills(), getRoleTypes()])
      .then(([skills, roleTypes]) => {
        cachedDictionaries = { skills, roleTypes };
        return cachedDictionaries;
      })
      .finally(() => {
        dictionariesPromise = null;
      });
  }
  return dictionariesPromise;
}

/**
 * Загружает справочники навыков и типов ролей один раз за сессию и переиспользует их между экранами.
 */
export function useDictionaries() {
  const [dictionaries, setDictionaries] = useState(
    () => cachedDictionaries ?? { skills: [], roleTypes: [] },
  );

  useEffect(() => {
    if (cachedDictionaries) return undefined;
    let active = true;
    fetchDictionaries()
      .then((loaded) => {
        if (active) setDictionaries(loaded);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return dictionaries;
}
