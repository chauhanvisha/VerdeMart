-- ============================================================
--  VerdeMart – PostgreSQL User Database Initialization
--  Database: userdb
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Users Table ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(255) NOT NULL,
    avatar_url    TEXT,
    eco_score     INTEGER DEFAULT 0,          -- cumulative sustainability score
    total_carbon  DECIMAL(10, 2) DEFAULT 0,  -- total kg CO2 saved
    created_at    TIMESTAMP DEFAULT NOW(),
    updated_at    TIMESTAMP DEFAULT NOW()
);

-- ── User Sustainability Preferences ─────────────────────────
CREATE TABLE IF NOT EXISTS user_preferences (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    organic_only    BOOLEAN DEFAULT FALSE,
    zero_waste      BOOLEAN DEFAULT FALSE,
    vegan           BOOLEAN DEFAULT FALSE,
    local_sourced   BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ── Indexes ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_prefs_user_id ON user_preferences(user_id);

-- ── Trigger: auto-update updated_at ──────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Seed Data ─────────────────────────────────────────────────
INSERT INTO users (email, password_hash, full_name, eco_score, total_carbon)
VALUES
  ('demo@verdemart.com',
   '$2b$10$xLGxoFToKnQyWXqMRNLukeubh6MfvKpI.K/yk5a7j5e0xCBnOQkDa',  -- password: demo123
   'Demo User', 120, 34.5),
  ('jane@verdemart.com',
   '$2b$10$xLGxoFToKnQyWXqMRNLukeubh6MfvKpI.K/yk5a7j5e0xCBnOQkDa',
   'Jane Green', 340, 89.2)
ON CONFLICT (email) DO NOTHING;
