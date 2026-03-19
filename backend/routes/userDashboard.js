const router = require('express').Router();
const { authenticate } = require('../middleware/auth');

// Lazy-load the right model depending on which DB is active
let _mongoModel = null;
function getModel() {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState === 1) {
    if (!_mongoModel) {
      const schema = new mongoose.Schema({
        userId:  { type: String, required: true, unique: true },
        widgets: { type: mongoose.Schema.Types.Mixed, default: [] },
      }, { timestamps: true });
      _mongoModel = mongoose.models.UserDashboard || mongoose.model('UserDashboard', schema);
    }
    return _mongoModel;
  }
  // NeDB fallback
  return require('../db/nedb').UserDash;
}

// GET /api/user-dashboard
router.get('/', authenticate, async (req, res) => {
  try {
    const Model = getModel();
    const doc = await Model.findOne({ userId: req.user.id });
    res.json(doc || { widgets: [] });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/user-dashboard
router.post('/', authenticate, async (req, res) => {
  try {
    const { widgets } = req.body;
    const Model = getModel();
    const doc = await Model.findOneAndUpdate(
      { userId: req.user.id },
      { widgets },
      { upsert: true, new: true }
    );
    res.json(doc);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

module.exports = router;
