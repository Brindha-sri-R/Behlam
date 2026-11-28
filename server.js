require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const store = require('./backend/store');
const { hashPassword, verifyPassword, signToken, requireAuth } = require('./backend/auth');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const ADMIN_KEY = (process.env.ADMIN_KEY || 'behlam-ustad-2026').trim();
const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();

const VALID_ORDER_STATUSES = [
  'received',
  'preparing',
  'dum_sealing',
  'out_for_delivery',
  'completed',
  'cancelled'
];

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    provider: user.provider || 'local'
  };
}

function requireAdmin(req, res, next) {
  const key = req.headers['x-admin-key'] || req.query.key;
  if (!key || key !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized: invalid or missing admin key.' });
  }
  return next();
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/admin', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/api/health', async (_req, res) => {
  try {
    const info = await store.getHealthInfo();
    res.json({
      ok: true,
      service: 'behlam-fullstack',
      env: process.env.NODE_ENV || 'development',
      ...info
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Auth endpoints
app.get('/api/auth/config', (_req, res) => {
  res.json({ googleClientId: GOOGLE_CLIENT_ID });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const name = String((req.body && req.body.name) || '').trim();
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const password = String((req.body && req.body.password) || '');

    if (name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await store.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const user = await store.createUser({
      id: `usr-${Date.now()}`,
      name,
      email,
      passwordHash: hashPassword(password),
      provider: 'local',
      createdAt: new Date().toISOString()
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const password = String((req.body && req.body.password) || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await store.findUserByEmail(email);
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential, email: rawEmail, name: rawName } = req.body || {};
    let email = '';
    let name = '';

    if (GOOGLE_CLIENT_ID && credential) {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
      );
      if (!verifyRes.ok) {
        return res.status(401).json({ error: 'Invalid Google credential.' });
      }
      const info = await verifyRes.json();
      if (info.aud !== GOOGLE_CLIENT_ID || String(info.email_verified) !== 'true') {
        return res.status(401).json({ error: 'Google token verification failed.' });
      }
      email = String(info.email || '').toLowerCase();
      name = String(info.name || email.split('@')[0]);
    } else {
      email = String(rawEmail || '').trim().toLowerCase();
      name = String(rawName || '').trim() || email.split('@')[0];
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Valid Google email is required.' });
      }
    }

    let user = await store.findUserByEmail(email);
    if (!user) {
      user = await store.createUser({
        id: `usr-${Date.now()}`,
        name,
        email,
        provider: 'google',
        createdAt: new Date().toISOString()
      });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  return res.json({
    user: {
      id: req.user.sub,
      name: req.user.name,
      email: req.user.email,
      provider: req.user.provider
    }
  });
});

// Menu endpoints
app.get('/api/menu', async (_req, res) => {
  try {
    res.json(await store.getMenu());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/menu/:id', requireAdmin, async (req, res) => {
  try {
    const { price, available, badge } = req.body || {};
    const updates = {};
    if (typeof price === 'number' && price > 0) updates.price = Math.round(price);
    if (typeof available === 'boolean') updates.available = available;
    if (typeof badge === 'string' && badge.trim()) updates.badge = badge.trim();

    const item = await store.updateMenuItem(req.params.id, updates);
    if (!item) return res.status(404).json({ error: 'Menu item not found.' });
    return res.json({ updated: true, item });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Testimonials endpoints
app.get('/api/testimonials', async (_req, res) => {
  try {
    res.json(await store.getTestimonials());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/testimonials', async (req, res) => {
  try {
    const { author, occasion, text, rating } = req.body || {};
    if (!author || !text || String(text).trim().length < 10) {
      return res.status(400).json({ error: 'Author and review text (min 10 chars) are required.' });
    }
    const entry = await store.addTestimonial({
      id: `rev-${Date.now()}`,
      author: String(author).trim(),
      occasion: String(occasion || 'Dastarkhwan Guest').trim(),
      text: String(text).trim(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      createdAt: new Date().toISOString()
    });
    return res.status(201).json(entry);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Orders endpoints (POST requires authenticated user)
app.get('/api/orders', requireAdmin, async (req, res) => {
  try {
    return res.json(await store.getOrders(req.query.status));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/orders/:orderId', async (req, res) => {
  try {
    const order = await store.getOrderById(req.params.orderId);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    return res.json({
      orderId: order.orderId,
      status: order.status,
      orderType: order.orderType,
      total: order.total,
      items: order.items,
      estimatedMinutes: order.estimatedMinutes,
      createdAt: order.createdAt
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', requireAuth, async (req, res) => {
  try {
    const { customerName, customerPhone, orderType, deliveryAddress, notes, items } = req.body || {};
    if (!customerName || !customerPhone || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Missing required customer or item fields.' });
    }

    let serverTotal = 0;
    const verifiedItems = [];

    for (const reqItem of items) {
      const qty = Math.max(1, Math.min(50, Number(reqItem.qty) || 1));
      const match = await store.findMenuItem(reqItem.id);
      if (!match) {
        return res.status(400).json({ error: `Unknown menu item: ${reqItem.id}` });
      }
      const unitPrice = match.item.price;
      serverTotal += unitPrice * qty;
      verifiedItems.push({
        id: match.item.id,
        name: match.item.name,
        price: unitPrice,
        qty
      });
    }

    const orderId = `BLM-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderRecord = await store.createOrder({
      orderId,
      userId: req.user.sub,
      userEmail: req.user.email,
      status: 'received',
      estimatedMinutes: orderType === 'pickup' ? 25 : 40,
      customerName: String(customerName).trim(),
      customerPhone: String(customerPhone).trim(),
      orderType: orderType === 'pickup' ? 'pickup' : 'delivery',
      deliveryAddress: orderType === 'pickup' ? 'Self Pickup' : String(deliveryAddress || '').trim(),
      notes: String(notes || '').trim(),
      items: verifiedItems,
      total: serverTotal,
      createdAt: new Date().toISOString()
    });

    if (process.env.ORDER_WEBHOOK_URL) {
      try {
        await fetch(process.env.ORDER_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: `New Behlam Order ${orderId} (${orderRecord.customerName}) — ₹${serverTotal}`,
            order: orderRecord
          })
        });
      } catch (err) {
        console.error('Webhook notification failed:', err.message);
      }
    }

    return res.status(201).json({
      orderId: orderRecord.orderId,
      status: orderRecord.status,
      total: orderRecord.total,
      estimatedMinutes: orderRecord.estimatedMinutes
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:orderId/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!VALID_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed: ${VALID_ORDER_STATUSES.join(', ')}`
      });
    }

    const order = await store.updateOrderStatus(req.params.orderId, status);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    return res.json({ updated: true, orderId: order.orderId, status: order.status });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Newsletter endpoints
app.get('/api/newsletter', requireAdmin, async (_req, res) => {
  try {
    res.json(await store.getSubscribers());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const rawEmail = String((req.body && req.body.email) || '').trim().toLowerCase();
    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const { alreadySubscribed } = await store.addSubscriber(rawEmail);
    return res.status(201).json({
      subscribed: true,
      alreadySubscribed,
      message: alreadySubscribed
        ? `JazakAllah Khair! ${rawEmail} is already on our Friday Jumma & Eid Feast list.`
        : `JazakAllah Khair! ${rawEmail} is now on our Friday Jumma & Eid Feast list.`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Ensure all unmatched /api/* routes and errors always return JSON
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use('/api', (err, _req, res, _next) => {
  res.status(err.status || 500).json({ error: err.message || 'Internal server error.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Behlam full-stack server running at http://localhost:${PORT}`);
    console.log(`Kitchen Admin Dashboard: http://localhost:${PORT}/admin`);
  });
}

module.exports = app;
