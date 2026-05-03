BEGIN;

-- =============================================================================
-- ROLES  (4 rows)
-- =============================================================================
INSERT INTO roles (role_id, role_name) VALUES
  (1, 'Admin'),
  (2, 'Instructor'),
  (3, 'Student'),
  (4, 'Department Head')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- DEPARTMENTS  (4 rows — AUI Academic Catalog 2024-2025)
-- SSE  = School of Science and Engineering
-- SBA  = School of Business Administration
-- SSAH = School of Humanities and Social Sciences
-- CLE  = Center for Learning Excellence (French & Arabic language courses)
-- =============================================================================
INSERT INTO departments (department_id, name) VALUES
  (1, 'School of Science and Engineering'),
  (2, 'School of Business Administration'),
  (3, 'School of Humanities and Social Sciences'),
  (4, 'Center for Learning Excellence')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- USERS  (20 rows)
--
-- SSE professors:
--   2001 — Dr. Oumaima Hourrane   (AI, NLP, Deep Learning)
--   2002 — Dr. Nasser Assem       (ML, Databases, Big Data)
--   2003 — Dr. Amine Abouaomar    (5G, ML, Networks)
--   2004 — Dr. Driss Kettani      (ICT, Software Systems)
--
-- SSAH professors:
--   2005 — Dr. Driss Maghraoui    (Politics, International Studies)
--   2006 — Dr. Nizar Messari      (International Relations)
--
-- SBA professors:
--   2007 — Dr. Karim Moustaghfir  (Management, Strategy)
--   2008 — Dr. Youssef Chetioui   (Finance, Economics)
-- =============================================================================
INSERT INTO users (user_id, full_name, email, password_hash, role_id) VALUES
  -- Admins
  (1001, 'Fatima Ezzahra Alami',   'f.alami@aui.ma',        '$2b$12$admin1hashedpw', 1),
  (1002, 'Khalid Bennani',         'k.bennani@aui.ma',       '$2b$12$admin2hashedpw', 1),

  -- SSE Instructors
  (2001, 'Dr. Oumaima Hourrane',   'o.hourrane@aui.ma',      '$2b$12$instr1hashedpw', 2),
  (2002, 'Dr. Nasser Assem',       'n.assem@aui.ma',         '$2b$12$instr2hashedpw', 2),
  (2003, 'Dr. Amine Abouaomar',    'a.abouaomar@aui.ma',     '$2b$12$instr3hashedpw', 2),
  (2004, 'Dr. Driss Kettani',      'd.kettani@aui.ma',       '$2b$12$instr4hashedpw', 2),

  -- SSAH Instructors
  (2005, 'Dr. Driss Maghraoui',    'd.maghraoui@aui.ma',     '$2b$12$instr5hashedpw', 2),
  (2006, 'Dr. Nizar Messari',      'n.messari@aui.ma',       '$2b$12$instr6hashedpw', 2),

  -- SBA Instructors
  (2007, 'Dr. Karim Moustaghfir',  'k.moustaghfir@aui.ma',   '$2b$12$instr7hashedpw', 2),
  (2008, 'Dr. Youssef Chetioui',   'y.chetioui@aui.ma',      '$2b$12$instr8hashedpw', 2),

  -- Students
  (3001, 'Aya Haddad',             'a.haddad@aui.ma',        '$2b$12$stu01hashedpw',  3),
  (3002, 'Mehdi Cherkaoui',        'm.cherkaoui@aui.ma',     '$2b$12$stu02hashedpw',  3),
  (3003, 'Nour El Ansari',         'n.elansari@aui.ma',      '$2b$12$stu03hashedpw',  3),
  (3004, 'Hamza Idrissi',          'h.idrissi@aui.ma',       '$2b$12$stu04hashedpw',  3),
  (3005, 'Salma Tahiri',           's.tahiri@aui.ma',        '$2b$12$stu05hashedpw',  3),
  (3006, 'Rachid Ouali',           'r.ouali@aui.ma',         '$2b$12$stu06hashedpw',  3),
  (3007, 'Zineb Amrani',           'z.amrani@aui.ma',        '$2b$12$stu07hashedpw',  3),
  (3008, 'Tariq Belkadi',          't.belkadi@aui.ma',       '$2b$12$stu08hashedpw',  3),
  (3009, 'Houda Sabir',            'h.sabir@aui.ma',         '$2b$12$stu09hashedpw',  3),
  (3010, 'Yassine Najib',          'y.najib@aui.ma',         '$2b$12$stu10hashedpw',  3),
  (3011, 'Meryem Saidi',           'm.saidi@aui.ma',         '$2b$12$stu11hashedpw',  3),
  (3012, 'Ilyas Benchekroun',      'i.benchekroun@aui.ma',   '$2b$12$stu12hashedpw',  3),
  (3013, 'Anas Dehhaoui',          'a.dehhaoui@aui.ma',      '$2b$12$stu13hashedpw',  3),
  (3014, 'Amina Elamlaoui',        'a.elamlaoui@aui.ma',     '$2b$12$stu14hashedpw',  3)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- ROOMS  (8 rows — AUI building conventions)
-- =============================================================================
INSERT INTO rooms (room_id, building, room_number, capacity) VALUES
  (501, 'Building 5', '005', 35),
  (502, 'Building 5', '006', 35),
  (503, 'Building 5', '014', 40),
  (504, 'Building 5', '017', 30),
  (505, 'Building 2', '001', 50),
  (506, 'Building 2', '004', 45),
  (507, 'Building 3', '101', 30),
  (508, 'Building 3', '205', 25)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- DELIVERY MODES  (3 rows)
-- =============================================================================
INSERT INTO delivery_modes (delivery_mode_id, mode_name) VALUES
  (1, 'In-Person'),
  (2, 'Online'),
  (3, 'Hybrid')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- COURSES  (11 rows — real AUI course codes, matched to professor expertise)
--
-- SSE:
--   CSC 3309 Intro to AI          → Dr. Hourrane  (AI, Deep Learning)
--   CSC 3326 Database Systems     → Dr. Assem     (Databases)
--   CSC 3371 Computer Networks    → Dr. Abouaomar (5G, Networks)
--   CSC 3324 Software Engineering → Dr. Kettani   (Software Systems)
--   CSC 2302 Data Structures      → Dr. Assem     (CS core, shares with DB)
-- SBA:
--   MIS 3301 Mgmt Info Systems    → Dr. Moustaghfir
--   ECO 2301 Microeconomics       → Dr. Chetioui  (Economics)
--   ACC 2301 Accounting I         → Dr. Chetioui  (Finance)
-- SSAH:
--   SOC 1301 Principles of Soc.   → Dr. Maghraoui (Politics & Society)
--   COM 1301 Public Speaking      → Dr. Messari   (IR, Communication)
-- CLE:
--   FRN 1208 French Intermediate  → (language staff)
-- =============================================================================
INSERT INTO courses (course_id, department_id, course_code, title) VALUES
  -- SSE
  (101, 1, 'CSC 3309', 'Introduction to Artificial Intelligence'),
  (102, 1, 'CSC 3326', 'Database Systems'),
  (103, 1, 'CSC 3371', 'Computer Communications and Networks'),
  (104, 1, 'CSC 3324', 'Software Engineering'),
  (105, 1, 'CSC 2302', 'Data Structures'),
  -- SBA
  (106, 2, 'MIS 3301', 'Management Information Systems'),
  (107, 2, 'ECO 2301', 'Microeconomics'),
  (108, 2, 'ACC 2301', 'Accounting Principles I'),
  -- SSAH
  (109, 3, 'SOC 1301', 'Principles of Sociology'),
  (110, 3, 'COM 1301', 'Public Speaking'),
  -- CLE
  (111, 4, 'FRN 1208', 'French Intermediate')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- COURSE SECTIONS  (10 rows — Spring 2026)
-- CSC 3326 has 2 sections (high-demand SSE core course)
-- =============================================================================
INSERT INTO course_sections (section_id, course_id, term, section_number) VALUES
  (1001, 101, 'Spring 2026', '01'),   -- CSC 3309-01  AI
  (1002, 102, 'Spring 2026', '01'),   -- CSC 3326-01  Database Systems
  (1003, 102, 'Spring 2026', '02'),   -- CSC 3326-02  Database Systems
  (1004, 103, 'Spring 2026', '01'),   -- CSC 3371-01  Networks
  (1005, 104, 'Spring 2026', '01'),   -- CSC 3324-01  Software Engineering
  (1006, 105, 'Spring 2026', '01'),   -- CSC 2302-01  Data Structures
  (1007, 106, 'Spring 2026', '01'),   -- MIS 3301-01
  (1008, 107, 'Spring 2026', '01'),   -- ECO 2301-01
  (1009, 109, 'Spring 2026', '01'),   -- SOC 1301-01
  (1010, 111, 'Spring 2026', '01')    -- FRN 1208-01
ON CONFLICT DO NOTHING;

-- =============================================================================
-- INSTRUCTOR SECTIONS  (matched to real professor expertise)
-- =============================================================================
INSERT INTO instructor_sections (section_id, instructor_id) VALUES
  (1001, 2001),   -- CSC 3309-01  → Dr. Hourrane    (AI, Deep Learning)
  (1002, 2002),   -- CSC 3326-01  → Dr. Assem       (Databases)
  (1003, 2002),   -- CSC 3326-02  → Dr. Assem       (Databases)
  (1004, 2003),   -- CSC 3371-01  → Dr. Abouaomar   (Networks, 5G)
  (1005, 2004),   -- CSC 3324-01  → Dr. Kettani     (Software Systems)
  (1006, 2002),   -- CSC 2302-01  → Dr. Assem       (CS core)
  (1007, 2007),   -- MIS 3301-01  → Dr. Moustaghfir (Management)
  (1008, 2008),   -- ECO 2301-01  → Dr. Chetioui    (Economics)
  (1009, 2005),   -- SOC 1301-01  → Dr. Maghraoui   (Politics & Society)
  (1010, 2006)    -- FRN 1208-01  → Dr. Messari     (CLE coverage)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- STUDENT REGISTRATIONS
-- =============================================================================
INSERT INTO student_registrations (section_id, student_id, registration_status) VALUES
  -- CSC 3309-01  (AI)
  (1001, 3001, 'ENROLLED'),
  (1001, 3002, 'ENROLLED'),
  (1001, 3003, 'ENROLLED'),
  (1001, 3004, 'ENROLLED'),
  (1001, 3005, 'ENROLLED'),
  -- CSC 3326-01  (Database Systems)
  (1002, 3001, 'ENROLLED'),
  (1002, 3002, 'ENROLLED'),
  (1002, 3006, 'ENROLLED'),
  (1002, 3007, 'ENROLLED'),
  (1002, 3008, 'DROPPED'),
  -- CSC 3326-02  (Database Systems)
  (1003, 3003, 'ENROLLED'),
  (1003, 3004, 'ENROLLED'),
  (1003, 3009, 'ENROLLED'),
  (1003, 3010, 'ENROLLED'),
  -- CSC 3371-01  (Networks)
  (1004, 3005, 'ENROLLED'),
  (1004, 3006, 'ENROLLED'),
  (1004, 3007, 'ENROLLED'),
  (1004, 3011, 'ENROLLED'),
  -- CSC 3324-01  (Software Engineering)
  (1005, 3002, 'ENROLLED'),
  (1005, 3008, 'ENROLLED'),
  (1005, 3012, 'ENROLLED'),
  (1005, 3011, 'WAITLISTED'),
  -- CSC 2302-01  (Data Structures)
  (1006, 3003, 'ENROLLED'),
  (1006, 3004, 'ENROLLED'),
  (1006, 3009, 'ENROLLED'),
  (1006, 3010, 'ENROLLED'),
  -- MIS 3301-01
  (1007, 3005, 'ENROLLED'),
  (1007, 3008, 'ENROLLED'),
  (1007, 3009, 'ENROLLED'),
  (1007, 3012, 'ENROLLED'),
  -- ECO 2301-01
  (1008, 3001, 'ENROLLED'),
  (1008, 3006, 'ENROLLED'),
  (1008, 3010, 'ENROLLED'),
  (1008, 3011, 'ENROLLED'),
  -- SOC 1301-01
  (1009, 3002, 'ENROLLED'),
  (1009, 3007, 'ENROLLED'),
  (1009, 3011, 'ENROLLED'),
  (1009, 3012, 'ENROLLED'),
  -- FRN 1208-01
  (1010, 3004, 'ENROLLED'),
  (1010, 3005, 'ENROLLED'),
  (1010, 3008, 'ENROLLED'),
  (1010, 3012, 'ENROLLED')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- MAKEUP SESSIONS  (10 rows)
-- Realistic AUI reasons: Ifrane snow days, Aid El Fitr, conference travel,
-- power outages, scheduling conflicts
-- =============================================================================
INSERT INTO makeup_sessions (
  makeup_session_id, section_id, proposed_by_user_id,
  delivery_mode_id, room_id, meeting_link,
  start_datetime, end_datetime, status, created_at, updated_at
) VALUES
  -- 9001: REJECTED — room conflict with 9002 (Building 5 - Room 005 already taken)
  (9001, 1002, 2002, 1, 501, NULL,
   '2026-04-05 08:00:00', '2026-04-05 09:15:00',
   'REJECTED',
   '2026-03-20 09:00:00', '2026-03-21 10:00:00'),

  -- 9002: APPROVED — CSC 3326-01, in-person, makeup after Ifrane snow day
  (9002, 1002, 2002, 1, 501, NULL,
   '2026-04-05 09:30:00', '2026-04-05 10:45:00',
   'APPROVED',
   '2026-03-20 09:10:00', '2026-03-21 10:10:00'),

  -- 9003: APPROVED — CSC 3309, online, Dr. Hourrane at AI conference in Casablanca
  (9003, 1001, 2001, 2, NULL, 'https://meet.google.com/aui-csc3309-sp26',
   '2026-04-07 14:00:00', '2026-04-07 15:15:00',
   'APPROVED',
   '2026-03-20 09:20:00', '2026-03-21 10:20:00'),

  -- 9004: CANCELLED — CSC 3326-02, personal emergency, will reschedule
  (9004, 1003, 2002, 1, 502, NULL,
   '2026-04-08 11:00:00', '2026-04-08 12:15:00',
   'CANCELLED',
   '2026-03-22 08:00:00', '2026-03-22 12:00:00'),

  -- 9005: PENDING — CSC 3371, Dr. Abouaomar awaiting admin review (Aid El Fitr)
  (9005, 1004, 2003, 1, 503, NULL,
   '2026-04-12 08:00:00', '2026-04-12 09:15:00',
   'PENDING',
   '2026-03-28 11:00:00', '2026-03-28 11:00:00'),

  -- 9006: APPROVED — CSC 3324, hybrid, Dr. Kettani at e-Gov workshop in Rabat
  (9006, 1005, 2004, 3, 504, 'https://zoom.us/j/aui-csc3324-sp26',
   '2026-04-13 15:30:00', '2026-04-13 16:45:00',
   'APPROVED',
   '2026-03-25 10:00:00', '2026-03-26 09:00:00'),

  -- 9007: PENDING — MIS 3301, Dr. Moustaghfir awaiting review
  (9007, 1007, 2007, 2, NULL, 'https://teams.microsoft.com/l/aui-mis3301',
   '2026-04-15 10:00:00', '2026-04-15 11:15:00',
   'PENDING',
   '2026-03-29 14:00:00', '2026-03-29 14:00:00'),

  -- 9008: APPROVED — ECO 2301, in-person, Dr. Chetioui makeup for cancelled class
  (9008, 1008, 2008, 1, 505, NULL,
   '2026-04-16 08:00:00', '2026-04-16 09:15:00',
   'APPROVED',
   '2026-03-27 08:30:00', '2026-03-28 10:00:00'),

  -- 9009: REJECTED — SOC 1301, Dr. Maghraoui has existing class at same time
  (9009, 1009, 2005, 1, 506, NULL,
   '2026-04-17 13:00:00', '2026-04-17 14:15:00',
   'REJECTED',
   '2026-03-30 09:00:00', '2026-03-31 11:00:00'),

  -- 9010: APPROVED — FRN 1208, online, CLE scheduling conflict resolved
  (9010, 1010, 2006, 2, NULL, 'https://meet.google.com/aui-frn1208-sp26',
   '2026-04-19 16:00:00', '2026-04-19 17:15:00',
   'APPROVED',
   '2026-03-31 12:00:00', '2026-04-01 09:00:00')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- MAKEUP SESSION APPROVALS  (8 rows — one per decided session)
-- =============================================================================
INSERT INTO makeup_session_approvals (
  approval_id, makeup_session_id, admin_id,
  decision, decision_comment, decided_at
) VALUES
  (7001, 9001, 1001, 'REJECTED',
   'Building 5 - Room 005 is already reserved for session 9002 at this time. Please select a different room or time slot.',
   '2026-03-21 10:00:00'),

  (7002, 9002, 1001, 'APPROVED', NULL,
   '2026-03-21 10:10:00'),

  (7003, 9003, 1001, 'APPROVED', NULL,
   '2026-03-21 10:20:00'),

  (7004, 9004, 1001, 'CANCELLED',
   'Cancelled upon instructor request — personal emergency. Instructor will submit a new proposal.',
   '2026-03-22 12:00:00'),

  (7005, 9006, 1002, 'APPROVED', NULL,
   '2026-03-26 09:00:00'),

  (7006, 9008, 1002, 'APPROVED', NULL,
   '2026-03-28 10:00:00'),

  (7007, 9009, 1001, 'REJECTED',
   'Dr. Maghraoui has SOC 1301-01 in Building 2 - Room 004 at this exact time. Please propose a different slot.',
   '2026-03-31 11:00:00'),

  (7008, 9010, 1002, 'APPROVED', NULL,
   '2026-04-01 09:00:00')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- MAKEUP SESSION CONFIRMATIONS
-- =============================================================================
INSERT INTO makeup_session_confirmations (
  makeup_session_id, student_id, response, responded_at
) VALUES
  -- 9002 (CSC 3326-01, in-person, Building 5 - Room 005)
  (9002, 3001, 'CONFIRMED', '2026-03-22 10:00:00'),
  (9002, 3002, 'CONFIRMED', '2026-03-22 11:30:00'),
  (9002, 3006, 'CONFIRMED', '2026-03-22 13:00:00'),
  (9002, 3007, 'DECLINED',  '2026-03-22 14:00:00'),
  -- 9003 (CSC 3309, online)
  (9003, 3001, 'CONFIRMED', '2026-03-22 10:10:00'),
  (9003, 3002, 'CONFIRMED', '2026-03-23 08:30:00'),
  (9003, 3003, 'CONFIRMED', '2026-03-23 10:00:00'),
  (9003, 3004, 'DECLINED',  '2026-03-23 11:00:00'),
  (9003, 3005, 'CONFIRMED', '2026-03-23 12:00:00'),
  -- 9006 (CSC 3324, hybrid)
  (9006, 3002, 'CONFIRMED', '2026-03-27 09:00:00'),
  (9006, 3008, 'CONFIRMED', '2026-03-27 10:15:00'),
  (9006, 3012, 'DECLINED',  '2026-03-27 11:30:00'),
  -- 9008 (ECO 2301, in-person)
  (9008, 3001, 'CONFIRMED', '2026-03-29 08:00:00'),
  (9008, 3006, 'CONFIRMED', '2026-03-29 09:30:00'),
  (9008, 3010, 'CONFIRMED', '2026-03-30 10:00:00'),
  (9008, 3011, 'DECLINED',  '2026-03-30 11:00:00'),
  -- 9010 (FRN 1208, online)
  (9010, 3004, 'CONFIRMED', '2026-04-02 10:00:00'),
  (9010, 3005, 'CONFIRMED', '2026-04-02 11:30:00'),
  (9010, 3008, 'CONFIRMED', '2026-04-02 12:00:00'),
  (9010, 3012, 'DECLINED',  '2026-04-02 13:00:00')
ON CONFLICT DO NOTHING;

-- =============================================================================
-- NOTIFICATIONS
-- =============================================================================
INSERT INTO notifications (
  notification_id, user_id, makeup_session_id,
  notification_type, message, created_at, read_at
) VALUES
  -- 9001 rejected → Dr. Assem
  (8001, 2002, 9001, 'MAKEUP_SESSION_REJECTED',
   'Your makeup session proposal for CSC 3326-01 (ID 9001) was rejected: Building 5 - Room 005 is already reserved at that time. Please submit a revised proposal.',
   '2026-03-21 10:00:00', '2026-03-21 10:30:00'),

  -- 9002 approved → Dr. Assem + enrolled students
  (8002, 2002, 9002, 'MAKEUP_SESSION_APPROVED',
   'Your makeup session for CSC 3326-01 (ID 9002) has been approved. In-person in Building 5 - Room 005, Apr 5 at 09:30.',
   '2026-03-21 10:10:00', '2026-03-21 10:45:00'),
  (8003, 3001, 9002, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3326-01 has been approved: Apr 5 at 09:30 in Building 5 - Room 005. Please confirm your attendance.',
   '2026-03-21 10:10:00', '2026-03-22 09:00:00'),
  (8004, 3002, 9002, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3326-01 has been approved: Apr 5 at 09:30 in Building 5 - Room 005. Please confirm your attendance.',
   '2026-03-21 10:10:00', NULL),
  (8005, 3006, 9002, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3326-01 has been approved: Apr 5 at 09:30 in Building 5 - Room 005. Please confirm your attendance.',
   '2026-03-21 10:10:00', NULL),
  (8006, 3007, 9002, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3326-01 has been approved: Apr 5 at 09:30 in Building 5 - Room 005. Please confirm your attendance.',
   '2026-03-21 10:10:00', NULL),

  -- 9003 approved → Dr. Hourrane + enrolled students
  (8007, 2001, 9003, 'MAKEUP_SESSION_APPROVED',
   'Your makeup session for CSC 3309-01 (ID 9003) has been approved. Online via Google Meet, Apr 7 at 14:00.',
   '2026-03-21 10:20:00', '2026-03-21 10:50:00'),
  (8008, 3001, 9003, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3309-01 is approved: Apr 7 at 14:00 (online). Please confirm your attendance.',
   '2026-03-21 10:20:00', '2026-03-22 08:00:00'),
  (8009, 3002, 9003, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3309-01 is approved: Apr 7 at 14:00 (online). Please confirm your attendance.',
   '2026-03-21 10:20:00', NULL),
  (8010, 3003, 9003, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3309-01 is approved: Apr 7 at 14:00 (online). Please confirm your attendance.',
   '2026-03-21 10:20:00', NULL),
  (8011, 3004, 9003, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3309-01 is approved: Apr 7 at 14:00 (online). Please confirm your attendance.',
   '2026-03-21 10:20:00', NULL),
  (8012, 3005, 9003, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3309-01 is approved: Apr 7 at 14:00 (online). Please confirm your attendance.',
   '2026-03-21 10:20:00', NULL),

  -- 9004 cancelled → Dr. Assem + CSC 3326-02 students
  (8013, 2002, 9004, 'MAKEUP_SESSION_CANCELLED',
   'Your makeup session for CSC 3326-02 (ID 9004) has been cancelled. Please contact the Registrar to reschedule.',
   '2026-03-22 12:00:00', '2026-03-22 13:00:00'),
  (8014, 3003, 9004, 'MAKEUP_SESSION_CANCELLED',
   'The makeup class for CSC 3326-02 on Apr 8 at 11:00 has been cancelled. A new session will be announced.',
   '2026-03-22 12:05:00', NULL),
  (8015, 3004, 9004, 'MAKEUP_SESSION_CANCELLED',
   'The makeup class for CSC 3326-02 on Apr 8 at 11:00 has been cancelled. A new session will be announced.',
   '2026-03-22 12:05:00', NULL),
  (8016, 3009, 9004, 'MAKEUP_SESSION_CANCELLED',
   'The makeup class for CSC 3326-02 on Apr 8 at 11:00 has been cancelled. A new session will be announced.',
   '2026-03-22 12:05:00', NULL),

  -- 9006 approved → Dr. Kettani + CSC 3324 students
  (8017, 2004, 9006, 'MAKEUP_SESSION_APPROVED',
   'Your makeup session for CSC 3324-01 (ID 9006) has been approved. Hybrid in Building 5 - Room 017 + Zoom, Apr 13 at 15:30.',
   '2026-03-26 09:00:00', '2026-03-26 10:00:00'),
  (8018, 3002, 9006, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3324-01 is approved: Apr 13 at 15:30, hybrid (Building 5 - Room 017 + Zoom). Please confirm attendance.',
   '2026-03-26 09:00:00', NULL),
  (8019, 3008, 9006, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3324-01 is approved: Apr 13 at 15:30, hybrid (Building 5 - Room 017 + Zoom). Please confirm attendance.',
   '2026-03-26 09:00:00', NULL),
  (8020, 3012, 9006, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for CSC 3324-01 is approved: Apr 13 at 15:30, hybrid (Building 5 - Room 017 + Zoom). Please confirm attendance.',
   '2026-03-26 09:00:00', NULL),

  -- 9008 approved → Dr. Chetioui + ECO 2301 students
  (8021, 2008, 9008, 'MAKEUP_SESSION_APPROVED',
   'Your makeup session for ECO 2301-01 (ID 9008) has been approved. In-person in Building 2 - Room 001, Apr 16 at 08:00.',
   '2026-03-28 10:00:00', '2026-03-28 11:00:00'),
  (8022, 3001, 9008, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for ECO 2301-01 is approved: Apr 16 at 08:00 in Building 2 - Room 001. Please confirm your attendance.',
   '2026-03-28 10:00:00', '2026-03-29 07:30:00'),
  (8023, 3006, 9008, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for ECO 2301-01 is approved: Apr 16 at 08:00 in Building 2 - Room 001. Please confirm your attendance.',
   '2026-03-28 10:00:00', NULL),
  (8024, 3010, 9008, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for ECO 2301-01 is approved: Apr 16 at 08:00 in Building 2 - Room 001. Please confirm your attendance.',
   '2026-03-28 10:00:00', NULL),
  (8025, 3011, 9008, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for ECO 2301-01 is approved: Apr 16 at 08:00 in Building 2 - Room 001. Please confirm your attendance.',
   '2026-03-28 10:00:00', NULL),

  -- 9009 rejected → Dr. Maghraoui
  (8026, 2005, 9009, 'MAKEUP_SESSION_REJECTED',
   'Your makeup session proposal for SOC 1301-01 (ID 9009) was rejected: you have an existing class in Building 2 - Room 004 at that time. Please choose a different slot.',
   '2026-03-31 11:00:00', '2026-03-31 12:30:00'),

  -- 9010 approved → Dr. Messari + FRN 1208 students
  (8027, 2006, 9010, 'MAKEUP_SESSION_APPROVED',
   'Your makeup session for FRN 1208-01 (ID 9010) has been approved. Online via Google Meet, Apr 19 at 16:00.',
   '2026-04-01 09:00:00', '2026-04-01 10:00:00'),
  (8028, 3004, 9010, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for FRN 1208-01 is approved: Apr 19 at 16:00 (online). Please confirm your attendance.',
   '2026-04-01 09:00:00', '2026-04-02 09:00:00'),
  (8029, 3005, 9010, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for FRN 1208-01 is approved: Apr 19 at 16:00 (online). Please confirm your attendance.',
   '2026-04-01 09:00:00', NULL),
  (8030, 3008, 9010, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for FRN 1208-01 is approved: Apr 19 at 16:00 (online). Please confirm your attendance.',
   '2026-04-01 09:00:00', NULL),
  (8031, 3012, 9010, 'MAKEUP_SESSION_APPROVED',
   'A makeup class for FRN 1208-01 is approved: Apr 19 at 16:00 (online). Please confirm your attendance.',
   '2026-04-01 09:00:00', NULL),

  -- Confirmation reminders
  (8032, 3007, 9002, 'CONFIRMATION_REMINDER',
   'Reminder: please confirm or decline your attendance for the CSC 3326-01 makeup class on Apr 5. Deadline: Apr 3.',
   '2026-03-24 09:00:00', NULL),
  (8033, 3011, 9008, 'CONFIRMATION_REMINDER',
   'Reminder: please confirm or decline your attendance for the ECO 2301-01 makeup class on Apr 16. Deadline: Apr 12.',
   '2026-04-03 09:00:00', NULL)
ON CONFLICT DO NOTHING;

COMMIT;
