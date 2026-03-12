/**
 * VerdeMart – Product Service
 * Handles product catalog, sustainability scoring, and eco-badges
 * Database: MongoDB (flexible schema for product attributes)
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3002;

// ── OpenAI Client ─────────────────────────────────────────────
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── Middleware ────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());

// ── MongoDB Schema ────────────────────────────────────────────
const productSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  description:  { type: String, required: true },
  price:        { type: Number, required: true, min: 0 },
  category:     {
    type: String,
    required: true,
    enum: ['Organic Food', 'Eco Home', 'Green Fashion', 'Clean Beauty', 'Zero Waste', 'Other']
  },
  brand:        { type: String, trim: true },
  image_url:    { type: String, default: '' },
  stock:        { type: Number, default: 0, min: 0 },

  // ── Sustainability Metadata (VerdeMart's core innovation) ──
  carbon_score: { type: Number, min: 1, max: 100, required: true },
    // Lower = better: 1–30 = excellent, 31–60 = good, 61–100 = average
  eco_badges:   {
    organic:     { type: Boolean, default: false },
    recycled:    { type: Boolean, default: false },
    fair_trade:  { type: Boolean, default: false },
    zero_waste:  { type: Boolean, default: false },
    vegan:       { type: Boolean, default: false },
    local:       { type: Boolean, default: false }
  },
  co2_saved_kg:     { type: Number, default: 0 }, // vs. conventional equivalent
  recyclability_pct: { type: Number, min: 0, max: 100, default: 0 },
  sourcing_country:  { type: String, default: 'Unknown' },

  // ── Stats ─────────────────────────────────────────────────
  avg_rating:   { type: Number, default: 0, min: 0, max: 5 },
  total_reviews:{ type: Number, default: 0 },
  times_sold:   { type: Number, default: 0 },
  is_active:    { type: Boolean, default: true }
}, { timestamps: true });

// Full-text search index
productSchema.index({ name: 'text', description: 'text', brand: 'text' });
productSchema.index({ category: 1, carbon_score: 1 });

const Product = mongoose.model('Product', productSchema);

// ── Helper: compute sustainability grade ──────────────────────
function getGrade(carbon_score) {
  if (carbon_score <= 20) return { grade: 'A+', label: 'Exceptional', color: '#00c853' };
  if (carbon_score <= 35) return { grade: 'A',  label: 'Excellent',   color: '#43a047' };
  if (carbon_score <= 50) return { grade: 'B',  label: 'Good',        color: '#7cb342' };
  if (carbon_score <= 70) return { grade: 'C',  label: 'Fair',        color: '#fdd835' };
  return                           { grade: 'D',  label: 'Average',     color: '#ef6c00' };
}

// ── Seed Products ─────────────────────────────────────────────
async function seedProducts() {
  const count = await Product.countDocuments();
  if (count > 0) return;

  const products = [
    {
      name: 'Organic Bamboo Toothbrush (4-Pack)',
      description: 'Biodegradable bamboo handle with plant-based bristles. Plastic-free packaging. Each brush composts in 90 days.',
      price: 12.99,
      category: 'Zero Waste',
      brand: 'EcoSmile',
      image_url: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=400',
      stock: 150,
      carbon_score: 8,
      eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
      co2_saved_kg: 0.8,
      recyclability_pct: 100,
      sourcing_country: 'Vietnam'
    },
    {
      name: 'Cold-Pressed Organic Olive Oil (500ml)',
      description: 'Single-origin extra virgin olive oil from certified organic farms. Glass bottle, zero pesticides.',
      price: 18.50,
      category: 'Organic Food',
      brand: 'TerraOlive',
      image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400',
      stock: 80,
      carbon_score: 15,
      eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: false, vegan: true, local: false },
      co2_saved_kg: 1.2,
      recyclability_pct: 85,
      sourcing_country: 'Greece'
    },
    {
      name: 'Recycled Ocean Plastic Backpack',
      description: 'Crafted from 100% recovered ocean plastic bottles. Waterproof, durable, and stylish 30L capacity.',
      price: 89.00,
      category: 'Green Fashion',
      brand: 'OceanThread',
      image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
      stock: 45,
      carbon_score: 22,
      eco_badges: { organic: false, recycled: true, fair_trade: true, zero_waste: false, vegan: true, local: false },
      co2_saved_kg: 5.6,
      recyclability_pct: 90,
      sourcing_country: 'Portugal'
    },
    {
      name: 'Beeswax Reusable Food Wraps (Set of 5)',
      description: 'Replace cling film forever. Made with organic cotton, beeswax, jojoba oil, and tree resin. Lasts 1+ year.',
      price: 22.00,
      category: 'Eco Home',
      brand: 'WaxWrap',
      image_url: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=400',
      stock: 200,
      carbon_score: 12,
      eco_badges: { organic: true, recycled: false, fair_trade: false, zero_waste: true, vegan: false, local: true },
      co2_saved_kg: 2.1,
      recyclability_pct: 100,
      sourcing_country: 'USA'
    },
    {
      name: 'Activated Charcoal Face Cleanser',
      description: 'Vegan, cruelty-free cleanser with activated bamboo charcoal. Comes in 100% compostable packaging.',
      price: 16.99,
      category: 'Clean Beauty',
      brand: 'PureRoots',
      image_url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400',
      stock: 120,
      carbon_score: 18,
      eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
      co2_saved_kg: 0.4,
      recyclability_pct: 95,
      sourcing_country: 'UK'
    },
    {
      name: 'Stainless Steel Water Bottle (1L)',
      description: 'Vacuum-insulated, keeps drinks cold 24h or hot 12h. Zero plastic, lifetime guarantee.',
      price: 34.99,
      category: 'Zero Waste',
      brand: 'HydroGreen',
      image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
      stock: 300,
      carbon_score: 25,
      eco_badges: { organic: false, recycled: true, fair_trade: false, zero_waste: true, vegan: true, local: false },
      co2_saved_kg: 8.0,
      recyclability_pct: 100,
      sourcing_country: 'Germany'
    },
    {
      name: 'Hemp Linen Duvet Cover Set',
      description: 'Natural hemp-linen blend. Hypoallergenic, breathable, and grown without pesticides. GOTS certified.',
      price: 149.00,
      category: 'Eco Home',
      brand: 'GreenNest',
      image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400',
      stock: 30,
      carbon_score: 30,
      eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: false, vegan: true, local: false },
      co2_saved_kg: 12.0,
      recyclability_pct: 100,
      sourcing_country: 'Lithuania'
    },
    {
      name: 'Local Wildflower Honey (350g)',
      description: 'Raw, unfiltered honey from local beehives. Supports native bee populations. Glass jar, zero additives.',
      price: 14.50,
      category: 'Organic Food',
      brand: 'LocalHive',
      image_url: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400',
      stock: 90,
      carbon_score: 6,
      eco_badges: { organic: true, recycled: false, fair_trade: false, zero_waste: false, vegan: false, local: true },
      co2_saved_kg: 1.8,
      recyclability_pct: 80,
      sourcing_country: 'USA'
    }
  ];

  await Product.insertMany(products);
  console.log(`🌿 Seeded ${products.length} products`);
}

// ── Connect to MongoDB ────────────────────────────────────────
async function connectDB(retries = 10, delay = 4000) {
  for (let i = 0; i < retries; i++) {
    try {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/productdb');
      console.log('✅ Connected to MongoDB');
      await seedProducts();
      return;
    } catch (err) {
      console.log(`⏳ Waiting for MongoDB... (${i + 1}/${retries})`);
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw new Error('Could not connect to MongoDB after retries');
}

// ═══════════════════════════════════════════════════════════
//  ROUTES
// ═══════════════════════════════════════════════════════════

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'product-service', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

// ── GET / – List products with filters ───────────────────────
app.get('/', async (req, res) => {
  try {
    const {
      category, search, min_price, max_price,
      max_carbon, organic, vegan, sort = 'carbon_score',
      page = 1, limit = 12
    } = req.query;

    const filter = { is_active: true };
    if (category) filter.category = category;
    if (max_carbon) filter.carbon_score = { $lte: parseInt(max_carbon) };
    if (organic === 'true') filter['eco_badges.organic'] = true;
    if (vegan === 'true') filter['eco_badges.vegan'] = true;
    if (min_price || max_price) {
      filter.price = {};
      if (min_price) filter.price.$gte = parseFloat(min_price);
      if (max_price) filter.price.$lte = parseFloat(max_price);
    }
    if (search) filter.$text = { $search: search };

    const sortOptions = {
      carbon_score: { carbon_score: 1 },
      price_asc:    { price: 1 },
      price_desc:   { price: -1 },
      newest:       { createdAt: -1 },
      best_rated:   { avg_rating: -1 }
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortOptions[sort] || { carbon_score: 1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Product.countDocuments(filter)
    ]);

    // Attach sustainability grade
    const enriched = products.map(p => ({ ...p, sustainability: getGrade(p.carbon_score) }));

    res.json({
      products: enriched,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) }
    });
  } catch (err) {
    console.error('Product list error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// ── GET /interpret – AI-powered natural language search ───────
app.get('/interpret', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Query parameter q is required' });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      temperature: 0,
      messages: [
        {
          role: 'system',
          content: `You are a smart search assistant for VerdeMart, a sustainable eco-friendly shopping platform.
Your job is to interpret a user's natural language search query and convert it into structured product filters.

Available product categories (use exact strings): "Organic Food", "Eco Home", "Green Fashion", "Clean Beauty", "Zero Waste", "Other"
Sort options: "carbon_score" (best eco, default), "price_asc", "price_desc", "best_rated", "newest"
Carbon score: 1–100 (lower = better for environment). Excellent ≤20, Good ≤35, Fair ≤50.

Return ONLY a valid JSON object — no markdown, no explanation outside JSON:
{
  "category": "exact category string or empty string if multiple/unclear",
  "organic": true or false,
  "vegan": true or false,
  "sort": "one of the sort options",
  "maxCarbon": number between 1 and 100,
  "search": "2-3 relevant keywords for text search, or empty string",
  "explanation": "1 short sentence explaining what you understood from the query",
  "tags": ["2–4 short emoji+label strings shown to the user, e.g. '🌿 Vegan', '🎁 Gift-worthy'"]
}`
        },
        { role: 'user', content: q }
      ]
    });

    const raw = completion.choices[0].message.content.trim();
    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err) {
    console.error('AI interpret error:', err.message);
    // Fallback: show all products sorted by best eco score
    res.json({
      category: '', organic: false, vegan: false,
      sort: 'best_rated', maxCarbon: 100, search: '',
      explanation: `Showing top eco picks for: "${q}"`,
      tags: ['⭐ Top rated', '🌍 All categories']
    });
  }
});

// ── GET /:id – Get single product ────────────────────────────
app.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product: { ...product, sustainability: getGrade(product.carbon_score) } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// ── GET /by-ids – Batch fetch products ───────────────────────
app.post('/by-ids', async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return res.status(400).json({ error: 'ids array required' });
  try {
    const products = await Product.find({ _id: { $in: ids } }).lean();
    res.json({ products: products.map(p => ({ ...p, sustainability: getGrade(p.carbon_score) })) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// ── GET /categories – List available categories ───────────────
app.get('/meta/categories', async (req, res) => {
  try {
    const cats = await Product.distinct('category', { is_active: true });
    res.json({ categories: cats });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// ── PUT /:id/stock – Update stock (called by order service) ──
app.put('/:id/stock', async (req, res) => {
  const { delta } = req.body; // negative = reduce stock
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { stock: delta, times_sold: delta < 0 ? Math.abs(delta) : 0 } },
      { new: true }
    );
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ stock: product.stock });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update stock' });
  }
});

// ── Start Server ───────────────────────────────────────────────
(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🛍️  Product Service running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start Product Service:', err.message);
    process.exit(1);
  }
})();
