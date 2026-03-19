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
  firstName:'', lastName:'', email:'', phone:'', street:'', city:'', state:'', postalCode:'', country:'United States',
  product:'Fiber Internet 300 Mbps', quantity:1, unitPrice: 49.99, status:'Pending',
};

const SECTION = ({ icon, title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '20px 0 14px', paddingBottom: 10, borderBottom: '2px solid var(--primary-light)' }}>
    <span style={{ fontSize: 16 }}>{icon}</span>
    <span style={{ fontWeight: 700, fontSize: 11, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: 0.8 }}>{title}</span>
  </div>
);

export default function OrderModal({ onClose, editOrder, initialProduct }) {
  const { user } = useAuthStore();
  const initProduct = initialProduct || 'Fiber Internet 300 Mbps';
  const [form, setForm] = useState(editOrder ? { ...editOrder } : {
    ...EMPTY,
    product: initProduct,
    unitPrice: PRODUCT_PRICES[initProduct] ?? 49.99,
    createdBy: user?.name || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const { createOrder, updateOrder } = useStore();

  const total = (parseFloat(form.unitPrice) || 0) * (parseInt(form.quantity) || 0);
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    ['firstName','lastName','email','phone','street','city','state','postalCode','country','product','unitPrice']
      .forEach((k) => { if (!form[k]) e[k] = 'Required'; });
    if (form.quantity < 1) e.quantity = 'Min 1';
    return e;
  };

  const submit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      const payload = { ...form, totalAmount: total };
      if (editOrder) await updateOrder(editOrder._id, payload);
      else await createOrder(payload);
      onClose();
    } catch (err) {
      setErrors({ _api: err.response?.data?.error || 'Failed to save order. Please try again.' });
    } finally { setSaving(false); }
  };

  const Field = ({ label, fkey, type = 'text', icon }) => (
    <div className="form-field">
      <label>{label} *</label>
      <div style={{ position: 'relative' }}>
        {icon && <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, pointerEvents: 'none' }}>{icon}</span>}
        <input type={type} value={form[fkey]}
          onChange={(e) => set(fkey, type === 'number' ? parseFloat(e.target.value) : e.target.value)}
          className={errors[fkey] ? 'error' : ''}
          style={icon ? { paddingLeft: 32 } : {}} />
      </div>
      {errors[fkey] && <span className="err-msg">{errors[fkey]}</span>}
    </div>
  );

  const Select = ({ label, fkey, options }) => (
    <div className="form-field">
      <label>{label} *</label>
      <select value={form[fkey]} onChange={(e) => set(fkey, e.target.value)} className={errors[fkey] ? 'error' : ''}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      {errors[fkey] && <span className="err-msg">{errors[fkey]}</span>}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
              {editOrder ? '✏️' : '📦'}
            </div>
            <h2>{editOrder ? 'Edit Order' : 'New Order'}</h2>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <SECTION icon="👤" title="Customer Information" />
          <div className="form-grid">
            <Field label="First Name"      fkey="firstName" icon="👤" />
            <Field label="Last Name"       fkey="lastName" />
            <Field label="Email ID"        fkey="email"     type="email" icon="✉️" />
            <Field label="Phone Number"    fkey="phone"     icon="📞" />
            <Field label="Street Address"  fkey="street"    icon="🏠" />
            <Field label="City"            fkey="city"      icon="🏙️" />
            <Field label="State / Province" fkey="state" />
            <Field label="Postal Code"     fkey="postalCode" />
            <Select label="Country" fkey="country" options={['United States','Canada','Australia','Singapore','Hong Kong']} />
          </div>

          <SECTION icon="🛒" title="Order Information" />
          <div className="form-grid">
            <div className="form-field">
              <label>Product *</label>
              <select value={form.product}
                onChange={(e) => {
                  const p = e.target.value;
                  set('product', p);
                  if (!editOrder) set('unitPrice', PRODUCT_PRICES[p] || '');
                }}
                className={errors.product ? 'error' : ''}>
                {['Fiber Internet 300 Mbps','5G Unlimited Mobile Plan','Fiber Internet 1 Gbps','Business Internet 500 Mbps','VoIP Corporate Package'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>

            <div className="form-field">
              <label>Quantity *</label>
              <input type="number" min={1} value={form.quantity}
                onChange={(e) => set('quantity', Math.max(1, parseInt(e.target.value) || 1))}
                className={errors.quantity ? 'error' : ''} />
              {errors.quantity && <span className="err-msg">{errors.quantity}</span>}
            </div>

            <div className="form-field">
              <label>Unit Price *</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 13, fontWeight: 600 }}>$</span>
                <input type="number" min={0} step="0.01" value={form.unitPrice}
                  onChange={(e) => set('unitPrice', e.target.value)}
                  className={errors.unitPrice ? 'error' : ''}
                  style={{ paddingLeft: 22 }} />
              </div>
              {errors.unitPrice && <span className="err-msg">{errors.unitPrice}</span>}
            </div>

            <div className="form-field">
              <label>Total Amount</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 13, fontWeight: 600 }}>$</span>
                <input value={total.toFixed(2)} readOnly className="readonly" style={{ paddingLeft: 22, fontWeight: 700, color: 'var(--primary)' }} />
              </div>
            </div>

            {user?.role === 'admin' ? (
              <Select label="Status" fkey="status" options={['Pending','In progress','Completed']} />
            ) : (
              <div className="form-field">
                <label>Status</label>
                <input value={form.status} readOnly className="readonly" />
              </div>
            )}
            <div className="form-field">
              <label>Created By</label>
              <input value={form.createdBy} readOnly className="readonly"
                style={{ background: 'var(--bg)', color: 'var(--text-muted)', cursor: 'not-allowed' }} />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          {errors._api && (
            <div style={{ flex: 1, fontSize: 12, color: 'var(--danger)', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '7px 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
              ⚠️ {errors._api}
            </div>
          )}
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={submit} disabled={saving}
            style={{ minWidth: 120 }}>
            {saving ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                Saving…
              </span>
            ) : editOrder ? '✓ Update Order' : '+ Create Order'}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
