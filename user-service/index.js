/**
 * VerdeMart – User Service
 * Handles authentication, registration, and user profiles
 * Database: PostgreSQL
 */

const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
app.use(express.json());

// Rate limiting – protect auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { error: 'Too many attempts, please try again later.' }
});

// ── PostgreSQL Connection Pool ────────────────────────────────
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'userdb',
  user: process.env.DB_USER || 'user_admin',
  password: process.env.DB_PASSWORD || 'user_secret123',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// ── JWT Helper ────────────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_in_prod';
const signToken = (user) => jwt.sign(
  { id: user.id, email: user.email },
  JWT_SECRET,
  { expiresIn: '7d' }
);

// ── Auth Middleware ───────────────────────────────────────────
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ error: 'Unauthorized' });

  try {
    const token = authHeader.split(' ')[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// ── Wait for DB ───────────────────────────────────────────────
async function waitForDB(retries = 10, delay = 3000) {
  for (let i = 0; i < retries; i++) {
    try {
      await pool.query('SELECT 1');
      console.log('✅ Connected to PostgreSQL');
      return;
    } catch (err) {
      console.log(`⏳ Waiting for DB... (${i + 1}/${retries})`);
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw new Error('Could not connect to PostgreSQL after retries');
}

// ═══════════════════════════════════════════════════════════
//  ROUTES
// ═══════════════════════════════════════════════════════════

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'user-service', timestamp: new Date() });
});

// ── POST /register ────────────────────────────────────────────
app.post('/register',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('full_name').trim().isLength({ min: 2 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { email, password, full_name } = req.body;

    try {
      // Check existing user
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0)
        return res.status(409).json({ error: 'Email already registered' });

      const password_hash = await bcrypt.hash(password, 10);
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, full_name)
         VALUES ($1, $2, $3)
         RETURNING id, email, full_name, eco_score, total_carbon, created_at`,
        [email, password_hash, full_name]
      );

      const user = result.rows[0];
      const token = signToken(user);

      res.status(201).json({
        message: 'Welcome to VerdeMart! 🌿',
        token,
        user: { id: user.id, email: user.email, full_name: user.full_name, eco_score: user.eco_score }
      });
    } catch (err) {
      console.error('Registration error:', err);
      res.status(500).json({ error: 'Registration failed' });
    }
  }
);

// ── POST /login ───────────────────────────────────────────────
app.post('/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;

    try {
      const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0)
        return res.status(401).json({ error: 'Invalid credentials' });

      const user = result.rows[0];
      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid)
        return res.status(401).json({ error: 'Invalid credentials' });

      const token = signToken(user);
      res.json({
        message: 'Welcome back! 🌿',
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          eco_score: user.eco_score,
          total_carbon: user.total_carbon
        }
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Login failed' });
    }
  }
);

// ── GET /profile ──────────────────────────────────────────────
app.get('/profile', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.email, u.full_name, u.eco_score, u.total_carbon, u.created_at,
              p.organic_only, p.zero_waste, p.vegan, p.local_sourced
       FROM users u
       LEFT JOIN user_preferences p ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: 'User not found' });

    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Profile fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ── PUT /profile ──────────────────────────────────────────────
app.put('/profile', authenticate, async (req, res) => {
  const { full_name, organic_only, zero_waste, vegan, local_sourced } = req.body;
  try {
    if (full_name) {
      await pool.query(
        'UPDATE users SET full_name = $1 WHERE id = $2',
        [full_name, req.user.id]
      );
    }
    // Upsert preferences
    await pool.query(
      `INSERT INTO user_preferences (user_id, organic_only, zero_waste, vegan, local_sourced)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id) DO UPDATE
       SET organic_only = $2, zero_waste = $3, vegan = $4, local_sourced = $5`,
      [req.user.id, organic_only || false, zero_waste || false, vegan || false, local_sourced || false]
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ── PUT /eco-score ─────────────────────────────────────────────
// Called internally by order-service to update eco stats
app.put('/eco-score', async (req, res) => {
  const { user_id, carbon_saved } = req.body;
  if (!user_id || !carbon_saved)
    return res.status(400).json({ error: 'Missing user_id or carbon_saved' });

  try {
    const eco_points = Math.floor(carbon_saved * 10);
    await pool.query(
      `UPDATE users
       SET eco_score = eco_score + $1, total_carbon = total_carbon + $2
       WHERE id = $3`,
      [eco_points, carbon_saved, user_id]
    );
    res.json({ message: 'Eco score updated', eco_points_added: eco_points });
  } catch (err) {
    console.error('Eco score update error:', err);
    res.status(500).json({ error: 'Failed to update eco score' });
  }
});

// ── GET /leaderboard ──────────────────────────────────────────
app.get('/leaderboard', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT full_name, eco_score, total_carbon
       FROM users
       ORDER BY eco_score DESC
       LIMIT 10`
    );
    res.json({ leaderboard: result.rows });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// ── Start Server ───────────────────────────────────────────────
(async () => {
  try {
    await waitForDB();
    app.listen(PORT, () => {
      console.log(`🌿 User Service running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start User Service:', err.message);
    process.exit(1);
  }
})();
