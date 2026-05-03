
BEGIN;

CREATE TABLE IF NOT EXISTS roles (
  role_id       INTEGER PRIMARY KEY,
  role_name     VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS users (
  user_id       INTEGER PRIMARY KEY,
  full_name     VARCHAR(200) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id       INTEGER NOT NULL REFERENCES roles (role_id)
);

CREATE TABLE IF NOT EXISTS departments (
  department_id INTEGER PRIMARY KEY,
  name          VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS courses (
  course_id     INTEGER PRIMARY KEY,
  department_id INTEGER NOT NULL REFERENCES departments (department_id),
  course_code   VARCHAR(20) NOT NULL,
  title         VARCHAR(300) NOT NULL
);

CREATE TABLE IF NOT EXISTS course_sections (
  section_id     INTEGER PRIMARY KEY,
  course_id      INTEGER NOT NULL REFERENCES courses (course_id),
  term           VARCHAR(20) NOT NULL,
  section_number VARCHAR(10) NOT NULL
);

CREATE TABLE IF NOT EXISTS rooms (
  room_id     INTEGER PRIMARY KEY,
  building    VARCHAR(100) NOT NULL,
  room_number VARCHAR(50) NOT NULL,
  capacity    INTEGER NOT NULL CHECK (capacity > 0)
);

CREATE TABLE IF NOT EXISTS delivery_modes (
  delivery_mode_id INTEGER PRIMARY KEY,
  mode_name        VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS instructor_sections (
  section_id     INTEGER NOT NULL REFERENCES course_sections (section_id) ON DELETE CASCADE,
  instructor_id  INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
  PRIMARY KEY (section_id, instructor_id)
);

CREATE TABLE IF NOT EXISTS student_registrations (
  section_id           INTEGER NOT NULL REFERENCES course_sections (section_id) ON DELETE CASCADE,
  student_id           INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
  registration_status  VARCHAR(50) NOT NULL DEFAULT 'ENROLLED',
  PRIMARY KEY (section_id, student_id)
);

CREATE TABLE IF NOT EXISTS makeup_sessions (
  makeup_session_id   INTEGER PRIMARY KEY,
  section_id          INTEGER NOT NULL REFERENCES course_sections (section_id),
  proposed_by_user_id INTEGER NOT NULL REFERENCES users (user_id),
  delivery_mode_id    INTEGER NOT NULL REFERENCES delivery_modes (delivery_mode_id),
  room_id             INTEGER REFERENCES rooms (room_id),
  meeting_link        TEXT,
  start_datetime      TIMESTAMP NOT NULL,
  end_datetime        TIMESTAMP NOT NULL,
  status              VARCHAR(20) NOT NULL,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (end_datetime > start_datetime)
);

CREATE TABLE IF NOT EXISTS makeup_session_approvals (
  approval_id         INTEGER PRIMARY KEY,
  makeup_session_id   INTEGER NOT NULL REFERENCES makeup_sessions (makeup_session_id) ON DELETE CASCADE,
  admin_id            INTEGER NOT NULL REFERENCES users (user_id),
  decision            VARCHAR(20) NOT NULL,
  decision_comment    TEXT,
  decided_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS makeup_session_confirmations (
  makeup_session_id INTEGER NOT NULL REFERENCES makeup_sessions (makeup_session_id) ON DELETE CASCADE,
  student_id        INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
  response          VARCHAR(20) NOT NULL,
  responded_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (makeup_session_id, student_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  notification_id   INTEGER PRIMARY KEY,
  user_id           INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
  makeup_session_id INTEGER REFERENCES makeup_sessions (makeup_session_id) ON DELETE SET NULL,
  notification_type VARCHAR(80) NOT NULL,
  message           TEXT NOT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at           TIMESTAMP
);


CREATE INDEX IF NOT EXISTS idx_makeup_sessions_room_time
  ON makeup_sessions (room_id, start_datetime, end_datetime)
  WHERE room_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_makeup_sessions_proposer_time
  ON makeup_sessions (proposed_by_user_id, start_datetime, end_datetime);

CREATE INDEX IF NOT EXISTS idx_makeup_sessions_status ON makeup_sessions (status);

CREATE INDEX IF NOT EXISTS idx_student_registrations_section ON student_registrations (section_id);
CREATE INDEX IF NOT EXISTS idx_student_registrations_student ON student_registrations (student_id);

COMMIT;
