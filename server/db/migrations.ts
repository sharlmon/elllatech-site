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
  }
]
