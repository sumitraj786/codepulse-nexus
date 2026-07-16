-- ============================================================================
-- CodePulse Nexus — Seed Data
-- Realistic sample data for development and demo environments.
-- All UUIDs use fixed values for reproducibility.
-- ============================================================================

-- ─══─ 1. Users ─══─

INSERT INTO users (id, email, name, password_hash, role, created_by, updated_by) VALUES
    ('a1000000-0000-0000-0000-000000000001', 'alice.admin@codepulse.io',  'Alice Admin',     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin',    NULL, NULL),
    ('a1000000-0000-0000-0000-000000000002', 'bob.manager@codepulse.io',  'Bob Manager',     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'manager',  'a1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001'),
    ('a1000000-0000-0000-0000-000000000003', 'carol.dev@codepulse.io',    'Carol Developer', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'developer','a1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000002'),
    ('a1000000-0000-0000-0000-000000000004', 'dave.dev@codepulse.io',     'Dave Developer',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'developer','a1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000002'),
    ('a1000000-0000-0000-0000-000000000005', 'eve.viewer@codepulse.io',   'Eve Viewer',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'viewer',   'a1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001');

-- Set created_by for admin to self (first user bootstrap)
UPDATE users SET created_by = id WHERE email = 'alice.admin@codepulse.io';

-- ─══─ 2. Refresh Tokens ─══─
-- (none seeded — generated at runtime on login)

-- ─══─ 3. Project ─══─

INSERT INTO projects (id, name, description, repository_url, status, start_date, end_date, created_by) VALUES
    ('b2000000-0000-0000-0000-000000000001',
     'CodePulse Nexus',
     'AI-Driven Predictive Ecosystem for Software Delivery Risk Intelligence',
     'https://github.com/org/codepulse-nexus',
     'active', '2026-06-01', '2026-12-31',
     'a1000000-0000-0000-0000-000000000001');

-- ─══─ 4. Teams ─══─

INSERT INTO teams (id, project_id, name, lead_user_id, created_by) VALUES
    ('c3000000-0000-0000-0000-000000000001',
     'b2000000-0000-0000-0000-000000000001',
     'Platform Squad',
     'a1000000-0000-0000-0000-000000000002',
     'a1000000-0000-0000-0000-000000000001');

-- ─══─ 5. Team Members ─══─

INSERT INTO team_members (team_id, user_id, role, joined_at) VALUES
    ('c3000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000002', 'lead',      '2026-06-01 08:00:00+00'),
    ('c3000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000003', 'developer', '2026-06-01 08:00:00+00'),
    ('c3000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000004', 'developer', '2026-06-01 08:00:00+00');

-- ─══─ 6. Sprints ─══─
-- Sprint 1 (completed), Sprint 2 (active), Sprint 3 (planned)

INSERT INTO sprints (id, project_id, name, goal, status, start_date, end_date, velocity_planned, velocity_actual, created_by) VALUES
    ('d4000000-0000-0000-0000-000000000001',
     'b2000000-0000-0000-0000-000000000001',
     'Sprint 1 — Foundation',
     'Set up CI/CD pipeline, database schema, and core data models',
     'completed', '2026-06-01', '2026-06-14', 40, 38,
     'a1000000-0000-0000-0000-000000000002'),
    ('d4000000-0000-0000-0000-000000000002',
     'b2000000-0000-0000-0000-000000000001',
     'Sprint 2 — ML Pipeline',
     'Build feature engineering pipeline and train initial risk prediction model',
     'active', '2026-06-15', '2026-06-28', 35, NULL,
     'a1000000-0000-0000-0000-000000000002'),
    ('d4000000-0000-0000-0000-000000000003',
     'b2000000-0000-0000-0000-000000000001',
     'Sprint 3 — Dashboard',
     'Angular dashboard with risk charts and real-time predictions',
     'planned', '2026-06-29', '2026-07-12', 30, NULL,
     'a1000000-0000-0000-0000-000000000002');

-- ─══─ 7. Tasks ─══─

INSERT INTO tasks (id, sprint_id, assignee_id, title, type, status, priority, story_points, order_index, review_status, pr_url, completed_at, created_by) VALUES
    -- Sprint 1 — completed tasks
    ('e5000000-0000-0000-0000-000000000001', 'd4000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000003',
     'Initialize Spring Boot project',              'task',  'done',         'high',    5, 1, 'approved', 'https://github.com/org/codepulse-nexus/pull/1',  '2026-06-04 14:30:00+00', 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000002', 'd4000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000004',
     'Design and implement PostgreSQL schema',       'task',  'done',         'high',    8, 2, 'approved', 'https://github.com/org/codepulse-nexus/pull/2',  '2026-06-07 11:00:00+00', 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000003', 'd4000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000003',
     'Set up Docker Compose with PostgreSQL + Redis','task',  'done',         'medium',  3, 3, 'approved', 'https://github.com/org/codepulse-nexus/pull/3',  '2026-06-06 09:00:00+00', 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000004', 'd4000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000003',
     'Implement JWT authentication flow',            'task',  'done',         'critical', 8, 4, 'approved', 'https://github.com/org/codepulse-nexus/pull/4',  '2026-06-11 16:00:00+00', 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000005', 'd4000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000004',
     'Create project CRUD API endpoints',            'task',  'done',         'high',    5, 5, 'approved', 'https://github.com/org/codepulse-nexus/pull/5',  '2026-06-12 10:30:00+00', 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000006', 'd4000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000003',
     'Unit test setup with Testcontainers',           'task',  'done',         'medium',  3, 6, 'changes_requested', 'https://github.com/org/codepulse-nexus/pull/6', '2026-06-13 12:00:00+00', 'a1000000-0000-0000-0000-000000000002'),

    -- Sprint 2 — in progress / active
    ('e5000000-0000-0000-0000-000000000007', 'd4000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000003',
     'Implement feature engineering pipeline',        'story', 'in_progress',  'high',    13, 1, NULL,      NULL, NULL, 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000008', 'd4000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000004',
     'Train delay-prediction model',                  'task',  'todo',         'critical', 8, 2, NULL,      NULL, NULL, 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000009', 'd4000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000003',
     'Build FastAPI prediction endpoint',             'task',  'backlog',      'medium',   5, 3, NULL,      NULL, NULL, 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000010', 'd4000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000004',
     'Set up RabbitMQ event publishing',              'task',  'in_progress',  'high',     5, 4, NULL,      NULL, NULL, 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000011', 'd4000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000003',
     'Write Redis caching layer for predictions',     'task',  'todo',         'medium',   3, 5, NULL,      NULL, NULL, 'a1000000-0000-0000-0000-000000000002'),

    -- Sprint 3 — planned
    ('e5000000-0000-0000-0000-000000000012', 'd4000000-0000-0000-0000-000000000003', NULL,
     'Build risk dashboard components',              'story', 'backlog',       'high',     8, 1, NULL,      NULL, NULL, 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000013', 'd4000000-0000-0000-0000-000000000003', NULL,
     'Implement WebSocket real-time updates',        'task',  'backlog',       'medium',   5, 2, NULL,      NULL, NULL, 'a1000000-0000-0000-0000-000000000002'),
    ('e5000000-0000-0000-0000-000000000014', 'd4000000-0000-0000-0000-000000000003', NULL,
     'Create reporting PDF export service',          'task',  'backlog',       'low',      5, 3, NULL,      NULL, NULL, 'a1000000-0000-0000-0000-000000000002');

-- Set blocked flag for a sample task
UPDATE tasks SET blocked = TRUE, blocked_reason = 'Waiting for feature store API contract' WHERE id = 'e5000000-0000-0000-0000-000000000008';

-- ─══─ 8. Task Dependencies ─══─

INSERT INTO task_dependencies (task_id, depends_on_task_id, dependency_type) VALUES
    ('e5000000-0000-0000-0000-000000000008', 'e5000000-0000-0000-0000-000000000007', 'blocks'),
    ('e5000000-0000-0000-0000-000000000009', 'e5000000-0000-0000-0000-000000000007', 'blocks'),
    ('e5000000-0000-0000-0000-000000000011', 'e5000000-0000-0000-0000-000000000009', 'blocks');

-- ─══─ 9. Code Metrics ─══─

INSERT INTO code_metrics (task_id, commits_count, lines_added, lines_deleted, files_changed, pr_cycle_time_hours, review_comments, measured_at) VALUES
    ('e5000000-0000-0000-0000-000000000001', 12,  850, 120, 15,  4.5, 8,  '2026-06-04 14:30:00+00'),
    ('e5000000-0000-0000-0000-000000000002',  8,  620,  40,  4,  2.0, 5,  '2026-06-07 11:00:00+00'),
    ('e5000000-0000-0000-0000-000000000003',  5,  180,  20,  3,  1.5, 3,  '2026-06-06 09:00:00+00'),
    ('e5000000-0000-0000-0000-000000000004', 15, 1200, 300, 22,  8.0, 12, '2026-06-11 16:00:00+00'),
    ('e5000000-0000-0000-0000-000000000005',  6,  400,  80,  8,  3.0, 4,  '2026-06-12 10:30:00+00'),
    ('e5000000-0000-0000-0000-000000000006',  3,  150,  10,  2,  1.0, 6,  '2026-06-13 12:00:00+00');

-- ─══─ 10. Risk Predictions ─══─

INSERT INTO risk_predictions (entity_type, entity_id, risk_score, delay_probability, burnout_risk, velocity_deviation, recommended_action, model_version, predicted_at, expires_at) VALUES
    ('sprint', 'd4000000-0000-0000-0000-000000000002', 32.5, 28.0, 15.0, -8.0,
     'Sprint is on track. Monitor task e5000000-0000-0000-0000-000000000008 — it is blocked.',
     'v1.0', '2026-06-15 00:00:00+00', '2026-06-28 23:59:59+00'),
    ('task',   'e5000000-0000-0000-0000-000000000008', 72.0, 68.5, 45.0, NULL,
     'High delay risk. Unblock dependency (task e5000000-0000-0000-0000-000000000007) or reassign.',
     'v1.0', '2026-06-15 00:00:00+00', '2026-06-28 23:59:59+00'),
    ('task',   'e5000000-0000-0000-0000-000000000007', 45.0, 35.0, 20.0, NULL,
     'Moderate risk. Progress is steady but velocity is below estimate.',
     'v1.0', '2026-06-15 00:00:00+00', '2026-06-28 23:59:59+00'),
    ('team',   'c3000000-0000-0000-0000-000000000001', 22.0, 18.0, 12.0, NULL,
     'Team workload is balanced. No intervention needed.',
     'v1.0', '2026-06-15 00:00:00+00', '2026-06-28 23:59:59+00');

-- ─══─ 11. Notifications ─══─

INSERT INTO notifications (user_id, title, body, channel, created_at) VALUES
    ('a1000000-0000-0000-0000-000000000003', 'Task assigned',        'You have been assigned "Train delay-prediction model"',       'in_app', '2026-06-15 09:00:00+00'),
    ('a1000000-0000-0000-0000-000000000004', 'Task blocked',         'Your task "Train delay-prediction model" is now blocked',    'in_app', '2026-06-15 09:30:00+00'),
    ('a1000000-0000-0000-0000-000000000002', 'Sprint completed',     'Sprint 1 velocity: 38/40 (95% completion rate)',             'email',  '2026-06-14 17:00:00+00'),
    ('a1000000-0000-0000-0000-000000000003', 'PR review requested',  'Your PR #6 requires changes (3 comments)',                   'in_app', '2026-06-13 12:30:00+00'),
    ('a1000000-0000-0000-0000-000000000001', 'Risk alert',           'Sprint 2 has a blocked critical task. Review recommended.',  'email',  '2026-06-15 10:00:00+00');

-- Mark one notification as read
UPDATE notifications SET is_read = TRUE, read_at = '2026-06-15 09:05:00+00' WHERE id = (
    SELECT id FROM notifications WHERE user_id = 'a1000000-0000-0000-0000-000000000003' AND title = 'Task assigned' LIMIT 1
);

-- ─══─ 12. Audit Logs ─══─

INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_value, new_value, created_at) VALUES
    ('a1000000-0000-0000-0000-000000000001', 'CREATE', 'Project',   'b2000000-0000-0000-0000-000000000001',
     NULL,
     '{"name":"CodePulse Nexus","status":"active"}'::JSONB,
     '2026-06-01 08:00:00+00'),

    ('a1000000-0000-0000-0000-000000000002', 'CREATE', 'Sprint',    'd4000000-0000-0000-0000-000000000001',
     NULL,
     '{"name":"Sprint 1 — Foundation","start_date":"2026-06-01","end_date":"2026-06-14"}'::JSONB,
     '2026-06-01 08:30:00+00'),

    ('a1000000-0000-0000-0000-000000000002', 'STATUS_CHANGE', 'Task', 'e5000000-0000-0000-0000-000000000001',
     '{"status":"in_progress"}'::JSONB,
     '{"status":"done"}'::JSONB,
     '2026-06-04 14:30:00+00'),

    ('a1000000-0000-0000-0000-000000000003', 'BLOCKED', 'Task', 'e5000000-0000-0000-0000-000000000008',
     '{"blocked":false}'::JSONB,
     '{"blocked":true,"blocked_reason":"Waiting for feature store API contract"}'::JSONB,
     '2026-06-16 10:00:00+00'),

    ('a1000000-0000-0000-0000-000000000002', 'COMPLETE', 'Sprint', 'd4000000-0000-0000-0000-000000000001',
     '{"status":"active"}'::JSONB,
     '{"status":"completed","velocity_actual":38}'::JSONB,
     '2026-06-14 17:00:00+00');
