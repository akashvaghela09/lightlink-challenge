import React, { createContext, useCallback, useContext, useState } from 'react';
import { apiConfig } from '../config/appConfig';

const DataContext = createContext();

const DEFAULT_PAGINATION = { total: 0, page: 1, pageSize: 20, totalPages: 0 };

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);
  const [loading, setLoading] = useState(false);

  const fetchItems = useCallback(async ({ page = 1, pageSize = 20, q = '' } = {}, signal) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, pageSize });
      if (q) params.set('q', q);
      const res = await fetch(`${apiConfig.baseUrl}/items?${params}`, { signal });
      if (!res.ok) throw new Error('Failed to fetch items');
      const json = await res.json();
      setItems(json.items);
      setPagination(json.pagination);
    } catch (err) {
      if (err.name === 'AbortError') return;
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <DataContext.Provider value={{ items, pagination, loading, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
