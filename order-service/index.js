/**
 * VerdeMart – Order Service
 * Handles shopping cart (Redis) and order management
 * Database: Redis (fast cart operations + order persistence)
 */

const express = require('express');
const Redis = require('ioredis');
const axios = require('axios');
const cors = require('cors');
const helmet = require('helmet');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3003;

// ── Middleware ────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());

// ── Redis Client ─────────────────────────────────────────────
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy: (times) => Math.min(times * 500, 5000),
  lazyConnect: true
});

redis.on('connect',  () => console.log('✅ Connected to Redis'));
redis.on('error',    (err) => console.error('Redis error:', err.message));

// ── Service URLs ──────────────────────────────────────────────
const PRODUCT_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';
const USER_URL    = process.env.USER_SERVICE_URL    || 'http://localhost:3001';

// ── Redis Key Helpers ─────────────────────────────────────────
const cartKey  = (userId) => `cart:${userId}`;
const orderKey = (userId) => `orders:${userId}`;
const CART_TTL  = 60 * 60 * 24 * 7; // 7 days

// ═══════════════════════════════════════════════════════════
//  ROUTES
// ═══════════════════════════════════════════════════════════

app.get('/health', async (req, res) => {
  const redisOk = redis.status === 'ready';
  res.json({ status: 'healthy', service: 'order-service', redis: redisOk ? 'connected' : 'disconnected' });
});

// ── CART ENDPOINTS ────────────────────────────────────────────

// GET /cart/:userId – Get cart with enriched product data
app.get('/cart/:userId', async (req, res) => {
  try {
    const raw = await redis.get(cartKey(req.params.userId));
    const cartItems = raw ? JSON.parse(raw) : [];

    if (cartItems.length === 0)
      return res.json({ cart: [], total_price: 0, total_carbon_score: 0, total_items: 0 });

    // Fetch product details for cart items
    const ids = cartItems.map(i => i.product_id);
    const { data } = await axios.post(`${PRODUCT_URL}/by-ids`, { ids });
    const productMap = {};
    data.products.forEach(p => { productMap[p._id] = p; });

    const enrichedCart = cartItems.map(item => {
      const product = productMap[item.product_id];
      return product ? {
        product_id:   item.product_id,
        quantity:     item.quantity,
        name:         product.name,
        price:        product.price,
        image_url:    product.image_url,
        carbon_score: product.carbon_score,
        sustainability: product.sustainability,
        line_total:   (product.price * item.quantity).toFixed(2)
      } : { product_id: item.product_id, quantity: item.quantity, name: 'Product unavailable' };
    }).filter(i => i.name !== 'Product unavailable');

    const total_price        = enrichedCart.reduce((s, i) => s + parseFloat(i.line_total), 0);
    const total_carbon_score = enrichedCart.length > 0
      ? enrichedCart.reduce((s, i) => s + i.carbon_score, 0) / enrichedCart.length
      : 0;

    res.json({
      cart:                enrichedCart,
      total_price:         total_price.toFixed(2),
      total_items:         enrichedCart.reduce((s, i) => s + i.quantity, 0),
      avg_carbon_score:    Math.round(total_carbon_score),
      eco_tip:             total_carbon_score < 30
        ? '🌟 Amazing! Your cart has an excellent carbon footprint.'
        : total_carbon_score < 55
        ? '🌿 Great choices! Your cart is quite eco-friendly.'
        : '💡 Tip: Swap some items for lower carbon-score alternatives!'
    });
  } catch (err) {
    console.error('Cart fetch error:', err.message);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// POST /cart/:userId – Add item to cart
app.post('/cart/:userId', async (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  if (!product_id) return res.status(400).json({ error: 'product_id required' });

  try {
    // Validate product exists
    const { data } = await axios.get(`${PRODUCT_URL}/${product_id}`).catch(() => ({ data: null }));
    if (!data) return res.status(404).json({ error: 'Product not found' });

    const raw = await redis.get(cartKey(req.params.userId));
    const cart = raw ? JSON.parse(raw) : [];

    const existing = cart.find(i => i.product_id === product_id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ product_id, quantity });
    }

    await redis.setex(cartKey(req.params.userId), CART_TTL, JSON.stringify(cart));
    res.json({ message: 'Item added to cart 🛒', cart_count: cart.reduce((s, i) => s + i.quantity, 0) });
  } catch (err) {
    console.error('Add to cart error:', err.message);
    res.status(500).json({ error: 'Failed to add item to cart' });
  }
});

// PUT /cart/:userId/:productId – Update item quantity
app.put('/cart/:userId/:productId', async (req, res) => {
  const { quantity } = req.body;
  if (quantity === undefined) return res.status(400).json({ error: 'quantity required' });

  try {
    const raw = await redis.get(cartKey(req.params.userId));
    let cart = raw ? JSON.parse(raw) : [];

    if (quantity <= 0) {
      cart = cart.filter(i => i.product_id !== req.params.productId);
    } else {
      const item = cart.find(i => i.product_id === req.params.productId);
      if (item) item.quantity = quantity;
    }

    await redis.setex(cartKey(req.params.userId), CART_TTL, JSON.stringify(cart));
    res.json({ message: 'Cart updated', cart_count: cart.reduce((s, i) => s + i.quantity, 0) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// DELETE /cart/:userId – Clear cart
app.delete('/cart/:userId', async (req, res) => {
  await redis.del(cartKey(req.params.userId));
  res.json({ message: 'Cart cleared' });
});

// ── ORDER ENDPOINTS ───────────────────────────────────────────

// POST /checkout/:userId – Place order from cart
app.post('/checkout/:userId', async (req, res) => {
  const { shipping_address, payment_method = 'card' } = req.body;
  if (!shipping_address) return res.status(400).json({ error: 'shipping_address required' });

  try {
    const raw = await redis.get(cartKey(req.params.userId));
    const cartItems = raw ? JSON.parse(raw) : [];
    if (cartItems.length === 0)
      return res.status(400).json({ error: 'Cart is empty' });

    // Fetch product details
    const ids = cartItems.map(i => i.product_id);
    const { data: { products } } = await axios.post(`${PRODUCT_URL}/by-ids`, { ids });
    const productMap = {};
    products.forEach(p => { productMap[p._id] = p; });

    let total_price = 0;
    let total_carbon_saved = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const product = productMap[item.product_id];
      if (!product) continue;

      const line_total = product.price * item.quantity;
      total_price += line_total;
      total_carbon_saved += (product.co2_saved_kg || 0) * item.quantity;

      orderItems.push({
        product_id:   item.product_id,
        name:         product.name,
        quantity:     item.quantity,
        unit_price:   product.price,
        line_total:   line_total,
        carbon_score: product.carbon_score
      });

      // Reduce stock
      await axios.put(`${PRODUCT_URL}/${item.product_id}/stock`, { delta: -item.quantity })
        .catch(() => null);
    }

    const order = {
      id:               uuidv4(),
      user_id:          req.params.userId,
      items:            orderItems,
      total_price:      total_price.toFixed(2),
      carbon_saved_kg:  total_carbon_saved.toFixed(2),
      shipping_address,
      payment_method,
      status:           'confirmed',
      created_at:       new Date().toISOString()
    };

    // Persist order to Redis (list per user)
    const existing = await redis.get(orderKey(req.params.userId));
    const orders = existing ? JSON.parse(existing) : [];
    orders.unshift(order);
    await redis.set(orderKey(req.params.userId), JSON.stringify(orders.slice(0, 50))); // keep last 50

    // Clear cart
    await redis.del(cartKey(req.params.userId));

    // Update user's eco score (best-effort)
    await axios.put(`${USER_URL}/eco-score`, {
      user_id: req.params.userId,
      carbon_saved: total_carbon_saved
    }).catch(() => null);

    res.status(201).json({
      message: `Order placed! You saved ${total_carbon_saved.toFixed(2)} kg CO₂ 🌿`,
      order
    });
  } catch (err) {
    console.error('Checkout error:', err.message);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// GET /orders/:userId – Get order history
app.get('/orders/:userId', async (req, res) => {
  try {
    const raw = await redis.get(orderKey(req.params.userId));
    const orders = raw ? JSON.parse(raw) : [];
    const total_carbon_saved = orders.reduce((s, o) => s + parseFloat(o.carbon_saved_kg || 0), 0);
    res.json({ orders, total_orders: orders.length, total_carbon_saved: total_carbon_saved.toFixed(2) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// ── Start Server ───────────────────────────────────────────────
(async () => {
  try {
    await redis.connect();
    app.listen(PORT, () => {
      console.log(`📦 Order Service running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start Order Service:', err.message);
    process.exit(1);
  }
})();
