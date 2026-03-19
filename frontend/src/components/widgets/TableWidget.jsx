import { useState } from 'react';

const colMap = {
  'Customer ID':   (r) => String(r._id).slice(-6).toUpperCase(),
  'Customer name': (r) => `${r.firstName || ''} ${r.lastName || ''}`.trim(),
  'Email id':      (r) => r.email ?? '',
  'Phone number':  (r) => r.phone ?? '',
  'Address':       (r) => r.street ?? '',
  'Order ID':      (r) => String(r._id).slice(-6).toUpperCase(),
  'Order date':    (r) => r.orderDate ? new Date(r.orderDate).toLocaleDateString() : '',
  'Product':       (r) => r.product ?? '',
  'Quantity':      (r) => r.quantity ?? '',
  'Unit price':    (r) => r.unitPrice != null ? `$${parseFloat(r.unitPrice).toFixed(2)}` : '',
  'Total amount':  (r) => r.totalAmount != null ? `$${parseFloat(r.totalAmount).toFixed(2)}` : '',
  'Status':        (r) => r.status ?? '',
  'Created by':    (r) => r.createdBy ?? '',
};

const rawMap = {
  'Customer ID':   (r) => String(r._id),
  'Customer name': (r) => `${r.firstName || ''} ${r.lastName || ''}`,
  'Email id':      (r) => r.email ?? '',
  'Phone number':  (r) => r.phone ?? '',
  'Address':       (r) => r.street ?? '',
  'Order ID':      (r) => String(r._id),
  'Order date':    (r) => r.orderDate ?? '',
  'Product':       (r) => r.product ?? '',
  'Quantity':      (r) => r.quantity ?? 0,
  'Unit price':    (r) => r.unitPrice ?? 0,
  'Total amount':  (r) => r.totalAmount ?? 0,
  'Status':        (r) => r.status ?? '',
  'Created by':    (r) => r.createdBy ?? '',
};

const STATUS_STYLES = {
  Pending:      { bg: '#fff7ed', color: '#c2410c', dot: '#f97316' },
  'In progress':{ bg: '#eff6ff', color: '#1d4ed8', dot: '#3b82f6' },
  Completed:    { bg: '#f0fdf4', color: '#15803d', dot: '#22c55e' },
};

export default function TableWidget({ config, orders }) {
  const { columns = [], sortBy, sortDir = 'Descending', pagination, applyFilter, filters = [], fontSize = 13, headerBg = '#6366f1' } = config;
  const [page, setPage] = useState(0);
  const [filterVals, setFilterVals] = useState({});

  if (!columns.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: 8 }}>
        <span style={{ fontSize: 28 }}>🗂️</span>
        <span style={{ fontSize: 12 }}>Open ⚙️ settings to choose columns</span>
      </div>
    );
  }

  let rows = [...orders];

  if (applyFilter && filters.length) {
    filters.forEach(({ field, value }) => {
      if (field && value) {
        const getter = rawMap[field];
        if (getter) rows = rows.filter((r) => String(getter(r)).toLowerCase().includes(value.toLowerCase()));
      }
    });
  }

  Object.entries(filterVals).forEach(([col, val]) => {
    if (val) {
      const getter = rawMap[col];
      if (getter) rows = rows.filter((r) => String(getter(r)).toLowerCase().includes(val.toLowerCase()));
    }
  });

  if (sortBy === 'Order date') {
    rows.sort((a, b) => sortDir === 'Ascending'
      ? new Date(a.orderDate) - new Date(b.orderDate)
      : new Date(b.orderDate) - new Date(a.orderDate));
  } else if (sortBy === 'Total amount' || sortBy === 'Quantity') {
    const rawKey = sortBy === 'Total amount' ? 'totalAmount' : 'quantity';
    rows.sort((a, b) => sortDir === 'Ascending'
      ? (parseFloat(a[rawKey]) || 0) - (parseFloat(b[rawKey]) || 0)
      : (parseFloat(b[rawKey]) || 0) - (parseFloat(a[rawKey]) || 0));
  } else if (sortBy) {
    const g = rawMap[sortBy];
    if (g) rows.sort((a, b) => sortDir === 'Ascending'
      ? String(g(a)).localeCompare(String(g(b)))
      : String(g(b)).localeCompare(String(g(a))));
  }

  const pageSize   = parseInt(pagination) || rows.length || 10;
  const totalPages = pagination ? Math.ceil(rows.length / pageSize) : 1;
  const paged      = pagination ? rows.slice(page * pageSize, (page + 1) * pageSize) : rows;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', fontSize }}>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize }}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col} style={{
                  background: headerBg, color: '#fff',
                  padding: '7px 10px', textAlign: 'left',
                  fontSize: fontSize - 1, whiteSpace: 'nowrap',
                  fontWeight: 700, letterSpacing: 0.3,
                  position: 'sticky', top: 0, zIndex: 1,
                }}>
                  {col}
                </th>
              ))}
            </tr>
            {applyFilter && (
              <tr>
                {columns.map((col) => (
                  <th key={col} style={{ padding: 3, background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                    <input placeholder="Filter…" value={filterVals[col] || ''}
                      onChange={(e) => { setPage(0); setFilterVals((p) => ({ ...p, [col]: e.target.value })); }}
                      style={{ width: '100%', fontSize: 11, padding: '3px 6px', border: '1px solid var(--border)', borderRadius: 4, outline: 'none', fontFamily: 'inherit' }} />
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {paged.map((row, i) => (
              <tr key={String(row._id) + i} style={{ background: i % 2 === 0 ? '#fff' : '#fafbff', transition: 'background 0.1s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-light)'}
                onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#fff' : '#fafbff'}
              >
                {columns.map((col) => {
                  const display = colMap[col] ? colMap[col](row) : '';
                  const isStatus = col === 'Status';
                  const isAmount = col === 'Total amount' || col === 'Unit price';
                  const isId     = col === 'Customer ID' || col === 'Order ID';
                  const sc       = STATUS_STYLES[display] || {};
                  return (
                    <td key={col} style={{ padding: '7px 10px', borderBottom: '1px solid #f1f5f9', fontSize, whiteSpace: 'nowrap' }}>
                      {isStatus ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 12, background: sc.bg || '#f1f5f9', color: sc.color || '#475569', fontSize: fontSize - 1, fontWeight: 700 }}>
                          <span style={{ width: 5, height: 5, borderRadius: '50%', background: sc.dot || '#94a3b8', display: 'inline-block' }} />
                          {display}
                        </span>
                      ) : isAmount ? (
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{display}</span>
                      ) : isId ? (
                        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary)', background: 'var(--primary-light)', padding: '1px 6px', borderRadius: 4, fontSize: fontSize - 1 }}>#{display}</span>
                      ) : display}
                    </td>
                  );
                })}
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize }}>
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 12px', borderTop: '1px solid var(--border-light)', flexShrink: 0, background: 'var(--surface2)' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{rows.length} rows · page {page + 1}/{totalPages}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
              style={{ width: 28, height: 28, border: '1.5px solid var(--border)', borderRadius: 7, background: page === 0 ? 'var(--surface3)' : '#fff', cursor: page === 0 ? 'default' : 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: page === 0 ? 'var(--text-faint)' : 'var(--text)', transition: 'all 0.15s' }}>‹</button>
            <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}
              style={{ width: 28, height: 28, border: '1.5px solid var(--border)', borderRadius: 7, background: page === totalPages - 1 ? 'var(--surface3)' : '#fff', cursor: page === totalPages - 1 ? 'default' : 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: page === totalPages - 1 ? 'var(--text-faint)' : 'var(--text)', transition: 'all 0.15s' }}>›</button>
          </div>
        </div>
      )}
    </div>
  );
}
