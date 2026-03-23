const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/halleyx_dashboard';

// Enable trust proxy for proper IP detection on Vercel/Render
app.set('trust proxy', 1);

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://your-frontend-domain.vercel.app', 'https://your-render-domain.onrender.com']
    : true,
  credentials: true
}));
app.use(express.json({ limit: '10mb' })); // Increase payload limit if needed

// Simple in-memory cache for production
const cache = new Map();
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes for API responses

// Cache middleware for GET requests
app.use('/api', (req, res, next) => {
  if (req.method === 'GET' && process.env.NODE_ENV === 'production') {
    const key = req.originalUrl;
    const cached = cache.get(key);

    if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
      return res.json(cached.data);
    }

    // Store original json method
    const originalJson = res.json;
    res.json = function(data) {
      cache.set(key, { data, timestamp: Date.now() });
      return originalJson.call(this, data);
    };
  }
  next();
});

app.use('/api/auth',           require('./routes/auth'));
app.use('/api/orders',         require('./routes/orders'));
app.use('/api/dashboard',      require('./routes/dashboard'));
app.use('/api/user-dashboard', require('./routes/userDashboard'));

// Health check with caching for load balancers
app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=30'); // Cache for 30 seconds
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'mongodb' : 'nedb',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Keep-alive endpoint for serverless platforms
app.get('/api/ping', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=300'); // Cache for 5 minutes
  res.json({ pong: true, timestamp: Date.now() });
});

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
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // Increased timeout
      maxPoolSize: 10, // Connection pooling
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false,
      bufferMaxEntries: 0
    });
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
