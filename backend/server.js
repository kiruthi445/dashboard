const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/halleyx_dashboard';

app.use(cors());
app.use(express.json());

// Will be set to either Mongoose User model or NeDB User adapter
global.__UserModel = null;

app.use('/api/auth',           require('./routes/auth'));
app.use('/api/orders',         require('./routes/orders'));
app.use('/api/dashboard',      require('./routes/dashboard'));
app.use('/api/user-dashboard', require('./routes/userDashboard'));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'mongodb' : 'nedb' }));

async function seedDefaults(UserModel) {
  const adminExists = await UserModel.findOne({ role: 'admin' });
  if (!adminExists) {
    await UserModel.create({ name: 'Admin', email: 'admin@halleyx.com', password: 'admin123', role: 'admin' });
    console.log('🌱 Default admin created  → admin@halleyx.com / admin123');
  }
  const userExists = await UserModel.findOne({ role: 'user' });
  if (!userExists) {
    await UserModel.create({ name: 'John Doe', email: 'user@halleyx.com', password: 'user123', role: 'user' });
    console.log('🌱 Default user created   → user@halleyx.com  / user123');
  }
}

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    console.log('✅ MongoDB connected:', MONGO_URI);
    const MongoUser = require('./models/User');
    global.__UserModel = MongoUser;
    await seedDefaults(MongoUser);
  } catch (err) {
    console.warn('⚠️  Could not connect to MongoDB at', MONGO_URI);
    console.warn('   Reason:', err.message);
    console.log('🔄 Falling back to file-based NeDB...');
    const { User: NedbUser } = require('./db/nedb');
    global.__UserModel = NedbUser;
    await seedDefaults(NedbUser);
    console.log('✅ NeDB ready (persistent file storage)');
  }

  app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
}

startServer();
