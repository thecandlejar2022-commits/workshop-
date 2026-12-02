-- THE CANDLE JAR - SQLite Database Schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS workshop_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  default_fee INTEGER NOT NULL DEFAULT 1499,
  default_date TEXT NOT NULL,
  default_time TEXT NOT NULL,
  duration TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO workshop_settings (id, name, default_fee, default_date, default_time, duration)
VALUES (1, 'Handmade Candle Making Workshop', 1499, '2027-01-17', '10:00 AM – 12:30 PM', '2–3 hours');

CREATE TABLE IF NOT EXISTS venues (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  workshop_date TEXT NOT NULL,
  amount INTEGER NOT NULL DEFAULT 1499,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS venue_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  venue_id TEXT NOT NULL,
  slot_label TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (venue_id, slot_label),
  FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  email TEXT NOT NULL,
  venue_id TEXT,
  venue_name TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  amount INTEGER NOT NULL DEFAULT 1499,
  status TEXT NOT NULL DEFAULT 'demo-pending' CHECK (status IN ('demo-pending', 'confirmed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS payments_demo_log (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  amount INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'demo-only',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);
