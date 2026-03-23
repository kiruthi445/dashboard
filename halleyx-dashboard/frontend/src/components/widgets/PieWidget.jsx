import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#6366f1','#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6'];

const fieldMap = {
  Product: 'product', Quantity: 'quantity', 'Unit price': 'unitPrice',
  'Total amount': 'totalAmount', Status: 'status', 'Created by': 'createdBy',
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const total = payload[0].payload.total;
  const pct = total ? ((payload[0].value / total) * 100).toFixed(1) : 0;
  return (
    <div style={{
      background: 'rgba(255,255,255,0.97)', border: '1px solid var(--border-light)',
      borderRadius: 12, padding: '10px 16px',
      boxShadow: 'var(--shadow-lg)', fontSize: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: payload[0].payload.fill, display: 'inline-block', flexShrink: 0 }} />
        <span style={{ fontWeight: 700, color: 'var(--text)' }}>{payload[0].name}</span>
      </div>
      <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
        Count: <span style={{ fontWeight: 700, color: payload[0].payload.fill }}>{payload[0].value}</span>
        {total && <span style={{ marginLeft: 8, color: 'var(--text-faint)' }}>({pct}%)</span>}
      </div>
    </div>
  );
};

export default function PieWidget({ config, orders }) {
  const { chartData, showLegend, showLabels } = config;
  const key = fieldMap[chartData] || 'product';

  const map = {};
  orders.forEach((o) => {
    const val = o[key] ?? 'N/A';
    map[val] = (map[val] || 0) + 1;
  });
  const data = Object.entries(map).map(([name, value], i) => ({ name, value, fill: COLORS[i % COLORS.length] }));

  const total = data.reduce((s, d) => s + d.value, 0);
  const dataWithTotal = data.map((d) => ({ ...d, total }));

  if (!data.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: 8 }}>
        <span style={{ fontSize: 28, opacity: 0.4 }}>🥧</span>
        <span style={{ fontSize: 12, fontWeight: 500 }}>No data available</span>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={dataWithTotal} dataKey="value" nameKey="name"
          cx="50%" cy="50%" outerRadius="68%" innerRadius="30%"
          paddingAngle={3}
          label={showLabels ? ({ name, percent }) => `${(percent * 100).toFixed(0)}%` : false}
          labelLine={showLabels}
        >
          {dataWithTotal.map((entry, i) => (
            <Cell key={i} fill={entry.fill} stroke="#fff" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        {showLegend && (
          <Legend
            iconType="circle" iconSize={8}
            formatter={(value) => <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>{value}</span>}
          />
        )}
      </PieChart>
    </ResponsiveContainer>
  );
}
