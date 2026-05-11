-- ═══════════════════════════════════════════════════════════════════
-- AI Smart Grocery System — Full PostgreSQL Schema (Enterprise Grade)
-- 18 tables, indexes, FK constraints, triggers
-- ═══════════════════════════════════════════════════════════════════

-- Drop and recreate database (run as superuser if needed)
-- CREATE DATABASE smart_grocery;
-- \c smart_grocery

-- ── EXTENSIONS ────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- for fuzzy search

-- ── 1. USERS ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id              SERIAL PRIMARY KEY,
    email           VARCHAR(255) UNIQUE NOT NULL,
    username        VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    is_active       BOOLEAN DEFAULT TRUE,
    is_verified     BOOLEAN DEFAULT FALSE,
    role            VARCHAR(50) DEFAULT 'member',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_users_email    ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- ── 2. USER_PROFILES ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_profiles (
    id                   SERIAL PRIMARY KEY,
    user_id              INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name            VARCHAR(255),
    phone                VARCHAR(20),
    address              TEXT,
    city                 VARCHAR(100),
    state                VARCHAR(100),
    pincode              VARCHAR(10),
    avatar_url           VARCHAR(500),
    monthly_budget       FLOAT DEFAULT 5000.0,
    dietary_preference   VARCHAR(100) DEFAULT 'none',
    household_size       INTEGER DEFAULT 1,
    shopping_frequency   VARCHAR(50) DEFAULT 'weekly',
    ai_sensitivity       FLOAT DEFAULT 0.7,
    preferences          JSONB DEFAULT '{}',
    created_at           TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);

-- ── 3. CATEGORIES ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) UNIQUE NOT NULL,
    slug        VARCHAR(100) UNIQUE NOT NULL,
    icon        VARCHAR(50),
    color       VARCHAR(20),
    description TEXT
);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);

-- ── 4. GROCERY_ITEMS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS grocery_items (
    id                   SERIAL PRIMARY KEY,
    name                 VARCHAR(255) NOT NULL,
    brand                VARCHAR(100),
    category_id          INTEGER REFERENCES categories(id),
    description          TEXT,
    price                FLOAT NOT NULL,
    mrp                  FLOAT,
    unit                 VARCHAR(50) DEFAULT 'piece',
    weight               VARCHAR(50),
    image_url            VARCHAR(500),
    barcode              VARCHAR(100) UNIQUE,
    is_available         BOOLEAN DEFAULT TRUE,
    stock_quantity       INTEGER DEFAULT 100,
    avg_shelf_life_days  INTEGER DEFAULT 7,
    nutrition_info       JSONB DEFAULT '{}',
    tags                 JSONB DEFAULT '[]',
    created_at           TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_grocery_items_name        ON grocery_items USING gin(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_grocery_items_category    ON grocery_items(category_id);
CREATE INDEX IF NOT EXISTS idx_grocery_items_available   ON grocery_items(is_available);
CREATE INDEX IF NOT EXISTS idx_grocery_items_price       ON grocery_items(price);

-- ── 5. INVENTORY ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory (
    id                       SERIAL PRIMARY KEY,
    user_id                  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id                  INTEGER REFERENCES grocery_items(id),
    quantity                 FLOAT NOT NULL DEFAULT 1,
    unit                     VARCHAR(50),
    purchase_date            DATE,
    expiry_date              DATE,
    estimated_depletion_date DATE,
    days_remaining           INTEGER,
    status                   VARCHAR(50) DEFAULT 'fresh',
    location                 VARCHAR(100) DEFAULT 'pantry',
    notes                    TEXT,
    auto_synced              BOOLEAN DEFAULT TRUE,
    created_at               TIMESTAMPTZ DEFAULT NOW(),
    updated_at               TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_inventory_user_id    ON inventory(user_id);
CREATE INDEX IF NOT EXISTS idx_inventory_item_id    ON inventory(item_id);
CREATE INDEX IF NOT EXISTS idx_inventory_expiry     ON inventory(expiry_date);
CREATE INDEX IF NOT EXISTS idx_inventory_status     ON inventory(status);

-- ── 6. EXPIRY_TRACKING ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expiry_tracking (
    id                SERIAL PRIMARY KEY,
    inventory_id      INTEGER UNIQUE REFERENCES inventory(id) ON DELETE CASCADE,
    user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_name         VARCHAR(255),
    expiry_date       DATE NOT NULL,
    alert_sent_3day   BOOLEAN DEFAULT FALSE,
    alert_sent_1day   BOOLEAN DEFAULT FALSE,
    alert_sent_expired BOOLEAN DEFAULT FALSE,
    created_at        TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_expiry_tracking_user_id     ON expiry_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_expiry_tracking_expiry_date ON expiry_tracking(expiry_date);

-- ── 7. ORDERS ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id               SERIAL PRIMARY KEY,
    user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_number     VARCHAR(50) UNIQUE NOT NULL,
    status           VARCHAR(50) DEFAULT 'pending',
    total_amount     FLOAT NOT NULL,
    discount_amount  FLOAT DEFAULT 0,
    tax_amount       FLOAT DEFAULT 0,
    delivery_charge  FLOAT DEFAULT 0,
    final_amount     FLOAT NOT NULL,
    payment_method   VARCHAR(50) DEFAULT 'card',
    payment_status   VARCHAR(50) DEFAULT 'pending',
    delivery_address TEXT,
    estimated_delivery TIMESTAMPTZ,
    delivered_at     TIMESTAMPTZ,
    notes            TEXT,
    invoice_url      VARCHAR(500),
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_orders_user_id      ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_status       ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at   ON orders(created_at DESC);

-- ── 8. ORDER_ITEMS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id          SERIAL PRIMARY KEY,
    order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    item_id     INTEGER REFERENCES grocery_items(id),
    item_name   VARCHAR(255),
    quantity    FLOAT NOT NULL,
    unit        VARCHAR(50),
    unit_price  FLOAT NOT NULL,
    total_price FLOAT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_item_id  ON order_items(item_id);

-- ── 9. PURCHASE_HISTORY ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS purchase_history (
    id                          SERIAL PRIMARY KEY,
    user_id                     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id                     INTEGER REFERENCES grocery_items(id),
    item_name                   VARCHAR(255),
    quantity                    FLOAT,
    unit_price                  FLOAT,
    purchase_date               TIMESTAMPTZ DEFAULT NOW(),
    order_id                    INTEGER REFERENCES orders(id),
    avg_days_between_purchases  FLOAT,
    purchase_count              INTEGER DEFAULT 1,
    last_purchase_date          TIMESTAMPTZ,
    next_predicted_date         TIMESTAMPTZ,
    pattern_data                JSONB DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS idx_ph_user_id       ON purchase_history(user_id);
CREATE INDEX IF NOT EXISTS idx_ph_item_id       ON purchase_history(item_id);
CREATE INDEX IF NOT EXISTS idx_ph_last_purchase ON purchase_history(last_purchase_date DESC);
-- Composite for AI engine lookups
CREATE UNIQUE INDEX IF NOT EXISTS idx_ph_user_item ON purchase_history(user_id, item_id);

-- ── 10. RECOMMENDATIONS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS recommendations (
    id                SERIAL PRIMARY KEY,
    user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id           INTEGER REFERENCES grocery_items(id),
    item_name         VARCHAR(255),
    reason            VARCHAR(255),
    reason_code       VARCHAR(50),
    confidence_score  FLOAT DEFAULT 0.8,
    suggested_quantity FLOAT DEFAULT 1,
    suggested_unit    VARCHAR(50),
    is_dismissed      BOOLEAN DEFAULT FALSE,
    is_purchased      BOOLEAN DEFAULT FALSE,
    priority          INTEGER DEFAULT 5,
    expires_at        TIMESTAMPTZ,
    created_at        TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_recs_user_id ON recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_recs_priority ON recommendations(priority DESC);

-- ── 11. NOTIFICATIONS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(255) NOT NULL,
    message     TEXT NOT NULL,
    type        VARCHAR(50),
    priority    VARCHAR(20) DEFAULT 'normal',
    is_read     BOOLEAN DEFAULT FALSE,
    action_url  VARCHAR(500),
    metadata    JSONB DEFAULT '{}',
    created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notif_user_id  ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notif_is_read  ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notif_priority ON notifications(priority);
CREATE INDEX IF NOT EXISTS idx_notif_created  ON notifications(created_at DESC);

-- ── 12. BUDGETS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS budgets (
    id                   SERIAL PRIMARY KEY,
    user_id              INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    month                INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
    year                 INTEGER NOT NULL,
    total_budget         FLOAT NOT NULL,
    spent_amount         FLOAT DEFAULT 0,
    remaining_amount     FLOAT,
    category_budgets     JSONB DEFAULT '{}',
    is_anomaly_detected  BOOLEAN DEFAULT FALSE,
    anomaly_description  TEXT,
    created_at           TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_month_year UNIQUE (user_id, month, year)
);
CREATE INDEX IF NOT EXISTS idx_budgets_user_id ON budgets(user_id);
CREATE INDEX IF NOT EXISTS idx_budgets_month_year ON budgets(year DESC, month DESC);

-- ── 13. EXPENSES ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    budget_id       INTEGER REFERENCES budgets(id),
    order_id        INTEGER REFERENCES orders(id),
    category        VARCHAR(100),
    amount          FLOAT NOT NULL,
    description     VARCHAR(255),
    expense_date    TIMESTAMPTZ DEFAULT NOW(),
    payment_method  VARCHAR(50)
);
CREATE INDEX IF NOT EXISTS idx_expenses_user_id  ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_budget_id ON expenses(budget_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date     ON expenses(expense_date DESC);

-- ── 14. WASTE_LOGS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS waste_logs (
    id                      SERIAL PRIMARY KEY,
    user_id                 INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    inventory_id            INTEGER REFERENCES inventory(id),
    item_id                 INTEGER REFERENCES grocery_items(id),
    item_name               VARCHAR(255) NOT NULL,
    quantity_wasted         FLOAT,
    unit                    VARCHAR(50),
    estimated_value         FLOAT,
    reason                  VARCHAR(100),
    waste_date              DATE,
    category                VARCHAR(100),
    prevention_suggestions  JSONB DEFAULT '[]',
    created_at              TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_waste_user_id   ON waste_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_waste_date      ON waste_logs(waste_date DESC);
CREATE INDEX IF NOT EXISTS idx_waste_reason    ON waste_logs(reason);

-- ── 15. FAMILY_GROUPS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS family_groups (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    owner_id      INTEGER REFERENCES users(id),
    invite_code   VARCHAR(20) UNIQUE,
    max_members   INTEGER DEFAULT 6,
    shared_budget FLOAT DEFAULT 0,
    settings      JSONB DEFAULT '{}',
    created_at    TIMESTAMPTZ DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_family_invite_code ON family_groups(invite_code);

-- ── 16. USER_GROUP_MAPPING ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_group_mapping (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    group_id   INTEGER NOT NULL REFERENCES family_groups(id) ON DELETE CASCADE,
    role       VARCHAR(50) DEFAULT 'member',
    joined_at  TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, group_id)
);
CREATE INDEX IF NOT EXISTS idx_ugm_user_id  ON user_group_mapping(user_id);
CREATE INDEX IF NOT EXISTS idx_ugm_group_id ON user_group_mapping(group_id);

-- ── 17. RECIPES ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS recipes (
    id                  SERIAL PRIMARY KEY,
    name                VARCHAR(255) NOT NULL,
    description         TEXT,
    cuisine             VARCHAR(100),
    difficulty          VARCHAR(50) DEFAULT 'medium',
    prep_time_minutes   INTEGER,
    cook_time_minutes   INTEGER,
    servings            INTEGER DEFAULT 2,
    ingredients         JSONB NOT NULL DEFAULT '[]',
    steps               JSONB DEFAULT '[]',
    nutrition           JSONB DEFAULT '{}',
    image_url           VARCHAR(500),
    tags                JSONB DEFAULT '[]',
    created_at          TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_recipes_cuisine    ON recipes(cuisine);
CREATE INDEX IF NOT EXISTS idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX IF NOT EXISTS idx_recipes_tags       ON recipes USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_recipes_ingredients ON recipes USING gin(ingredients);

-- ── 18. PRICE_COMPARISONS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS price_comparisons (
    id                  SERIAL PRIMARY KEY,
    item_id             INTEGER NOT NULL REFERENCES grocery_items(id) ON DELETE CASCADE,
    store_name          VARCHAR(100),
    price               FLOAT NOT NULL,
    discount_percent    FLOAT DEFAULT 0,
    is_available        BOOLEAN DEFAULT TRUE,
    delivery_time_hours FLOAT DEFAULT 24,
    recorded_at         TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pc_item_id    ON price_comparisons(item_id);
CREATE INDEX IF NOT EXISTS idx_pc_store_name ON price_comparisons(store_name);
CREATE INDEX IF NOT EXISTS idx_pc_price      ON price_comparisons(price ASC);
CREATE INDEX IF NOT EXISTS idx_pc_recorded   ON price_comparisons(recorded_at DESC);

-- ── USEFUL VIEWS ──────────────────────────────────────────────────
CREATE OR REPLACE VIEW v_expiring_inventory AS
    SELECT i.*, g.name AS item_name, g.unit AS item_unit,
           (i.expiry_date - CURRENT_DATE) AS days_remaining,
           u.email AS user_email
    FROM inventory i
    JOIN grocery_items g ON g.id = i.item_id
    JOIN users u ON u.id = i.user_id
    WHERE i.expiry_date IS NOT NULL
      AND i.expiry_date > CURRENT_DATE - INTERVAL '1 day'
      AND (i.expiry_date - CURRENT_DATE) <= 7
    ORDER BY i.expiry_date ASC;

CREATE OR REPLACE VIEW v_user_spending_summary AS
    SELECT u.id AS user_id, u.username,
           COUNT(DISTINCT o.id) AS total_orders,
           COALESCE(SUM(o.final_amount), 0) AS total_spent,
           COALESCE(AVG(o.final_amount), 0) AS avg_order_value,
           MAX(o.created_at) AS last_order_date
    FROM users u
    LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'delivered'
    GROUP BY u.id, u.username;

CREATE OR REPLACE VIEW v_waste_summary AS
    SELECT user_id,
           DATE_TRUNC('month', waste_date) AS month,
           COUNT(*) AS waste_count,
           COALESCE(SUM(estimated_value), 0) AS total_waste_value,
           COALESCE(AVG(estimated_value), 0) AS avg_waste_value
    FROM waste_logs
    GROUP BY user_id, DATE_TRUNC('month', waste_date)
    ORDER BY month DESC;

-- ── AUDIT TRIGGER ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_orders_updated_at') THEN
        CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_inventory_updated_at') THEN
        CREATE TRIGGER trg_inventory_updated_at BEFORE UPDATE ON inventory FOR EACH ROW EXECUTE FUNCTION update_updated_at();
    END IF;
END $$;
