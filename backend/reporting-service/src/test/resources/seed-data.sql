-- Test seed data for reporting-service integration tests
-- UUIDs are fixed so tests can reference them

INSERT INTO users (id, email, name, password_hash, role, is_active, created_at, updated_at, created_by, version)
VALUES ('00000000-0000-0000-0000-000000000001', 'admin@codepulse.io', 'Admin', '$2a$10$dummyhash', 'admin', true, NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO projects (id, name, description, status, start_date, end_date, created_at, updated_at, created_by, version)
VALUES ('a1000000-0000-0000-0000-000000000001', 'Test Project', 'Integration test project', 'active', '2026-01-01', '2026-12-31', NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO teams (id, project_id, name, lead_user_id, created_at, updated_at, created_by, version)
VALUES ('b1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Alpha Team', '00000000-0000-0000-0000-000000000001', NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'lead', NOW());

INSERT INTO sprints (id, project_id, name, status, start_date, end_date, velocity_planned, velocity_actual, created_at, updated_at, created_by, version)
VALUES ('d1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Sprint 1', 'completed', '2026-03-01', '2026-03-14', 20, 18, NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO sprints (id, project_id, name, status, start_date, end_date, velocity_planned, created_at, updated_at, created_by, version)
VALUES ('d2000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Sprint 2', 'active', '2026-03-15', '2026-03-28', 25, NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO tasks (id, sprint_id, assignee_id, title, type, status, priority, story_points, order_index, blocked, created_at, updated_at, created_by, version)
VALUES ('e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Task 1', 'task', 'done', 'high', 5, 1, false, NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO tasks (id, sprint_id, assignee_id, title, type, status, priority, story_points, order_index, blocked, created_at, updated_at, created_by, version)
VALUES ('e2000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Task 2', 'task', 'done', 'medium', 3, 2, false, NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO tasks (id, sprint_id, assignee_id, title, type, status, priority, story_points, order_index, blocked, created_at, updated_at, created_by, version)
VALUES ('e3000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Task 3', 'task', 'done', 'medium', 8, 3, false, NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO tasks (id, sprint_id, assignee_id, title, type, status, priority, story_points, order_index, blocked, created_at, updated_at, created_by, version)
VALUES ('e4000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Task 4', 'task', 'cancelled', 'low', 2, 4, false, NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO tasks (id, sprint_id, assignee_id, title, type, status, priority, story_points, order_index, blocked, started_at, created_at, updated_at, created_by, version)
VALUES ('e5000000-0000-0000-0000-000000000001', 'd2000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Active Task', 'task', 'in_progress', 'high', 5, 1, false, NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO tasks (id, sprint_id, title, type, status, priority, story_points, order_index, blocked, created_at, updated_at, created_by, version)
VALUES ('e6000000-0000-0000-0000-000000000001', 'd2000000-0000-0000-0000-000000000001', 'Backlog Task', 'task', 'backlog', 'medium', 3, 2, false, NOW(), NOW(), '00000000-0000-0000-0000-000000000001', 1);

INSERT INTO code_metrics (id, task_id, commits_count, lines_added, lines_deleted, files_changed, pr_cycle_time_hours, review_comments, measured_at)
VALUES ('f1000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000001', 5, 120, 30, 3, 4.5, 2, NOW());
