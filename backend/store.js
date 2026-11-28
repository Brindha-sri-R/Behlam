const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'behlam-data')
  : path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const SEED_DATA = {
  menu: {
    biryani: [
      {
        id: 'mutton-dum',
        name: 'Hyderabadi Mutton Dum',
        desc: 'Tender 100% Halal goat marinated overnight in hung curd and shahi jeera, layered with aged basmati and Kashmiri saffron.',
        price: 480,
        badge: 'Ustad Special',
        img: 'assets/dish-mutton-dum.jpg',
        available: true
      },
      {
        id: 'chicken-dum',
        name: 'Lucknowi Chicken Dum',
        desc: 'Aromatic Awadhi-style chicken slow-cooked in yakhni stock, kewra water, roasted cashews, and golden raisins.',
        price: 390,
        badge: 'Best Seller',
        img: 'assets/dish-chicken-dum.jpg',
        available: true
      },
      {
        id: 'seekh-biryani',
        name: 'Nizami Seekh Biryani',
        desc: 'Fragrant saffron basmati crowned with charcoal-grilled mutton seekh kebabs, pickled shallots, and fresh pudina.',
        price: 440,
        badge: 'Charcoal Dum',
        img: 'assets/dish-seekh-biryani.jpg',
        available: true
      }
    ],
    kebabs: [
      {
        id: 'galouti-kebab',
        name: 'Mughlai Galouti Kebab',
        desc: 'Melt-in-the-mouth minced lamb patties seared in pure desi ghee with 32 secret Mughlai spices and ulte tawe ka paratha.',
        price: 360,
        badge: 'Royal Recipe',
        img: 'assets/dish-galouti.jpg',
        available: true
      },
      {
        id: 'chicken-tikka',
        name: 'Tandoori Seekh & Tikka',
        desc: 'Charcoal-roasted boneless chicken & seekh marinated in Kashmiri red chili, hung curd, and smoky kasuri methi.',
        price: 320,
        badge: 'Smoky Grill',
        img: 'assets/dish-tikka.jpg',
        available: true
      },
      {
        id: 'shami-kebab',
        name: 'Mutton Shami Kebab',
        desc: 'Crisp outside, velvety inside; spiced minced mutton and chana dal patties served with fresh mint-coriander chutney.',
        price: 340,
        badge: '100% Halal',
        img: 'assets/dish-shami.jpg',
        available: true
      }
    ],
    desserts: [
      {
        id: 'shahi-tukda',
        name: 'Shahi Tukda',
        desc: 'Crisp ghee-toasted brioche soaked in saffron rabri, garnished with pistachios, rose petals, and edible silver varq.',
        price: 220,
        badge: 'Nawab Favorite',
        img: 'assets/dish-shahi-tukda.jpg',
        available: true
      },
      {
        id: 'phirni',
        name: 'Kashmiri Saffron Phirni',
        desc: 'Slow-simmered ground basmati pudding chilled in earthen matkas with green cardamom and dried rose petals.',
        price: 180,
        badge: 'Earthen Matka',
        img: 'assets/dish-phirni.jpg',
        available: true
      },
      {
        id: 'double-meetha',
        name: 'Double Ka Meetha',
        desc: 'Traditional Hyderabadi bread pudding infused with rich khoya, saffron strands, and golden ghee-roasted cashews.',
        price: 210,
        badge: 'Eid Classic',
        img: 'assets/dish-double-meetha.jpg',
        available: true
      }
    ]
  },
  testimonials: [
    {
      id: 'rev-1',
      text: 'The moment we broke the atta seal on the Hyderabadi Mutton Handi, the aroma of Kashmiri saffron, rose water, and roasted shahi jeera filled our entire home. Truly the most authentic Muslim dum biryani in town!',
      author: 'Tariq Ahmed',
      occasion: 'Friday Jumma Family Feast',
      rating: 5
    },
    {
      id: 'rev-2',
      text: 'We ordered 6 handis and Shahi Tukda for our Eid Dawat. Every guest asked where the biryani came from—the meat fell right off the bone and the rice was long, fluffy, and full of barakah.',
      author: 'Ayesha Siddiqui',
      occasion: 'Eid-ul-Fitr Dawat Host',
      rating: 5
    },
    {
      id: 'rev-3',
      text: 'From the complimentary Burhani Raita to the smoky Galouti Kebabs, Behlam brings old-city Muslim kitchen soul into every single bite. Our go-to for every Ramadan Iftar.',
      author: 'Bilal Qureshi',
      occasion: 'Ramadan Iftar Gathering',
      rating: 5
    }
  ],
  users: [],
  orders: [],
  subscribers: []
};

// ---------------- MongoDB Connection (Cached for Vercel Serverless) ----------------
let cachedClient = global._behlamMongoClient || null;

async function getMongoDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  if (!cachedClient) {
    cachedClient = new MongoClient(uri);
    await cachedClient.connect();
    global._behlamMongoClient = cachedClient;
  }

  const dbName = process.env.MONGODB_DB || 'behlam';
  const db = cachedClient.db(dbName);

  // Auto-seed menu & testimonials once if collections are empty
  const menuCount = await db.collection('menu').countDocuments();
  if (menuCount === 0) {
    const menuDocs = [];
    for (const [category, items] of Object.entries(SEED_DATA.menu)) {
      items.forEach((item, index) => menuDocs.push({ ...item, category, sortOrder: index }));
    }
    if (menuDocs.length) await db.collection('menu').insertMany(menuDocs);
  }

  const revCount = await db.collection('testimonials').countDocuments();
  if (revCount === 0) {
    await db.collection('testimonials').insertMany(SEED_DATA.testimonials.map((t) => ({ ...t })));
  }

  return db;
}

// ---------------- Local JSON Fallback ----------------
function ensureJsonDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(SEED_DATA, null, 2), 'utf8');
  }
}

function readJsonDb() {
  ensureJsonDb();
  const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  if (!Array.isArray(parsed.users)) parsed.users = [];
  if (!Array.isArray(parsed.orders)) parsed.orders = [];
  if (!Array.isArray(parsed.subscribers)) parsed.subscribers = [];
  return parsed;
}

function writeJsonDb(data) {
  ensureJsonDb();
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

// ---------------- Unified Async Store API ----------------
async function getHealthInfo() {
  const mongo = await getMongoDb();
  if (mongo) {
    const [users, orders, subscribers, testimonials] = await Promise.all([
      mongo.collection('users').countDocuments(),
      mongo.collection('orders').countDocuments(),
      mongo.collection('subscribers').countDocuments(),
      mongo.collection('testimonials').countDocuments()
    ]);
    return { storage: 'mongodb', counts: { users, orders, subscribers, testimonials } };
  }
  const db = readJsonDb();
  return {
    storage: 'json',
    counts: {
      users: db.users.length,
      orders: db.orders.length,
      subscribers: db.subscribers.length,
      testimonials: db.testimonials.length
    }
  };
}

async function getMenu() {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo.collection('menu').find({}).sort({ sortOrder: 1 }).toArray();
    const grouped = { biryani: [], kebabs: [], desserts: [] };
    for (const doc of docs) {
      const { _id, category, sortOrder, ...item } = doc;
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(item);
    }
    return grouped;
  }
  return readJsonDb().menu;
}

async function findMenuItem(id) {
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo.collection('menu').findOne({ id });
    if (!doc) return null;
    const { _id, category, sortOrder, ...item } = doc;
    return { category, item };
  }
  const db = readJsonDb();
  for (const [category, list] of Object.entries(db.menu)) {
    const item = list.find((entry) => entry.id === id);
    if (item) return { category, item };
  }
  return null;
}

async function updateMenuItem(id, updates) {
  const mongo = await getMongoDb();
  if (mongo) {
    const result = await mongo.collection('menu').findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    );
    if (!result) return null;
    const { _id, category, sortOrder, ...item } = result;
    return item;
  }
  const db = readJsonDb();
  for (const list of Object.values(db.menu)) {
    const item = list.find((entry) => entry.id === id);
    if (item) {
      Object.assign(item, updates);
      writeJsonDb(db);
      return item;
    }
  }
  return null;
}

async function getTestimonials() {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo.collection('testimonials').find({}).toArray();
    return docs.map(({ _id, ...rest }) => rest);
  }
  return readJsonDb().testimonials;
}

async function addTestimonial(entry) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection('testimonials').insertOne({ ...entry });
    return entry;
  }
  const db = readJsonDb();
  db.testimonials.unshift(entry);
  writeJsonDb(db);
  return entry;
}

async function findUserByEmail(email) {
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo.collection('users').findOne({ email });
    if (!doc) return null;
    const { _id, ...user } = doc;
    return user;
  }
  return readJsonDb().users.find((u) => u.email === email) || null;
}

async function createUser(user) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection('users').insertOne({ ...user });
    return user;
  }
  const db = readJsonDb();
  db.users.push(user);
  writeJsonDb(db);
  return user;
}

async function createOrder(orderRecord) {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection('orders').insertOne({ ...orderRecord });
    return orderRecord;
  }
  const db = readJsonDb();
  db.orders.push(orderRecord);
  writeJsonDb(db);
  return orderRecord;
}

async function getOrders(statusFilter) {
  const mongo = await getMongoDb();
  if (mongo) {
    const query = statusFilter ? { status: statusFilter } : {};
    const docs = await mongo.collection('orders').find(query).sort({ createdAt: -1 }).toArray();
    return docs.map(({ _id, ...rest }) => rest);
  }
  const db = readJsonDb();
  const list = statusFilter ? db.orders.filter((o) => o.status === statusFilter) : db.orders;
  return [...list].reverse();
}

async function getOrderById(orderId) {
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo.collection('orders').findOne({ orderId });
    if (!doc) return null;
    const { _id, ...order } = doc;
    return order;
  }
  return readJsonDb().orders.find((o) => o.orderId === orderId) || null;
}

async function updateOrderStatus(orderId, status) {
  const updatedAt = new Date().toISOString();
  const mongo = await getMongoDb();
  if (mongo) {
    const result = await mongo.collection('orders').findOneAndUpdate(
      { orderId },
      { $set: { status, updatedAt } },
      { returnDocument: 'after' }
    );
    if (!result) return null;
    const { _id, ...order } = result;
    return order;
  }
  const db = readJsonDb();
  const order = db.orders.find((o) => o.orderId === orderId);
  if (!order) return null;
  order.status = status;
  order.updatedAt = updatedAt;
  writeJsonDb(db);
  return order;
}

async function addSubscriber(email) {
  const mongo = await getMongoDb();
  if (mongo) {
    const existing = await mongo.collection('subscribers').findOne({ email });
    if (existing) return { alreadySubscribed: true };
    await mongo.collection('subscribers').insertOne({
      email,
      subscribedAt: new Date().toISOString()
    });
    return { alreadySubscribed: false };
  }
  const db = readJsonDb();
  const exists = db.subscribers.some((s) => s.email === email);
  if (!exists) {
    db.subscribers.push({ email, subscribedAt: new Date().toISOString() });
    writeJsonDb(db);
  }
  return { alreadySubscribed: exists };
}

async function getSubscribers() {
  const mongo = await getMongoDb();
  if (mongo) {
    const docs = await mongo.collection('subscribers').find({}).sort({ subscribedAt: -1 }).toArray();
    return docs.map(({ _id, ...rest }) => rest);
  }
  return [...readJsonDb().subscribers].reverse();
}

module.exports = {
  getHealthInfo,
  getMenu,
  findMenuItem,
  updateMenuItem,
  getTestimonials,
  addTestimonial,
  findUserByEmail,
  createUser,
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  addSubscriber,
  getSubscribers
};
