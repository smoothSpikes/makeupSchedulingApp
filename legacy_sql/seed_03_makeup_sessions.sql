
INSERT INTO makeup_sessions (
  makeup_session_id,
  section_id,
  proposed_by_user_id,
  delivery_mode_id,
  room_id,
  meeting_link,
  start_datetime,
  end_datetime,
  status,
  created_at,
  updated_at
) VALUES
  (9001, 1000, 2001, 1, 500, NULL, TIMESTAMP '2026-04-05 10:00:00', TIMESTAMP '2026-04-05 11:30:00', 'REJECTED', TIMESTAMP '2026-03-20 09:00:00', TIMESTAMP '2026-03-21 10:00:00'),
  (9002, 1000, 2001, 1, 500, NULL, TIMESTAMP '2026-04-05 11:00:00', TIMESTAMP '2026-04-05 12:00:00', 'APPROVED', TIMESTAMP '2026-03-20 09:05:00', TIMESTAMP '2026-03-21 10:05:00'),
  (9003, 1000, 2001, 2, NULL, 'https://meet.google.com/abc-defg-hij', TIMESTAMP '2026-04-06 09:00:00', TIMESTAMP '2026-04-06 10:00:00', 'APPROVED', TIMESTAMP '2026-03-20 09:10:00', TIMESTAMP '2026-03-21 10:10:00'),
  (9004, 1000, 2001, 1, 501, NULL, TIMESTAMP '2026-04-08 13:00:00', TIMESTAMP '2026-04-08 14:00:00', 'CANCELLED', TIMESTAMP '2026-03-22 08:00:00', TIMESTAMP '2026-03-22 12:00:00')
ON CONFLICT (makeup_session_id) DO NOTHING
;

-- Admin approvals / decision history
INSERT INTO makeup_session_approvals (
  approval_id,
  makeup_session_id,
  admin_id,
  decision,
  decision_comment,
  decided_at
) VALUES
  -- IMPORTANT: decide 9002 first, so when 9001 is evaluated it can be rejected due to overlap
  (7001, 9002, 3001, 'APPROVED', NULL, TIMESTAMP '2026-03-21 10:00:00'),
  (7002, 9001, 3001, 'REJECTED', 'Conflicts with approved session 9002 (same room + overlapping time).', TIMESTAMP '2026-03-21 10:05:00'),
  (7003, 9003, 3001, 'APPROVED', NULL, TIMESTAMP '2026-03-21 10:10:00'),

  -- Cancellation audit trail: you may have either a separate cancellation table or reuse approvals history
  (7004, 9004, 3001, 'APPROVED', NULL, TIMESTAMP '2026-03-22 09:00:00'),
  (7005, 9004, 3001, 'CANCELLED', 'Cancelled by instructor/admin after approval.', TIMESTAMP '2026-03-22 12:00:00')
ON CONFLICT (approval_id) DO NOTHING
;

-- Student confirmations (unique: (makeup_session_id, student_id))
INSERT INTO makeup_session_confirmations (
  makeup_session_id,
  student_id,
  response,
  responded_at
) VALUES
  (9002, 1001, 'CONFIRMED', TIMESTAMP '2026-03-25 14:20:00'),
  (9002, 1002, 'DECLINED', TIMESTAMP '2026-03-25 14:25:00'),

  (9003, 1001, 'CONFIRMED', TIMESTAMP '2026-03-25 15:00:00')
ON CONFLICT (makeup_session_id, student_id) DO NOTHING
;

-- Notifications
INSERT INTO notifications (
  notification_id,
  user_id,
  makeup_session_id,
  notification_type,
  message,
  created_at,
  read_at
) VALUES
  (8001, 1001, 9002, 'MAKEUP_SESSION_APPROVED', 'Your makeup session (9002) has been approved.', TIMESTAMP '2026-03-21 10:10:00', NULL),
  (8002, 1002, 9002, 'MAKEUP_SESSION_APPROVED', 'Your makeup session (9002) has been approved.', TIMESTAMP '2026-03-21 10:10:00', NULL),
  (8003, 1001, 9003, 'MAKEUP_SESSION_APPROVED', 'Your makeup session (9003) has been approved.', TIMESTAMP '2026-03-21 10:15:00', NULL),

  (8004, 1001, 9004, 'MAKEUP_SESSION_CANCELLED', 'Your makeup session (9004) has been cancelled.', TIMESTAMP '2026-03-22 12:05:00', NULL)
ON CONFLICT (notification_id) DO NOTHING
;

