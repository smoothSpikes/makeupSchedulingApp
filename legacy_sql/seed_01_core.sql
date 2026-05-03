-- Roles
INSERT INTO roles (role_id, role_name) VALUES
  (1, 'STUDENT'),
  (2, 'INSTRUCTOR'),
  (3, 'ADMIN')
ON CONFLICT (role_id) DO NOTHING
;

-- Users
-- password_hash values are dummy hashes for demonstration only.
INSERT INTO users (user_id, full_name, email, password_hash, role_id) VALUES
  (1001, 'Sara Student', 'sara.student@aui.ma', '$2y$10$DUMMYHashSaraSaraSaraSaraSaraSaraSaraSaraSaraSaraSaraSara', 1),
  (1002, 'Youssef Student', 'youssef.student@aui.ma', '$2y$10$DUMMYHashYoussefYoussefYoussefYoussefYoussefYoussefYoussefYoussef', 1),

  (2001, 'Noura Instructor', 'noura.instructor@aui.ma', '$2y$10$DUMMYHashNouraNouraNouraNouraNouraNouraNouraNouraNouraNouraNoura', 2),
  (2002, 'Karim Instructor', 'karim.instructor@aui.ma', '$2y$10$DUMMYHashKarimKarimKarimKarimKarimKarimKarimKarimKarimKarimKarim', 2),

  (3001, 'Amine Department Admin', 'amine.admin@aui.ma', '$2y$10$DUMMYHashAmineAmineAmineAmineAmineAmineAmineAmineAmineAmineAmine', 3)
ON CONFLICT (user_id) DO NOTHING
;

-- Departments
INSERT INTO departments (department_id, name) VALUES
  (10, 'Computer Science')
ON CONFLICT (department_id) DO NOTHING
;

-- Courses
INSERT INTO courses (course_id, department_id, course_code, title) VALUES
  (100, 10, 'CSC332', 'Database Systems')
ON CONFLICT (course_id) DO NOTHING
;

