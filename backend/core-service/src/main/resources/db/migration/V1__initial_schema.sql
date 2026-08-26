-- ============================================================================
-- CodePulse Nexus — Initial Schema
-- PostgreSQL 16 · Flyway
-- All enums, tables, constraints, indexes, and triggers.
-- ============================================================================

-- ─── 1. Extensions ───────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS pgcrypto;       -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;  -- query perf monitoring

-- ─── 2. Enums ────────────────────────────────────────────────────────────────

DO $$ BEGIN CREATE TYPE user_role AS ENUM ('admin', 'manager', 'developer', 'viewer');          EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE project_status AS ENUM ('active', 'archived', 'on_hold');               EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE sprint_status AS ENUM ('planned', 'active', 'completed', 'cancelled');  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE task_type AS ENUM ('epic', 'story', 'task', 'bug', 'subtask');          EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE task_status AS ENUM ('backlog', 'todo', 'in_progress', 'in_review', 'done', 'cancelled'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE priority AS ENUM ('critical', 'high', 'medium', 'low');                 EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE review_status AS ENUM ('pending', 'approved', 'changes_requested', 'dismissed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE team_role AS ENUM ('lead', 'senior', 'developer', 'tester');            EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE prediction_entity AS ENUM ('sprint', 'task', 'team');                   EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE notification_channel AS ENUM ('in_app', 'email', 'webhook');            EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ─── 3. Trigger function for automatic updated_at + version ──────────────────

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    NEW.version = OLD.version + 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- 4. Tables (in dependency order)
-- ============================================================================

-- ─── 4.1 users ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) NOT NULL,
    name            VARCHAR(150) NOT NULL,
    avatar_url      VARCHAR(500),
    password_hash   VARCHAR(255) NOT NULL,
    role            user_role NOT NULL DEFAULT 'developer',
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      UUID,
    updated_by      UUID,
    version         INT NOT NULL DEFAULT 1
);

-- ─── 4.2 refresh_tokens ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL,
    token_hash      VARCHAR(255) NOT NULL,
    expires_at      TIMESTAMPTZ NOT NULL,
    revoked         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 4.3 projects ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS projects (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    repository_url  VARCHAR(500),
    status          project_status NOT NULL DEFAULT 'active',
    start_date      DATE,
    end_date        DATE,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      UUID NOT NULL,
    updated_by      UUID,
    version         INT NOT NULL DEFAULT 1
);

-- ─── 4.4 teams ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS teams (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id      UUID NOT NULL,
    name            VARCHAR(200) NOT NULL,
    lead_user_id    UUID,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      UUID NOT NULL,
    updated_by      UUID,
    version         INT NOT NULL DEFAULT 1
);

-- ─── 4.5 team_members ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS team_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id         UUID NOT NULL,
    user_id         UUID NOT NULL,
    role            team_role NOT NULL DEFAULT 'developer',
    joined_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    left_at         TIMESTAMPTZ
);

-- ─── 4.6 sprints ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS sprints (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id      UUID NOT NULL,
    name            VARCHAR(200) NOT NULL,
    goal            TEXT,
    status          sprint_status NOT NULL DEFAULT 'planned',
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    velocity_planned INT,
    velocity_actual  INT,
    retrospective   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      UUID NOT NULL,
    updated_by      UUID,
    version         INT NOT NULL DEFAULT 1
);

-- ─── 4.7 tasks ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS tasks (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sprint_id       UUID,
    parent_task_id  UUID,
    assignee_id     UUID,
    title           VARCHAR(500) NOT NULL,
    description     TEXT,
    type            task_type NOT NULL DEFAULT 'task',
    status          task_status NOT NULL DEFAULT 'backlog',
    priority        priority NOT NULL DEFAULT 'medium',
    story_points    INT,
    order_index     INT NOT NULL DEFAULT 0,
    review_status   review_status,
    pr_url          VARCHAR(500),
    blocked         BOOLEAN NOT NULL DEFAULT FALSE,
    blocked_reason  TEXT,
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      UUID NOT NULL,
    updated_by      UUID,
    version         INT NOT NULL DEFAULT 1
);

-- ─── 4.8 task_dependencies ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS task_dependencies (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id             UUID NOT NULL,
    depends_on_task_id  UUID NOT NULL,
    dependency_type     VARCHAR(50) NOT NULL DEFAULT 'blocks'
);

-- ─── 4.9 code_metrics (TimescaleDB hypertable) ───────────────────────────────

CREATE TABLE IF NOT EXISTS code_metrics (
    id                  UUID NOT NULL DEFAULT gen_random_uuid(),
    task_id             UUID NOT NULL,
    commits_count       INT NOT NULL DEFAULT 0,
    lines_added         INT NOT NULL DEFAULT 0,
    lines_deleted       INT NOT NULL DEFAULT 0,
    files_changed       INT NOT NULL DEFAULT 0,
    pr_cycle_time_hours NUMERIC(8,2),
    review_comments     INT NOT NULL DEFAULT 0,
    measured_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 4.10 risk_predictions ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS risk_predictions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type         prediction_entity NOT NULL,
    entity_id           UUID NOT NULL,
    risk_score          NUMERIC(5,2),
    delay_probability   NUMERIC(5,2),
    burnout_risk        NUMERIC(5,2),
    velocity_deviation  NUMERIC(5,2),
    recommended_action  TEXT,
    features_snapshot   JSONB DEFAULT '{}',
    model_version       VARCHAR(50) NOT NULL,
    predicted_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at          TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 4.11 notifications ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL,
    title           VARCHAR(300) NOT NULL,
    body            TEXT,
    channel         notification_channel NOT NULL DEFAULT 'in_app',
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    read_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 4.12 audit_logs ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID,
    action          VARCHAR(50) NOT NULL,
    entity_type     VARCHAR(100) NOT NULL,
    entity_id       UUID NOT NULL,
    old_value       JSONB,
    new_value       JSONB,
    ip_address      INET,
    user_agent      VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 5. Foreign Key Constraints (explicit, self-documenting)
-- ============================================================================

-- users
ALTER TABLE users ADD CONSTRAINT fk_users_created_by  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE users ADD CONSTRAINT fk_users_updated_by  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- refresh_tokens
ALTER TABLE refresh_tokens ADD CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- projects
ALTER TABLE projects ADD CONSTRAINT fk_projects_created_by FOREIGN KEY (created_by) REFERENCES users(id);
ALTER TABLE projects ADD CONSTRAINT fk_projects_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- teams
ALTER TABLE teams ADD CONSTRAINT fk_teams_project   FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;
ALTER TABLE teams ADD CONSTRAINT fk_teams_lead_user FOREIGN KEY (lead_user_id) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE teams ADD CONSTRAINT fk_teams_created_by FOREIGN KEY (created_by) REFERENCES users(id);
ALTER TABLE teams ADD CONSTRAINT fk_teams_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- team_members
ALTER TABLE team_members ADD CONSTRAINT fk_team_members_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE;
ALTER TABLE team_members ADD CONSTRAINT fk_team_members_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- sprints
ALTER TABLE sprints ADD CONSTRAINT fk_sprints_project   FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;
ALTER TABLE sprints ADD CONSTRAINT fk_sprints_created_by FOREIGN KEY (created_by) REFERENCES users(id);
ALTER TABLE sprints ADD CONSTRAINT fk_sprints_updated_by FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- tasks
ALTER TABLE tasks ADD CONSTRAINT fk_tasks_sprint       FOREIGN KEY (sprint_id) REFERENCES sprints(id) ON DELETE SET NULL;
ALTER TABLE tasks ADD CONSTRAINT fk_tasks_parent_task   FOREIGN KEY (parent_task_id) REFERENCES tasks(id) ON DELETE SET NULL;
ALTER TABLE tasks ADD CONSTRAINT fk_tasks_assignee     FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE tasks ADD CONSTRAINT fk_tasks_created_by   FOREIGN KEY (created_by) REFERENCES users(id);
ALTER TABLE tasks ADD CONSTRAINT fk_tasks_updated_by   FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;

-- task_dependencies
ALTER TABLE task_dependencies ADD CONSTRAINT fk_task_deps_task   FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE;
ALTER TABLE task_dependencies ADD CONSTRAINT fk_task_deps_depends FOREIGN KEY (depends_on_task_id) REFERENCES tasks(id) ON DELETE CASCADE;

-- code_metrics
ALTER TABLE code_metrics ADD CONSTRAINT fk_code_metrics_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE;

-- notifications
ALTER TABLE notifications ADD CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- audit_logs
ALTER TABLE audit_logs ADD CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;


-- ============================================================================
-- 6. Check Constraints
-- ============================================================================

ALTER TABLE tasks              ADD CONSTRAINT chk_tasks_story_points_positive CHECK (story_points IS NULL OR story_points > 0);
ALTER TABLE tasks              ADD CONSTRAINT chk_tasks_dates_consistent      CHECK (started_at IS NULL OR completed_at IS NULL OR started_at <= completed_at);
ALTER TABLE task_dependencies  ADD CONSTRAINT chk_task_deps_no_self_ref       CHECK (task_id <> depends_on_task_id);
ALTER TABLE sprints            ADD CONSTRAINT chk_sprints_dates_valid         CHECK (start_date <= end_date);
ALTER TABLE risk_predictions   ADD CONSTRAINT chk_predictions_risk_score      CHECK (risk_score IS NULL OR (risk_score >= 0 AND risk_score <= 100));
ALTER TABLE risk_predictions   ADD CONSTRAINT chk_predictions_delay_prob      CHECK (delay_probability IS NULL OR (delay_probability >= 0 AND delay_probability <= 100));
ALTER TABLE risk_predictions   ADD CONSTRAINT chk_predictions_burnout         CHECK (burnout_risk IS NULL OR (burnout_risk >= 0 AND burnout_risk <= 100));


-- ============================================================================
-- 7. Unique Constraints
-- ============================================================================

ALTER TABLE users              ADD CONSTRAINT uq_users_email             UNIQUE (email);
ALTER TABLE team_members       ADD CONSTRAINT uq_team_members_team_user  UNIQUE (team_id, user_id);
ALTER TABLE task_dependencies  ADD CONSTRAINT uq_task_deps_pair          UNIQUE (task_id, depends_on_task_id);


-- ============================================================================
-- 8. TimescaleDB Hypertable (code_metrics)
-- ============================================================================

SELECT create_hypertable('code_metrics', 'measured_at',
    chunk_time_interval => INTERVAL '7 days', if_not_exists => TRUE);


-- ============================================================================
-- 9. Triggers (updated_at auto-bump)
-- ============================================================================

CREATE TRIGGER trg_users_updated_at            BEFORE UPDATE ON users            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_projects_updated_at         BEFORE UPDATE ON projects         FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_teams_updated_at            BEFORE UPDATE ON teams            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_sprints_updated_at          BEFORE UPDATE ON sprints          FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trg_tasks_updated_at            BEFORE UPDATE ON tasks            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ============================================================================
-- 10. Indexes (covering common query patterns)
-- ============================================================================

-- users
CREATE INDEX IF NOT EXISTS idx_users_email          ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role           ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_active         ON users(is_active) WHERE is_active = TRUE;

-- refresh_tokens
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user  ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash  ON refresh_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expiry ON refresh_tokens(expires_at) WHERE revoked = FALSE;

-- projects
CREATE INDEX IF NOT EXISTS idx_projects_status      ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_name        ON projects(name);
CREATE INDEX IF NOT EXISTS idx_projects_created_by  ON projects(created_by);

-- teams
CREATE INDEX IF NOT EXISTS idx_teams_project        ON teams(project_id);
CREATE INDEX IF NOT EXISTS idx_teams_lead           ON teams(lead_user_id);

-- team_members
CREATE INDEX IF NOT EXISTS idx_team_members_team    ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user    ON team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_role    ON team_members(team_id, role);

-- sprints
CREATE INDEX IF NOT EXISTS idx_sprints_project      ON sprints(project_id);
CREATE INDEX IF NOT EXISTS idx_sprints_status       ON sprints(status);
CREATE INDEX IF NOT EXISTS idx_sprints_dates        ON sprints(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_sprints_project_status ON sprints(project_id, status);

-- tasks
CREATE INDEX IF NOT EXISTS idx_tasks_sprint         ON tasks(sprint_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee       ON tasks(assignee_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status         ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_parent         ON tasks(parent_task_id);
CREATE INDEX IF NOT EXISTS idx_tasks_type           ON tasks(type);
CREATE INDEX IF NOT EXISTS idx_tasks_sprint_status  ON tasks(sprint_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_sprint_assignee ON tasks(sprint_id, assignee_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_status ON tasks(assignee_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority        ON tasks(priority) WHERE status NOT IN ('done', 'cancelled');

-- task_dependencies
CREATE INDEX IF NOT EXISTS idx_task_deps_task        ON task_dependencies(task_id);
CREATE INDEX IF NOT EXISTS idx_task_deps_depends     ON task_dependencies(depends_on_task_id);

-- code_metrics (BRIN index for time-series)
CREATE INDEX IF NOT EXISTS idx_code_metrics_task_time ON code_metrics(task_id, measured_at DESC);
CREATE INDEX IF NOT EXISTS idx_code_metrics_measured   ON code_metrics USING BRIN (measured_at) WITH (pages_per_range = 32);

-- risk_predictions
CREATE INDEX IF NOT EXISTS idx_predictions_entity    ON risk_predictions(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_predictions_time      ON risk_predictions(predicted_at DESC);
CREATE INDEX IF NOT EXISTS idx_predictions_expiry    ON risk_predictions(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_predictions_model     ON risk_predictions(model_version, predicted_at DESC);

-- notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user    ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_unread  ON notifications(user_id, created_at DESC) WHERE is_read = FALSE;
CREATE INDEX IF NOT EXISTS idx_notifications_channel ON notifications(channel, created_at DESC);

-- audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_entity          ON audit_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_user            ON audit_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_action          ON audit_logs(action, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_created         ON audit_logs(created_at DESC);


-- ============================================================================
-- 11. Comments (documentation)
-- ============================================================================

COMMENT ON TABLE  users               IS 'System users. Every human actor maps to one row.';
COMMENT ON TABLE  refresh_tokens      IS 'JWT refresh tokens. Revoked tokens are soft-deleted (revoked flag).';
COMMENT ON TABLE  projects            IS 'Software projects. Top-level organizational unit.';
COMMENT ON TABLE  teams               IS 'Teams within a project. A project can have multiple teams.';
COMMENT ON TABLE  team_members        IS 'Membership bridge table. Users can belong to multiple teams.';
COMMENT ON TABLE  sprints             IS 'Time-boxed iterations with planned vs actual velocity tracking.';
COMMENT ON TABLE  tasks               IS 'Work items at any granularity (epic → subtask).';
COMMENT ON TABLE  task_dependencies   IS 'Directed dependency graph between tasks.';
COMMENT ON TABLE  code_metrics        IS 'Time-series commit/PR metrics per task. TimescaleDB hypertable.';
COMMENT ON TABLE  risk_predictions    IS 'ML inference results. Polymorphic entity references via entity_type + entity_id.';
COMMENT ON TABLE  notifications       IS 'User-facing notifications (in-app, email, webhook).';
COMMENT ON TABLE  audit_logs          IS 'Immutable change history for all mutating operations.';

COMMENT ON COLUMN users.password_hash     IS 'BCrypt hash. Never store plain-text passwords.';
COMMENT ON COLUMN tasks.story_points      IS 'NULL for epics/stories that are not yet estimated.';
COMMENT ON COLUMN risk_predictions.features_snapshot IS 'Immutable record of ML feature vector at inference time.';
COMMENT ON COLUMN risk_predictions.expires_at         IS 'NULL = prediction does not expire (e.g., historical).';
COMMENT ON COLUMN audit_logs.old_value    IS 'Previous state as JSON. NULL for CREATE operations.';
COMMENT ON COLUMN audit_logs.new_value    IS 'New state as JSON. NULL for DELETE operations.';
