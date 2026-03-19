const router = require('express').Router();
const { authenticate } = require('../middleware/auth');

function getOrder() {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState === 1) return require('../models/Order');
  return require('../db/nedb').Order;
}

function dateFilter(range) {
  const now = new Date();
  if (range === 'today') { const s = new Date(now); s.setHours(0,0,0,0); return { $gte: s }; }
  if (range === 'last7')  return { $gte: new Date(now - 7  * 86400000) };
  if (range === 'last30') return { $gte: new Date(now - 30 * 86400000) };
  if (range === 'last90') return { $gte: new Date(now - 90 * 86400000) };
  return null;
}

// GET all orders — admin sees all, user sees own
router.get('/', authenticate, async (req, res) => {
  try {
    const Order = getOrder();
    const { range } = req.query;
    const filter = {};
    const df = dateFilter(range);
    if (df) filter.orderDate = df;
    if (req.user.role !== 'admin') filter.userId = req.user.id;
    const raw = await Order.find(filter);
    const orders = raw.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
    res.json(orders);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST create order (user creates for themselves)
router.post('/', authenticate, async (req, res) => {
  try {
    const Order = getOrder();
    const data = { ...req.body };

    // Ensure numeric values are properly typed and in range
    const quantity = parseInt(data.quantity, 10);
    const unitPrice = parseFloat(data.unitPrice);
    data.quantity = Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
    data.unitPrice = Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0;

    data.totalAmount = data.quantity * data.unitPrice;
    data.userId = req.user.id;
    data.userName = req.user.name;
    // Ensure createdBy is always set (even if frontend sends it empty)
    data.createdBy = req.user.name;
    const order = await Order.create(data);
    res.status(201).json(order);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// PUT update order — admin can update any, user can only update own
router.put('/:id', authenticate, async (req, res) => {
  try {
    const Order = getOrder();
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (req.user.role !== 'admin' && String(order.userId) !== req.user.id) {
      return res.status(403).json({ error: 'Not allowed' });
    }
    const data = { ...req.body };
    if (data.quantity !== undefined) {
      const quantity = parseInt(data.quantity, 10);
      if (Number.isFinite(quantity)) data.quantity = quantity;
    }
    if (data.unitPrice !== undefined) {
      const unitPrice = parseFloat(data.unitPrice);
      if (Number.isFinite(unitPrice)) data.unitPrice = unitPrice;
    }
    if (data.quantity !== undefined && data.unitPrice !== undefined) {
      if (Number.isFinite(data.quantity) && Number.isFinite(data.unitPrice)) {
        data.totalAmount = data.quantity * data.unitPrice;
      }
    }
    const updated = await Order.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    res.json(updated);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// PATCH update status only — admin only
router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const Order = getOrder();
    const { status } = req.body;
    const allowed = ['Pending', 'In progress', 'Completed'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const updated = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Order not found' });
    res.json(updated);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// DELETE order — admin can delete any; user can only cancel their own Pending orders
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const Order = getOrder();
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (req.user.role !== 'admin') {
      if (String(order.userId) !== req.user.id)
        return res.status(403).json({ error: 'Not allowed' });
      if (order.status !== 'Pending')
        return res.status(403).json({ error: 'Only Pending orders can be cancelled' });
    }
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
