import React, { useEffect, useState } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { List } from 'react-window';

const ROW_HEIGHT = 35;
const LIST_HEIGHT = 500;
const PAGE_SIZE = 50;

const Row = ({ index, style, items }) => (
  <div style={style}>
    <Link to={`/items/${items[index].id}`}>{items[index].name}</Link>
  </div>
);

function Items() {
  const { items, pagination, loading, fetchItems } = useData();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchItems({ page, pageSize: PAGE_SIZE, q }, controller.signal).catch(console.error);
    return () => controller.abort();
  }, [page, q, fetchItems]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setQ(inputValue);
  };

  return (
    <div>
      <form onSubmit={handleSearch}>
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search items..."
        />
        <button type="submit">Search</button>
        {q && (
          <button
            type="button"
            onClick={() => { setInputValue(''); setQ(''); setPage(1); }}
          >
            Clear
          </button>
        )}
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          {items.length === 0 ? (
            <p>No items found.</p>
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

          <div>
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1}
            >
              Prev
            </button>
            <span> Page {pagination.page} of {pagination.totalPages} ({pagination.total} total) </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= pagination.totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Items;
