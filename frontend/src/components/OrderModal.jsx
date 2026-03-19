import { useState } from 'react';
import useStore from '../store/useStore';
import useAuthStore from '../store/useAuthStore';

const PRODUCT_PRICES = {
  'Fiber Internet 300 Mbps': 49.99,
  '5G Unlimited Mobile Plan': 29.99,
  'Fiber Internet 1 Gbps': 89.99,
  'Business Internet 500 Mbps': 69.99,
  'VoIP Corporate Package': 199.99,
};

const EMPTY = {
  firstName: '', lastName: '', email: '', phone: '',
  street: '', city: '', state: '', postalCode: '', country: 'United States',
  product: 'Fiber Internet 300 Mbps', quantity: 1, unitPrice: 49.99, status: 'Pending',
};

const STATUS_COLORS = {
  Pending:       { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' },
  'In progress': { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  Completed:     { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
};

const SECTION = ({ icon, title, step }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0 18px', paddingBottom: 12, borderBottom: '1.5px solid var(--primary-light)' }}>
    <div style={{
      width: 32, height: 32, borderRadius: 10,
      background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 15, boxShadow: '0 3px 8px rgba(99,102,241,0.3)', flexShrink: 0,
    }}>{icon}</div>
    <div>
      <div style={{ fontWeight: 800, fontSize: 12, color: 'var(--text)', letterSpacing: '-0.1px' }}>{title}</div>
      {step && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>Step {step}</div>}
    </div>
  </div>
);

const Field = ({ label, fkey, type = 'text', icon, value, error, onChange, required = true }) => (
  <div className="form-field">
    <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {label}{required && <span style={{ color: 'var(--danger)', fontSize: 10 }}>*</span>}
    </label>
    <div style={{ position: 'relative' }}>
      {icon && (
        <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 13, pointerEvents: 'none', opacity: 0.5 }}>
          {icon}
        </span>
      )}
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(fkey, e.target.value)}
        className={error ? 'error' : ''}
        style={icon ? { paddingLeft: 34 } : {}}
      />
    </div>
    {error && <span className="err-msg">⚠ {error}</span>}
  </div>
);

export default function OrderModal({ onClose, editOrder, initialProduct }) {
  const { user } = useAuthStore();
  const { createOrder, updateOrder } = useStore();

  const initProduct = initialProduct || 'Fiber Internet 300 Mbps';

  const [form, setForm] = useState(() => {
    if (editOrder) return { ...editOrder };
    return { ...EMPTY, product: initProduct, unitPrice: PRODUCT_PRICES[initProduct] ?? 49.99, createdBy: user?.name || '' };
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const total = (parseFloat(form.unitPrice) || 0) * (parseInt(form.quantity, 10) || 0);

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => { const n = { ...e }; delete n[k]; return n; });
  };

  const validate = () => {
    const e = {};
    ['firstName', 'lastName', 'email', 'phone', 'street', 'city', 'state', 'postalCode', 'country', 'product'].forEach((k) => {
      if (!String(form[k] ?? '').trim()) e[k] = 'Required';
    });
    const qty = parseInt(form.quantity, 10);
    if (!Number.isFinite(qty) || qty < 1) e.quantity = 'Min 1';
    const price = parseFloat(form.unitPrice);
    if (!Number.isFinite(price) || price < 0) e.unitPrice = 'Invalid price';
    return e;
  };

  const submit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      const payload = { ...form, quantity: parseInt(form.quantity, 10), unitPrice: parseFloat(form.unitPrice), totalAmount: total, createdBy: form.createdBy || user?.name || '' };
      if (editOrder) await updateOrder(editOrder._id, payload);
      else await createOrder(payload);
      onClose();
    } catch (err) {
      setErrors({ _api: err.response?.data?.error || 'Failed to save order. Please try again.' });
    } finally { setSaving(false); }
  };

  const sc = STATUS_COLORS[form.status] || STATUS_COLORS.Pending;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 820 }}>

        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: editOrder
                ? 'linear-gradient(135deg,#f59e0b,#fbbf24)'
                : 'linear-gradient(135deg,#6366f1,#06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, boxShadow: editOrder ? '0 4px 12px rgba(245,158,11,0.35)' : '0 4px 12px rgba(99,102,241,0.35)',
            }}>
              {editOrder ? '✏️' : '📦'}
            </div>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.3px' }}>{editOrder ? 'Edit Order' : 'New Order'}</h2>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
                {editOrder ? `Editing #${String(editOrder._id).slice(-6).toUpperCase()}` : 'Fill in the details below'}
              </div>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="modal-body">
          <SECTION icon="👤" title="Customer Information" step="1" />
          <div className="form-grid">
            <Field label="First Name"       fkey="firstName"  icon="👤"  value={form.firstName}  error={errors.firstName}  onChange={set} />
            <Field label="Last Name"        fkey="lastName"              value={form.lastName}   error={errors.lastName}   onChange={set} />
            <Field label="Email Address"    fkey="email"      type="email" icon="✉️" value={form.email} error={errors.email} onChange={set} />
            <Field label="Phone Number"     fkey="phone"      icon="📞"  value={form.phone}      error={errors.phone}      onChange={set} />
            <Field label="Street Address"   fkey="street"     icon="🏠"  value={form.street}     error={errors.street}     onChange={set} />
            <Field label="City"             fkey="city"       icon="🏙️"  value={form.city}       error={errors.city}       onChange={set} />
            <Field label="State / Province" fkey="state"                 value={form.state}      error={errors.state}      onChange={set} />
            <Field label="Postal Code"      fkey="postalCode"            value={form.postalCode} error={errors.postalCode} onChange={set} />
            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Country <span style={{ color: 'var(--danger)', fontSize: 10 }}>*</span></label>
              <select value={form.country} onChange={(e) => set('country', e.target.value)} className={errors.country ? 'error' : ''}>
                {['United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong'].map((o) => <option key={o}>{o}</option>)}
              </select>
              {errors.country && <span className="err-msg">⚠ {errors.country}</span>}
            </div>
          </div>

          <SECTION icon="🛒" title="Order Details" step="2" />
          <div className="form-grid">
            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Product <span style={{ color: 'var(--danger)', fontSize: 10 }}>*</span></label>
              <select value={form.product}
                onChange={(e) => { const p = e.target.value; set('product', p); if (!editOrder) set('unitPrice', PRODUCT_PRICES[p] ?? 49.99); }}
                className={errors.product ? 'error' : ''}>
                {Object.keys(PRODUCT_PRICES).map((o) => <option key={o}>{o}</option>)}
              </select>
              {errors.product && <span className="err-msg">⚠ {errors.product}</span>}
            </div>

            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Quantity <span style={{ color: 'var(--danger)', fontSize: 10 }}>*</span></label>
              <input type="number" min={1} value={form.quantity}
                onChange={(e) => { const val = parseInt(e.target.value, 10); set('quantity', Number.isNaN(val) ? '' : Math.max(1, val)); }}
                className={errors.quantity ? 'error' : ''} />
              {errors.quantity && <span className="err-msg">⚠ {errors.quantity}</span>}
            </div>

            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Unit Price <span style={{ color: 'var(--danger)', fontSize: 10 }}>*</span></label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 13, fontWeight: 700 }}>$</span>
                <input type="number" min={0} step="0.01" value={form.unitPrice}
                  onChange={(e) => set('unitPrice', e.target.value)}
                  className={errors.unitPrice ? 'error' : ''} style={{ paddingLeft: 24 }} />
              </div>
              {errors.unitPrice && <span className="err-msg">⚠ {errors.unitPrice}</span>}
            </div>

            {/* Total — highlighted card */}
            <div className="form-field">
              <label>Total Amount</label>
              <div style={{
                padding: '10px 14px', borderRadius: 'var(--radius)',
                background: 'linear-gradient(135deg, var(--primary-light), #e0e7ff)',
                border: '1.5px solid rgba(99,102,241,0.25)',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 13 }}>$</span>
                <span style={{ fontWeight: 900, fontSize: 18, color: 'var(--primary)', letterSpacing: '-0.5px' }}>{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Status with color preview */}
            <div className="form-field">
              <label>Status</label>
              <div style={{ position: 'relative' }}>
                <select value={form.status} onChange={(e) => set('status', e.target.value)}
                  style={{ background: sc.bg, color: sc.color, borderColor: sc.border, fontWeight: 700, paddingLeft: 32 }}>
                  <option value="Pending">Pending</option>
                  <option value="In progress">In progress</option>
                  <option value="Completed">Completed</option>
                </select>
                <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', width: 8, height: 8, borderRadius: '50%', background: sc.color, boxShadow: `0 0 5px ${sc.color}` }} />
              </div>
            </div>

            <div className="form-field">
              <label>Created By</label>
              <input value={form.createdBy || user?.name || ''} readOnly className="readonly" />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          {errors._api && (
            <div style={{ flex: 1, fontSize: 12, color: 'var(--danger)', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
              ⚠️ {errors._api}
            </div>
          )}
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={submit} disabled={saving} style={{ minWidth: 130 }}>
            {saving ? (
              <>
                <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                Saving…
              </>
            ) : editOrder ? '✓ Update Order' : '+ Create Order'}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
