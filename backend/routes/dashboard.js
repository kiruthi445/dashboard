const router = require('express').Router();
const { authenticate, adminOnly } = require('../middleware/auth');

function getDashboard() {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState === 1) return require('../models/Dashboard');
  return require('../db/nedb').Dashboard;
}

// GET dashboard config — admin only
router.get('/', authenticate, adminOnly, async (req, res) => {
  try {
    const Dashboard = getDashboard();
    const dashboard = await Dashboard.findOne();
    res.json(dashboard || { widgets: [] });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST save/update dashboard config — admin only
router.post('/', authenticate, adminOnly, async (req, res) => {
  try {
    const Dashboard = getDashboard();
    const { widgets } = req.body;
    const dashboard = await Dashboard.findOneAndUpdate(
      {},
      { widgets },
      { upsert: true, new: true }
    );
    res.json(dashboard);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

module.exports = router;
