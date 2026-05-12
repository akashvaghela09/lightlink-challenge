import React, { useEffect, useState } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { List } from 'react-window';
import { Search, X, ChevronLeft, ChevronRight, Loader2, Package, ChevronDown } from 'lucide-react';

const ROW_HEIGHT = 60;
const LIST_HEIGHT = 500;
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const Row = ({ index, style, items }) => {
  const item = items[index];
  return (
    <div style={style} className="border-b border-gray-200">
      <Link
        to={`/items/${item.id}`}
        className="flex items-center gap-4 px-6 py-4 hover:bg-blue-50 transition-colors h-full group"
      >
        <Package className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
        <div className="flex-1">
          <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
            {item.name}
          </p>
          <p className="text-sm text-gray-500">{item.category}</p>
        </div>
        <p className="font-semibold text-blue-600">${item.price}</p>
      </Link>
    </div>
  );
};

function Items() {
  const { items, pagination, loading, fetchItems } = useData();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [q, setQ] = useState('');
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchItems({ page, pageSize, q }, controller.signal).catch(console.error);
    return () => controller.abort();
  }, [page, pageSize, q, fetchItems]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setQ(inputValue);
  };

  const handlePageSizeChange = (e) => {
    const newSize = parseInt(e.target.value, 10);
    setPageSize(newSize);
    setPage(1);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Items</h1>
        
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 relative">
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search items..."
              className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
          </div>
          {q && (
            <button
              type="button"
              onClick={() => { setInputValue(''); setQ(''); setPage(1); }}
              className="px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Clear
            </button>
          )}
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-2 text-gray-600">Loading items...</span>
          </div>
        ) : (
          <>
            {items.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <Package className="w-12 h-12 text-gray-300 mr-4" />
                <p className="text-lg text-gray-500">No items found.</p>
              </div>
            ) : (
              <List
                height={LIST_HEIGHT}
                width="100%"
                rowCount={items.length}
                rowHeight={ROW_HEIGHT}
                rowComponent={Row}
                rowProps={{ items }}
              />
            )}
          </>
        )}
      </div>

      {!loading && items.length > 0 && (
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              Page <span className="font-semibold">{pagination.page}</span> of{' '}
              <span className="font-semibold">{pagination.totalPages}</span> ({' '}
              <span className="font-semibold">{pagination.total}</span> total items)
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="pageSize" className="text-sm font-medium text-gray-700">
                Items per page:
              </label>
              <div className="relative inline-block">
                <select
                  id="pageSize"
                  value={pageSize}
                  onChange={handlePageSizeChange}
                  className="appearance-none px-4 py-2 pr-10 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer transition"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page <= 1}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pagination.totalPages}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Items;
