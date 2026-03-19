const mongoose = require('mongoose');

const widgetSchema = new mongoose.Schema({
  id:       { type: String, required: true },
  type:     { type: String, required: true }, // bar, line, pie, area, scatter, table, kpi
  title:    { type: String, default: 'Untitled' },
  description: { type: String },
  // Grid position
  x:        { type: Number, default: 0 },
  y:        { type: Number, default: 0 },
  w:        { type: Number, default: 4 },
  h:        { type: Number, default: 4 },
  // Widget-specific config stored as flexible object
  config:   { type: mongoose.Schema.Types.Mixed, default: {} }
});

const dashboardSchema = new mongoose.Schema({
  widgets: [widgetSchema]
}, { timestamps: true });

module.exports = mongoose.model('Dashboard', dashboardSchema);
