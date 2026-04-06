CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  employee_id TEXT UNIQUE NOT NULL,
  finger_id INTEGER NOT NULL, -- 1-127
  device_id TEXT NOT NULL,
  enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  active BOOLEAN DEFAULT 1
);

CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  device_id TEXT NOT NULL,
  punched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  punch_type TEXT CHECK(punch_type IN ('IN', 'OUT')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY, -- device_id
  location TEXT,
  last_seen DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS enrolment_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  finger_id INTEGER NOT NULL,
  requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  status TEXT DEFAULT 'PENDING', -- 'PENDING', 'CONFIRMED', 'REJECTED'
  FOREIGN KEY (device_id) REFERENCES devices(id)
);

CREATE TABLE IF NOT EXISTS commands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  command TEXT NOT NULL, -- 'DELETE', 'ENROL'
  payload TEXT, -- finger_id or user metadata
  status TEXT DEFAULT 'PENDING', -- 'PENDING', 'SENT', 'SUCCESS'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES devices(id)
);

-- Indexing for performance
CREATE INDEX IF NOT EXISTS idx_users_finger ON users(finger_id, device_id);
CREATE INDEX IF NOT EXISTS idx_attendance_user ON attendance(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_time ON attendance(punched_at);
