BEGIN;

-- =============================================================================
-- ROLES
-- =============================================================================
CREATE TABLE IF NOT EXISTS roles (
  role_id   INTEGER PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL UNIQUE
    CHECK (TRIM(role_name) <> '')
);

-- =============================================================================
-- USERS
-- =============================================================================
CREATE TABLE IF NOT EXISTS users (
  user_id       INTEGER PRIMARY KEY,
  full_name     VARCHAR(200) NOT NULL
    CHECK (TRIM(full_name) <> ''),
  email         VARCHAR(255) NOT NULL UNIQUE
    CHECK (email LIKE '%@%.%'),
  password_hash VARCHAR(255) NOT NULL
    CHECK (TRIM(password_hash) <> ''),
  role_id       INTEGER NOT NULL REFERENCES roles (role_id)
);

-- =============================================================================
-- DEPARTMENTS
-- =============================================================================
CREATE TABLE IF NOT EXISTS departments (
  department_id INTEGER PRIMARY KEY,
  name          VARCHAR(200) NOT NULL UNIQUE
    CHECK (TRIM(name) <> '')
);

-- =============================================================================
-- COURSES
-- =============================================================================
CREATE TABLE IF NOT EXISTS courses (
  course_id     INTEGER PRIMARY KEY,
  department_id INTEGER NOT NULL REFERENCES departments (department_id),
  course_code   VARCHAR(20) NOT NULL
    CHECK (TRIM(course_code) <> ''),
  title         VARCHAR(300) NOT NULL
    CHECK (TRIM(title) <> ''),
  UNIQUE (department_id, course_code)
);

-- =============================================================================
-- COURSE SECTIONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS course_sections (
  section_id     INTEGER PRIMARY KEY,
  course_id      INTEGER NOT NULL REFERENCES courses (course_id),
  term           VARCHAR(20) NOT NULL
    CHECK (TRIM(term) <> ''),
  section_number VARCHAR(10) NOT NULL
    CHECK (TRIM(section_number) <> ''),
  UNIQUE (course_id, term, section_number)
);

-- =============================================================================
-- ROOMS
-- =============================================================================
CREATE TABLE IF NOT EXISTS rooms (
  room_id     INTEGER PRIMARY KEY,
  building    VARCHAR(100) NOT NULL
    CHECK (TRIM(building) <> ''),
  room_number VARCHAR(50) NOT NULL
    CHECK (TRIM(room_number) <> ''),
  capacity    INTEGER NOT NULL
    CHECK (capacity > 0),
  UNIQUE (building, room_number)
);

-- =============================================================================
-- DELIVERY MODES
-- =============================================================================
CREATE TABLE IF NOT EXISTS delivery_modes (
  delivery_mode_id INTEGER PRIMARY KEY,
  mode_name        VARCHAR(50) NOT NULL UNIQUE
    CHECK (TRIM(mode_name) <> '')
);

-- =============================================================================
-- INSTRUCTOR SECTIONS  (junction)
-- =============================================================================
CREATE TABLE IF NOT EXISTS instructor_sections (
  section_id    INTEGER NOT NULL REFERENCES course_sections (section_id) ON DELETE CASCADE,
  instructor_id INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
  PRIMARY KEY (section_id, instructor_id)
);

-- =============================================================================
-- STUDENT REGISTRATIONS  (junction)
-- =============================================================================
CREATE TABLE IF NOT EXISTS student_registrations (
  section_id          INTEGER NOT NULL REFERENCES course_sections (section_id) ON DELETE CASCADE,
  student_id          INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
  registration_status VARCHAR(50) NOT NULL DEFAULT 'ENROLLED'
    CHECK (registration_status IN ('ENROLLED', 'DROPPED', 'WAITLISTED')),
  PRIMARY KEY (section_id, student_id)
);

-- =============================================================================
-- MAKEUP SESSIONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS makeup_sessions (
  makeup_session_id   INTEGER PRIMARY KEY,
  section_id          INTEGER NOT NULL REFERENCES course_sections (section_id),
  proposed_by_user_id INTEGER NOT NULL REFERENCES users (user_id),
  delivery_mode_id    INTEGER NOT NULL REFERENCES delivery_modes (delivery_mode_id),
  room_id             INTEGER REFERENCES rooms (room_id),
  meeting_link        TEXT,
  start_datetime      TIMESTAMP NOT NULL,
  end_datetime        TIMESTAMP NOT NULL,
  status              VARCHAR(20) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')),
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- Time integrity
  CONSTRAINT chk_session_time
    CHECK (end_datetime > start_datetime),

  -- Online sessions must have a meeting link; in-person must have a room
  CONSTRAINT chk_room_or_link
    CHECK (room_id IS NOT NULL OR meeting_link IS NOT NULL)
);

-- =============================================================================
-- MAKEUP SESSION APPROVALS
-- =============================================================================
CREATE TABLE IF NOT EXISTS makeup_session_approvals (
  approval_id       INTEGER PRIMARY KEY,
  makeup_session_id INTEGER NOT NULL REFERENCES makeup_sessions (makeup_session_id) ON DELETE CASCADE,
  admin_id          INTEGER NOT NULL REFERENCES users (user_id),
  decision          VARCHAR(20) NOT NULL
    CHECK (decision IN ('APPROVED', 'REJECTED', 'CANCELLED')),
  decision_comment  TEXT,
  decided_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- One approval record per session
  UNIQUE (makeup_session_id)
);

-- =============================================================================
-- MAKEUP SESSION CONFIRMATIONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS makeup_session_confirmations (
  makeup_session_id INTEGER NOT NULL REFERENCES makeup_sessions (makeup_session_id) ON DELETE CASCADE,
  student_id        INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
  response          VARCHAR(20) NOT NULL
    CHECK (response IN ('CONFIRMED', 'DECLINED')),
  responded_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (makeup_session_id, student_id)
);

-- =============================================================================
-- NOTIFICATIONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  notification_id   INTEGER PRIMARY KEY,
  user_id           INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
  makeup_session_id INTEGER REFERENCES makeup_sessions (makeup_session_id) ON DELETE SET NULL,
  notification_type VARCHAR(80) NOT NULL
    CHECK (notification_type IN (
      'MAKEUP_SESSION_PROPOSED',
      'MAKEUP_SESSION_APPROVED',
      'MAKEUP_SESSION_REJECTED',
      'MAKEUP_SESSION_CANCELLED',
      'CONFIRMATION_REMINDER'
    )),
  message           TEXT NOT NULL
    CHECK (TRIM(message) <> ''),
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at           TIMESTAMP,

  -- read_at must be after created_at if set
  CONSTRAINT chk_read_after_created
    CHECK (read_at IS NULL OR read_at >= created_at)
);

-- =============================================================================
-- INDEXES
-- =============================================================================

-- Room + time: used for conflict detection queries
CREATE INDEX IF NOT EXISTS idx_makeup_sessions_room_time
  ON makeup_sessions (room_id, start_datetime, end_datetime)
  WHERE room_id IS NOT NULL;

-- Proposer + time: used for instructor schedule views
CREATE INDEX IF NOT EXISTS idx_makeup_sessions_proposer_time
  ON makeup_sessions (proposed_by_user_id, start_datetime, end_datetime);

-- Status filtering (PENDING queue, etc.)
CREATE INDEX IF NOT EXISTS idx_makeup_sessions_status
  ON makeup_sessions (status);

-- Student registration lookups (both directions)
CREATE INDEX IF NOT EXISTS idx_student_registrations_section
  ON student_registrations (section_id);

CREATE INDEX IF NOT EXISTS idx_student_registrations_student
  ON student_registrations (student_id);

-- Unread notifications per user
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON notifications (user_id, created_at)
  WHERE read_at IS NULL;

COMMIT;
