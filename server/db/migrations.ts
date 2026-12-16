// Database changes, applied in order and recorded in schema_migrations. Never edit a migration that
// has run on the live server: add a new one.
export const MIGRATIONS: { id: number; name: string; sql: string }[] = [
  {
    id: 1,
    name: 'carpet bookings, staff and settings',
    sql: `
CREATE TABLE staff (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
  active INTEGER NOT NULL DEFAULT 1,
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER,
  last_login_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE sessions (
  id_hash TEXT PRIMARY KEY,
  staff_id INTEGER NOT NULL REFERENCES staff(id),
  csrf_token TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX sessions_staff ON sessions(staff_id);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by INTEGER REFERENCES staff(id)
);

-- Money is whole cents (integers), never floating point.
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  track_hash TEXT NOT NULL UNIQUE,
  service TEXT NOT NULL CHECK (service IN ('carpet')),
  status TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  handover TEXT NOT NULL CHECK (handover IN ('pickup', 'dropoff')),
  location TEXT NOT NULL DEFAULT '',
  preferred_date TEXT NOT NULL,
  preferred_slot TEXT NOT NULL CHECK (preferred_slot IN ('morning', 'afternoon', 'evening')),
  notes TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT '',
  estimate_cents INTEGER,
  rate_cents_per_sqft INTEGER,
  pickup_fee_cents INTEGER,
  min_charge_cents INTEGER,
  final_price_cents INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX bookings_status ON bookings(status, created_at);
CREATE INDEX bookings_phone ON bookings(phone);

-- Sizes in tenths of a foot, so 5.5 ft is stored as 55.
CREATE TABLE booking_items (
  booking_id INTEGER NOT NULL REFERENCES bookings(id),
  position INTEGER NOT NULL,
  length_dft INTEGER NOT NULL CHECK (length_dft > 0),
  width_dft INTEGER NOT NULL CHECK (width_dft > 0),
  label TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (booking_id, position)
);

-- Every change to a booking, append-only: the triggers refuse edits and deletes.
CREATE TABLE booking_events (
  id INTEGER PRIMARY KEY,
  booking_id INTEGER NOT NULL REFERENCES bookings(id),
  kind TEXT NOT NULL CHECK (kind IN ('created', 'status', 'price', 'note')),
  status TEXT,
  price_cents INTEGER,
  note TEXT NOT NULL DEFAULT '',
  staff_id INTEGER REFERENCES staff(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX booking_events_booking ON booking_events(booking_id, id);
CREATE TRIGGER booking_events_no_update BEFORE UPDATE ON booking_events
BEGIN SELECT RAISE(ABORT, 'booking_events is append-only'); END;
CREATE TRIGGER booking_events_no_delete BEFORE DELETE ON booking_events
BEGIN SELECT RAISE(ABORT, 'booking_events is append-only'); END;
`
  },
  {
    id: 2,
    name: 'device repairs',
    sql: `
-- A device repair: the customer books, brings the device, staff check it and send a quote, the
-- customer approves or declines it on the tracking page. Money is whole cents.
CREATE TABLE repairs (
  id INTEGER PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  track_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('received', 'checked_in', 'diagnosing', 'quoted', 'repairing', 'ready', 'collected', 'cancelled')),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  device_type TEXT NOT NULL CHECK (device_type IN ('phone', 'tablet', 'laptop', 'other')),
  brand TEXT NOT NULL DEFAULT '',
  model TEXT NOT NULL DEFAULT '',
  problem TEXT NOT NULL CHECK (problem IN ('screen', 'battery', 'charging', 'water', 'software', 'sound', 'camera', 'other')),
  description TEXT NOT NULL DEFAULT '',
  preferred_date TEXT NOT NULL,
  preferred_slot TEXT NOT NULL CHECK (preferred_slot IN ('morning', 'afternoon', 'evening')),
  source TEXT NOT NULL DEFAULT '',
  quote_cents INTEGER CHECK (quote_cents IS NULL OR quote_cents >= 0),
  quote_text TEXT NOT NULL DEFAULT '',
  quote_response TEXT CHECK (quote_response IS NULL OR quote_response IN ('approved', 'declined')),
  final_price_cents INTEGER CHECK (final_price_cents IS NULL OR final_price_cents >= 0),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX repairs_status ON repairs(status, created_at);
CREATE INDEX repairs_phone ON repairs(phone);

-- Every change to a repair, append-only. staff_id is empty for the customer's own actions
-- (booking, and approving or declining the quote).
CREATE TABLE repair_events (
  id INTEGER PRIMARY KEY,
  repair_id INTEGER NOT NULL REFERENCES repairs(id),
  kind TEXT NOT NULL CHECK (kind IN ('created', 'status', 'quote', 'approved', 'declined', 'price', 'note')),
  status TEXT,
  price_cents INTEGER,
  note TEXT NOT NULL DEFAULT '',
  staff_id INTEGER REFERENCES staff(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX repair_events_repair ON repair_events(repair_id, id);
CREATE TRIGGER repair_events_no_update BEFORE UPDATE ON repair_events
BEGIN SELECT RAISE(ABORT, 'repair_events is append-only'); END;
CREATE TRIGGER repair_events_no_delete BEFORE DELETE ON repair_events
BEGIN SELECT RAISE(ABORT, 'repair_events is append-only'); END;
`
  },
  {
    id: 3,
    name: 'accessories shop and M-Pesa payments',
    sql: `
-- What the shop sells. Prices are whole cents and whole shillings (M-Pesa takes whole shillings).
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('chargers', 'cables', 'audio', 'cases', 'power', 'storage', 'other')),
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents > 0 AND price_cents % 100 = 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Every change to stock, append-only. products.stock is the running total of these rows.
CREATE TABLE stock_movements (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  change INTEGER NOT NULL CHECK (change <> 0),
  reason TEXT NOT NULL CHECK (reason IN ('restock', 'adjust', 'order', 'order_cancelled')),
  order_id INTEGER,
  note TEXT NOT NULL DEFAULT '',
  staff_id INTEGER REFERENCES staff(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX stock_movements_product ON stock_movements(product_id, id);
CREATE TRIGGER stock_movements_no_update BEFORE UPDATE ON stock_movements
BEGIN SELECT RAISE(ABORT, 'stock_movements is append-only'); END;
CREATE TRIGGER stock_movements_no_delete BEFORE DELETE ON stock_movements
BEGIN SELECT RAISE(ABORT, 'stock_movements is append-only'); END;

-- An order, collected at the shop. Stock is held from the moment it is placed until it is collected
-- or cancelled. needs_review marks money that did not add up and is waiting for a person.
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  track_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('awaiting_payment', 'placed', 'paid', 'ready', 'collected', 'cancelled')),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('mpesa', 'shop')),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  total_cents INTEGER NOT NULL CHECK (total_cents > 0 AND total_cents % 100 = 0),
  paid_cents INTEGER NOT NULL DEFAULT 0,
  needs_review INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT '',
  expires_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX orders_status ON orders(status, created_at);
CREATE INDEX orders_phone ON orders(phone);

-- The items as sold: name and price are copied, so later price changes do not rewrite old orders.
CREATE TABLE order_items (
  order_id INTEGER NOT NULL REFERENCES orders(id),
  position INTEGER NOT NULL,
  product_id INTEGER NOT NULL REFERENCES products(id),
  name TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents > 0),
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
  PRIMARY KEY (order_id, position)
);

CREATE TABLE order_events (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  kind TEXT NOT NULL CHECK (kind IN ('created', 'status', 'payment', 'review', 'reviewed', 'note')),
  status TEXT,
  amount_cents INTEGER,
  note TEXT NOT NULL DEFAULT '',
  staff_id INTEGER REFERENCES staff(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX order_events_order ON order_events(order_id, id);
CREATE TRIGGER order_events_no_update BEFORE UPDATE ON order_events
BEGIN SELECT RAISE(ABORT, 'order_events is append-only'); END;
CREATE TRIGGER order_events_no_delete BEFORE DELETE ON order_events
BEGIN SELECT RAISE(ABORT, 'order_events is append-only'); END;

-- One row per M-Pesa prompt (STK push) sent to a customer's phone. state: pending until Safaricom
-- answers; confirmed or failed once our own query to Safaricom says so; unconfirmed when the
-- callback said paid but the query could not confirm it (a person checks).
CREATE TABLE mpesa_requests (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  checkout_request_id TEXT NOT NULL UNIQUE,
  merchant_request_id TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  state TEXT NOT NULL CHECK (state IN ('pending', 'confirmed', 'failed', 'unconfirmed')),
  result_code TEXT NOT NULL DEFAULT '',
  result_desc TEXT NOT NULL DEFAULT '',
  receipt TEXT,
  callback_amount_cents INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX mpesa_requests_order ON mpesa_requests(order_id, id);

-- Every callback body as Safaricom sent it, append-only.
CREATE TABLE mpesa_callbacks (
  id INTEGER PRIMARY KEY,
  checkout_request_id TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  received_at INTEGER NOT NULL
);
CREATE INDEX mpesa_callbacks_checkout ON mpesa_callbacks(checkout_request_id);
CREATE TRIGGER mpesa_callbacks_no_update BEFORE UPDATE ON mpesa_callbacks
BEGIN SELECT RAISE(ABORT, 'mpesa_callbacks is append-only'); END;
CREATE TRIGGER mpesa_callbacks_no_delete BEFORE DELETE ON mpesa_callbacks
BEGIN SELECT RAISE(ABORT, 'mpesa_callbacks is append-only'); END;

-- Money in (and refunds out, as negative amounts), append-only. A prompt can be paid only once and an
-- M-Pesa receipt can be counted only once. Mistakes are fixed with a new row, never an edit.
CREATE TABLE payments (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  method TEXT NOT NULL CHECK (method IN ('mpesa_prompt', 'mpesa_counter', 'cash', 'refund')),
  amount_cents INTEGER NOT NULL CHECK (amount_cents <> 0 AND (method = 'refund') = (amount_cents < 0)),
  receipt TEXT UNIQUE,
  mpesa_request_id INTEGER UNIQUE REFERENCES mpesa_requests(id),
  staff_id INTEGER REFERENCES staff(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX payments_order ON payments(order_id, id);
CREATE TRIGGER payments_no_update BEFORE UPDATE ON payments
BEGIN SELECT RAISE(ABORT, 'payments is append-only'); END;
CREATE TRIGGER payments_no_delete BEFORE DELETE ON payments
BEGIN SELECT RAISE(ABORT, 'payments is append-only'); END;
`
  },
  {
    id: 4,
    name: 'carpet and repair payments',
    sql: `
-- Money taken at the counter for carpet washes and repairs. paid_cents is the running total of
-- job_payments for that job, kept in the same transaction.
ALTER TABLE bookings ADD COLUMN paid_cents INTEGER NOT NULL DEFAULT 0;
ALTER TABLE repairs ADD COLUMN paid_cents INTEGER NOT NULL DEFAULT 0;

-- Append-only, like the shop's payments: refunds are new negative rows, never edits. Each row
-- belongs to exactly one carpet booking or one repair. A receipt code counts once here, and the
-- code also checks it is not already used in the shop's payments.
CREATE TABLE job_payments (
  id INTEGER PRIMARY KEY,
  booking_id INTEGER REFERENCES bookings(id),
  repair_id INTEGER REFERENCES repairs(id),
  method TEXT NOT NULL CHECK (method IN ('cash', 'mpesa_counter', 'refund')),
  amount_cents INTEGER NOT NULL CHECK (amount_cents <> 0 AND (method = 'refund') = (amount_cents < 0)),
  receipt TEXT UNIQUE,
  staff_id INTEGER NOT NULL REFERENCES staff(id),
  created_at INTEGER NOT NULL,
  CHECK ((booking_id IS NULL) <> (repair_id IS NULL))
);
CREATE INDEX job_payments_booking ON job_payments(booking_id, id);
CREATE INDEX job_payments_repair ON job_payments(repair_id, id);
CREATE INDEX job_payments_created ON job_payments(created_at);
CREATE TRIGGER job_payments_no_update BEFORE UPDATE ON job_payments
BEGIN SELECT RAISE(ABORT, 'job_payments is append-only'); END;
CREATE TRIGGER job_payments_no_delete BEFORE DELETE ON job_payments
BEGIN SELECT RAISE(ABORT, 'job_payments is append-only'); END;
CREATE INDEX payments_created ON payments(created_at);
`
  },
  {
    id: 5,
    name: 'customer accounts',
    sql: `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT,
  google_sub TEXT UNIQUE,
  email_verified_at INTEGER,
  active INTEGER NOT NULL DEFAULT 1,
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER,
  created_at INTEGER NOT NULL,
  last_login_at INTEGER,
  CHECK (password_hash IS NOT NULL OR google_sub IS NOT NULL)
);

-- Like staff sessions: the cookie holds a random id, the database holds only its hash.
CREATE TABLE customer_sessions (
  id_hash TEXT PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX customer_sessions_customer ON customer_sessions(customer_id);

-- One-time links by email (verify the address, reset the password). Only the hash is stored.
CREATE TABLE customer_tokens (
  token_hash TEXT PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify', 'reset')),
  expires_at INTEGER NOT NULL,
  used_at INTEGER
);

ALTER TABLE bookings ADD COLUMN customer_id INTEGER REFERENCES customers(id);
ALTER TABLE repairs ADD COLUMN customer_id INTEGER REFERENCES customers(id);
ALTER TABLE orders ADD COLUMN customer_id INTEGER REFERENCES customers(id);
CREATE INDEX bookings_customer ON bookings(customer_id);
CREATE INDEX repairs_customer ON repairs(customer_id);
CREATE INDEX orders_customer ON orders(customer_id);
`
  },
  {
    id: 6,
    name: 'customer submission retries',
    sql: `
CREATE TABLE submissions (
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('bookings','repairs','orders')),
  key_hash TEXT NOT NULL,
  input_hash TEXT NOT NULL,
  nonce TEXT NOT NULL,
  job_id INTEGER NOT NULL,
  estimate_cents INTEGER,
  PRIMARY KEY (customer_id, kind, key_hash)
);
`
  },
  {
    id: 7,
    name: 'carpet quote-only requests',
    sql: `
ALTER TABLE bookings ADD COLUMN quote_only INTEGER NOT NULL DEFAULT 0 CHECK (quote_only IN (0, 1));
`
  }
]
