-- Rooms
INSERT INTO rooms (room_id, building, room_number, capacity) VALUES
  (500, 'A', 'A-101', 40),
  (501, 'A', 'A-102', 35)
ON CONFLICT (room_id) DO NOTHING
;

-- Delivery modes
INSERT INTO delivery_modes (delivery_mode_id, mode_name) VALUES
  (1, 'IN_PERSON'),
  (2, 'ONLINE')
ON CONFLICT (delivery_mode_id) DO NOTHING
;

-- Course sections
INSERT INTO course_sections (section_id, course_id, term, section_number) VALUES
  (1000, 100, 'SP26', '1')
ON CONFLICT (section_id) DO NOTHING
;

-- Instructor sections 
INSERT INTO instructor_sections (section_id, instructor_id) VALUES
  (1000, 2001)
ON CONFLICT (section_id, instructor_id) DO NOTHING
;

-- Student registrations 
INSERT INTO student_registrations (section_id, student_id, registration_status) VALUES
  (1000, 1001, 'ENROLLED'),
  (1000, 1002, 'ENROLLED')
ON CONFLICT (section_id, student_id) DO NOTHING
;

