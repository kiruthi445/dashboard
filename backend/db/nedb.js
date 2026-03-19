// NeDB adapter — provides a Mongoose-like interface using embedded NeDB
// Used automatically when MongoDB is not available
const Datastore = require('@seald-io/nedb');
const bcrypt = require('bcryptjs');
const path = require('path');

const ordersDb    = new Datastore({ filename: path.join(__dirname, 'orders.db'),    autoload: true });
const dashboardDb = new Datastore({ filename: path.join(__dirname, 'dashboard.db'), autoload: true });
const usersDb     = new Datastore({ filename: path.join(__dirname, 'users.db'),     autoload: true });
const userDashDb  = new Datastore({ filename: path.join(__dirname, 'userdash.db'),  autoload: true });

// Promisify helpers
const p = (fn) => (...args) => new Promise((res, rej) => fn(...args, (e, r) => e ? rej(e) : res(r)));

const ordersFind    = p(ordersDb.find.bind(ordersDb));
const ordersInsert  = p(ordersDb.insert.bind(ordersDb));
const ordersUpdate  = p(ordersDb.update.bind(ordersDb));
const ordersRemove  = p(ordersDb.remove.bind(ordersDb));
const dashFind      = p(dashboardDb.find.bind(dashboardDb));
const dashInsert    = p(dashboardDb.insert.bind(dashboardDb));
const dashUpdate    = p(dashboardDb.update.bind(dashboardDb));
const usersFind     = p(usersDb.find.bind(usersDb));
const usersInsert   = p(usersDb.insert.bind(usersDb));
const usersUpdate   = p(usersDb.update.bind(usersDb));
const userDashFind   = p(userDashDb.find.bind(userDashDb));
const userDashInsert = p(userDashDb.insert.bind(userDashDb));
const userDashUpdate = p(userDashDb.update.bind(userDashDb));

// Normalize NeDB doc to look like Mongoose (_id stays as string)
function norm(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { _id, ...rest };
}

// ── Orders ──────────────────────────────────────────────────────────────────
const Order = {
  async find(filter = {}) {
    const query = {};
    if (filter.orderDate?.$gte) query.orderDate = { $gte: filter.orderDate.$gte };
    if (filter.userId) query.userId = String(filter.userId);
    const docs = await ordersFind(query);
    return docs.map(norm).sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
  },

  async findById(id) {
    const docs = await ordersFind({ _id: id });
    return docs[0] ? norm(docs[0]) : null;
  },

  async create(data) {
    data.totalAmount = (data.quantity || 0) * (parseFloat(data.unitPrice) || 0);
    data.orderDate = data.orderDate || new Date();
    data.createdAt = new Date();
    const doc = await ordersInsert(data);
    return norm(doc);
  },

  async findByIdAndUpdate(id, data, _opts) {
    if (data.quantity && data.unitPrice) {
      data.totalAmount = data.quantity * parseFloat(data.unitPrice);
    }
    await ordersUpdate({ _id: id }, { $set: data });
    const docs = await ordersFind({ _id: id });
    return norm(docs[0]);
  },

  async findByIdAndDelete(id) {
    await ordersRemove({ _id: id });
  }
};

// ── Dashboard ────────────────────────────────────────────────────────────────
const Dashboard = {
  async findOne() {
    const docs = await dashFind({});
    return docs[0] ? norm(docs[0]) : null;
  },

  async create(data) {
    const doc = await dashInsert(data);
    return norm(doc);
  },

  async findOneAndUpdate(_query, data, opts = {}) {
    const docs = await dashFind({});
    if (docs[0]) {
      await dashUpdate({ _id: docs[0]._id }, { $set: data });
      const updated = await dashFind({ _id: docs[0]._id });
      return norm(updated[0]);
    } else if (opts.upsert) {
      const doc = await dashInsert(data);
      return norm(doc);
    }
    return null;
  },

  async save(id, data) {
    await dashUpdate({ _id: id }, { $set: { widgets: data.widgets } });
    const docs = await dashFind({ _id: id });
    return norm(docs[0]);
  }
};

// ── User ─────────────────────────────────────────────────────────────────────
const User = {
  async findOne(query) {
    const docs = await usersFind(query);
    if (!docs[0]) return null;
    const doc = norm(docs[0]);
    // attach comparePassword method
    doc.comparePassword = (plain) => bcrypt.compare(plain, doc.password);
    return doc;
  },

  async create(data) {
    const hashed = await bcrypt.hash(data.password, 10);
    const doc = await usersInsert({ ...data, password: hashed, createdAt: new Date() });
    const result = norm(doc);
    result.comparePassword = (plain) => bcrypt.compare(plain, result.password);
    return result;
  },

  async findByIdAndUpdate(id, data) {
    await usersUpdate({ _id: id }, { $set: data });
    const docs = await usersFind({ _id: id });
    return norm(docs[0]);
  }
};

// ── UserDashboard ─────────────────────────────────────────────────────────────
const UserDash = {
  async findOne(query) {
    const docs = await userDashFind(query);
    return docs[0] ? norm(docs[0]) : null;
  },

  async findOneAndUpdate(query, data, opts = {}) {
    const docs = await userDashFind(query);
    if (docs[0]) {
      await userDashUpdate({ _id: docs[0]._id }, { $set: data });
      const updated = await userDashFind({ _id: docs[0]._id });
      return norm(updated[0]);
    } else if (opts.upsert) {
      const doc = await userDashInsert({ ...query, ...data });
      return norm(doc);
    }
    return null;
  },
};

module.exports = { Order, Dashboard, User, UserDash, isNeDB: true };
