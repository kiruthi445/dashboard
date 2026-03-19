import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#6366f1','#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6'];

const fieldMap = {
  Product: 'product', Quantity: 'quantity', 'Unit price': 'unitPrice',
  'Total amount': 'totalAmount', Status: 'status', 'Created by': 'createdBy',
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#fff', border: '1px solid var(--border)',
      borderRadius: 10, padding: '8px 14px',
      boxShadow: 'var(--shadow-md)', fontSize: 13,
    }}>
      <div style={{ fontWeight: 700, color: 'var(--text)' }}>{payload[0].name}</div>
      <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
        Count: <span style={{ fontWeight: 700, color: payload[0].payload.fill }}>{payload[0].value}</span>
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

  if (!data.length) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: 13 }}>
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data} dataKey="value" nameKey="name"
          cx="50%" cy="50%" outerRadius="68%"
          paddingAngle={2}
          label={showLabels ? ({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%` : false}
          labelLine={showLabels}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.fill} stroke="#fff" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        {showLegend && (
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => <span style={{ fontSize: 11, color: 'var(--text)', fontWeight: 500 }}>{value}</span>}
          />
        )}
      </PieChart>
    </ResponsiveContainer>
  );
}
