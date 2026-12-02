-- THE CANDLE JAR - MySQL / MariaDB schema.
-- Runs automatically on server start; every statement is idempotent (safe to re-run).

CREATE TABLE IF NOT EXISTS workshop_settings (
  id INT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  default_fee INT NOT NULL DEFAULT 1499,
  default_date VARCHAR(10) NOT NULL,
  default_time VARCHAR(50) NOT NULL,
  duration VARCHAR(50) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO workshop_settings (id, name, default_fee, default_date, default_time, duration)
VALUES (1, 'Handmade Candle Making Workshop', 1499, '2027-01-17', '10:00 AM – 12:30 PM', '2–3 hours');

CREATE TABLE IF NOT EXISTS venues (
  id VARCHAR(140) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  location VARCHAR(200) NOT NULL,
  workshop_date VARCHAR(10) NOT NULL,
  amount INT NOT NULL DEFAULT 1499,
  created_at VARCHAR(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS venue_slots (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  venue_id VARCHAR(140) NOT NULL,
  slot_label VARCHAR(80) NOT NULL,
  created_at VARCHAR(30) NOT NULL,
  UNIQUE KEY uq_venue_slot (venue_id, slot_label),
  CONSTRAINT fk_slots_venue FOREIGN KEY (venue_id) REFERENCES venues (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS registrations (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  contact VARCHAR(20) NOT NULL,
  email VARCHAR(200) NOT NULL,
  venue_id VARCHAR(140) NULL,
  venue_name VARCHAR(120) NOT NULL,
  time_slot VARCHAR(80) NOT NULL,
  amount INT NOT NULL DEFAULT 1499,
  status VARCHAR(20) NOT NULL DEFAULT 'demo-pending',
  created_at VARCHAR(30) NOT NULL,
  KEY idx_registrations_created (created_at),
  CONSTRAINT fk_reg_venue FOREIGN KEY (venue_id) REFERENCES venues (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payments_demo_log (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  registration_id VARCHAR(32) NOT NULL,
  payment_method VARCHAR(40) NOT NULL,
  amount INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'demo-only',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_paylog_reg FOREIGN KEY (registration_id) REFERENCES registrations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
