# CodePulse Nexus — Architecture Design

**Version:** 1.0  
**Status:** Architecture Phase  
**Tech Stack:** Angular 17+ · Spring Boot 3.4+ · PostgreSQL 16 · Python FastAPI · Redis · RabbitMQ · TimescaleDB

---

## 1. Architecture Diagram

```mermaid
graph TB
    subgraph CLIENT
        ANG[Angular SPA<br/>ng serve / prod build]
    end

    subgraph GATEWAY
        GW[Spring Cloud Gateway<br/>Auth filter → Rate-limit → Route]
    end

    subgraph BACKEND
        AUTH[auth-service<br/>:8081 · JWT/OAuth2]
        CORE[core-service<br/>:8082 · Business Logic]
        NOTIF[notification-service<br/>:8083 · Email/Webhook]
        REPORT[reporting-service<br/>:8084 · PDF/CSV]
        AIGW[ai-gateway<br/>:8085 · Proxy to FastAPI]
    end

    subgraph AI
        FAST[FastAPI<br/>Python ML Service]
    end

    subgraph MESSAGING
        MQ[(RabbitMQ)]
    end

    subgraph DATA
        PG[(PostgreSQL<br/>+ TimescaleDB)]
        REDIS[(Redis<br/>Cache + Pub/Sub)]
        MINIO[(MinIO / S3<br/>Artifacts)]
    end

    ANG -->|HTTPS / REST + WS| GW
    GW --> AUTH & CORE & NOTIF & REPORT & AIGW
    AIGW --> FAST
    AUTH --> PG & REDIS
    CORE --> PG & REDIS
    NOTIF --> PG
    REPORT --> PG
    FAST --> PG & REDIS & MINIO
    CORE -.->|Async events| MQ
    NOTIF -.-> MQ
    FAST -.-> MQ
```

---

## 2. Module Breakdown

| Layer | Technology | Modules / Responsibilities |
|---|---|---|
| **Frontend** | Angular 17+ | `dashboard`, `projects`, `sprints`, `teams`, `reports`, `settings`, `auth` |
| **Backend** | Spring Boot 3.4+ | `auth-service` (JWT/OAuth2), `core-service` (projects, sprints, teams, tasks), `notification-service` (email, in-app, webhook), `reporting-service` (PDF/CSV), `ai-gateway` (FastAPI proxy) |
| **AI Service** | FastAPI (Python) | `predictor` (risk scores, delay probability, burnout), `trainer` (model retraining), `feature-store`, `recommender` |
| **Data** | PostgreSQL + TimescaleDB, Redis, MinIO | Relational DB, cache/pub-sub, object storage |
| **Messaging** | RabbitMQ | Async audit, notifications, ML triggers |

---

## 3. Database Entities (High Level)

```
users ──1:N──> refresh_tokens
users ──1:N──> notifications
users ──1:N──> audit_logs
users ──1:N──> tasks (assignee)

projects ──1:N──> teams
projects ──1:N──> sprints

teams ──1:N──> team_members ──N:1──> users
teams ──1:N──> risk_predictions

sprints ──1:N──> tasks
sprints ──1:N──> risk_predictions

tasks ──1:N──> task_dependencies
tasks ──1:N──> code_metrics (TimescaleDB hypertable)
tasks ──1:N──> risk_predictions
tasks ──1:N──> tasks (parent/child)
```

**Key FK Rules:**
- CASCADE — teams, sprints, team_members, notifications (children deleted with parent)
- SET NULL — tasks.sprint_id, tasks.assignee_id, tasks.parent_task_id (orphan preserved)
- SET NULL — audit_logs.user_id (audit trail survives user deletion)

**Audit columns on every business table:** `created_at`, `updated_at`, `created_by`, `updated_by`, `version`

---

## 4. REST APIs (High Level)

### Auth Service (`:8081`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register user |
| POST | `/api/v1/auth/login` | Login → JWT pair |
| POST | `/api/v1/auth/refresh` | Rotate refresh token |
| POST | `/api/v1/auth/logout` | Invalidate tokens |
| GET | `/api/v1/auth/me` | Current user profile |

### Core Service (`:8082`)
| Method | Endpoint | Description |
|---|---|---|
| CRUD | `/api/v1/projects` | Project lifecycle |
| CRUD | `/api/v1/projects/{id}/teams` | Team under project |
| CRUD | `/api/v1/projects/{id}/sprints` | Sprint lifecycle |
| CRUD | `/api/v1/sprints/{id}/tasks` | Task lifecycle |
| PATCH | `/api/v1/tasks/{id}/status` | Transition task state |
| GET | `/api/v1/users/{id}/workload` | Workload distribution |
| GET | `/api/v1/dashboard/summary` | Aggregated KPIs |

### Reporting Service (`:8084`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/reports/project/{id}` | Health report |
| GET | `/api/v1/reports/sprint/{id}` | Sprint retrospect data |
| GET | `/api/v1/reports/team/{id}/velocity` | Velocity trend |

### AI Gateway (`:8085`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/ai/risk/sprint/{id}` | Sprint risk prediction |
| GET | `/api/v1/ai/risk/task/{id}` | Task delay probability |
| GET | `/api/v1/ai/risk/team/{id}` | Team burnout score |
| GET | `/api/v1/ai/recommendations/sprint/{id}` | Actionable suggestions |
| POST | `/api/v1/ai/train/trigger` | Request model retraining |

---

## 5. Folder Structure

```
CodePulse-Nexus/
├── frontend/src/app/
│   ├── core/           # Guards, interceptors, singleton services
│   ├── shared/         # Reusable components, pipes, directives
│   └── features/       # auth, dashboard, projects, sprints, teams, tasks, reports, settings
│
├── backend/            # Spring Boot multi-module
│   ├── common/         # Shared DTOs, exceptions, audit interface
│   ├── auth-service/
│   ├── core-service/
│   ├── notification-service/
│   ├── reporting-service/
│   └── ai-gateway/
│
├── ai-service/         # Python FastAPI
│   └── app/
│       ├── api/        # Route handlers
│       ├── core/       # Config, logging
│       ├── models/     # ML model definitions
│       ├── schemas/    # Pydantic models
│       ├── services/   # Feature engineering, inference
│       └── training/   # Retraining pipeline
│
├── database/
│   ├── migrations/     # Flyway / Liquibase
│   └── seeds/
├── datasets/           # Sample/synthetic data
├── docs/               # ADRs, architecture docs
├── diagrams/           # PlantUML / Draw.io sources
└── docker-compose.yml
```

---

## 6. Spring Boot Backend (Key Classes)

### Package Structure (`core-service` example)
```
com.codepulse.nexus.core/
├── config/        SecurityConfig, SwaggerConfig, MapperConfig, AsyncConfig
├── controller/    ProjectController, SprintController, TaskController, TeamController, DashboardController
├── dto/request/   CreateProjectRequest, CreateSprintRequest, CreateTaskRequest, UpdateTaskStatusRequest, ...
├── dto/response/  ProjectResponse, SprintResponse, TaskResponse, TeamResponse, DashboardSummaryResponse
├── entity/        Project, Sprint, Task, Team, TeamMember, TaskDependency
├── entity/enums/  ProjectStatus, SprintStatus, TaskStatus, TaskType, Priority, ReviewStatus, TeamRole
├── mapper/        ProjectMapper, SprintMapper, TaskMapper, TeamMapper (MapStruct)
├── repository/    ProjectRepository, SprintRepository, TaskRepository, TeamRepository, TeamMemberRepository
├── service/       ProjectService, SprintService, TaskService, TeamService, WorkloadService, DashboardService
└── exception/     ResourceNotFoundException, SprintOverlapException, TaskTransitionException
```

### Entity Pattern (all extend `BaseEntity`)
```java
@MappedSuperclass
public abstract class BaseEntity {
    @CreatedDate Instant createdAt;
    @LastModifiedDate Instant updatedAt;
    @CreatedBy UUID createdBy;
    @LastModifiedBy UUID updatedBy;
    @Version Integer version = 1;
}
```

### Repository Pattern
```java
public interface TaskRepository extends JpaRepository<Task, UUID>,
                                        JpaSpecificationExecutor<Task> {
    List<Task> findBySprintIdOrderByOrderIndexAsc(UUID sprintId);
    Page<Task> findByAssigneeId(UUID assigneeId, Pageable pageable);
    int countCompletedInSprint(UUID sprintId);
    // ...
}
```

### Controller Pattern
```java
@RestController @RequestMapping("/api/v1/projects/{projectId}/sprints")
public class SprintController {
    @GetMapping  → findAll
    @PostMapping → create  (@ResponseStatus(201))
    @PostMapping("/{id}/complete") → complete
}
```

### Error Handling
Global `@RestControllerAdvice` returning consistent `ApiError` JSON for:
- `ResourceNotFoundException` → 404
- `MethodArgumentNotValidException` → 400 (with field-level errors)
- `DuplicateResourceException` → 409
- `TaskTransitionException` → 400
- Generic `Exception` → 500

---

## 7. Security Design

| Concern | Approach |
|---|---|
| **Authentication** | JWT (access + refresh). Spring Security + `spring-security-oauth2-client` |
| **Authorization** | RBAC: ADMIN, MANAGER, DEVELOPER, VIEWER. `@PreAuthorize` on controllers |
| **API Security** | Rate limiting (Spring Cloud Gateway + Redis). CORS whitelist. Input validation |
| **Data in transit** | TLS 1.3 everywhere |
| **Audit** | AOP aspect publishes to RabbitMQ → `audit_logs` table |
| **AI Service** | Internal service token (mTLS or shared secret) |
| **Secrets** | Spring Cloud Config + Vault (or env vars for dev) |

---

## 8. Scalability Considerations

| Layer | Strategy |
|---|---|
| **Frontend** | CDN distribution. Lazy-loaded Angular modules. Brotli compression |
| **API Gateway** | Stateless → horizontal scale. Rate limits per tenant/IP |
| **Backend** | Stateless Spring Boot → K8s HPA. Redis write-behind cache. DB read-replicas |
| **AI Service** | Stateless FastAPI → horizontal scale. Predictions cached in Redis. Async Celery training |
| **Database** | PgBouncer connection pooling. TimescaleDB hypertables for metrics. Partial/composite indexes |
| **Messaging** | RabbitMQ quorum queues. Dead-letter exchanges. Consumer groups |
| **Object Store** | MinIO/S3 with CDN for artifacts. Lifecycle policies |
| **Caching** | Redis cluster: session, prediction, rate-limit. Cache-aside pattern |

---

## 9. Database Schema (Core Tables)

### Enums (PostgreSQL)
```sql
project_status, sprint_status, task_type, task_status, priority,
review_status, team_role, user_role, prediction_entity, notification_channel
```

### Tables
| Table | Key Columns | Notable |
|---|---|---|
| `users` | id (UUID PK), email (UNIQUE), name, password_hash, role | Standard auth |
| `projects` | id, name, status, start_date, end_date, metadata (JSONB) | Core aggregate |
| `teams` | id, project_id (FK), name, lead_user_id (FK) | |
| `team_members` | team_id (FK), user_id (FK), role | UNIQUE(team_id, user_id) |
| `sprints` | id, project_id (FK), name, status, start_date, end_date, velocity_planned/actual | |
| `tasks` | id, sprint_id (FK), parent_task_id (FK, self-ref), assignee_id (FK), title, type, status, priority, story_points, order_index, blocked, started_at, completed_at | Composite index (sprint_id, status) |
| `task_dependencies` | task_id (FK), depends_on_task_id (FK), dependency_type | CHECK(task_id ≠ depends_on_task_id) |
| `code_metrics` | task_id (FK), commits_count, lines_added/deleted, pr_cycle_time_hours, measured_at | TimescaleDB hypertable |
| `risk_predictions` | entity_type, entity_id (polymorphic), risk_score, delay_probability, burnout_risk, features_snapshot (JSONB), model_version | Append-only |
| `notifications` | user_id (FK), title, body, channel, is_read | Index (user_id, is_read, created_at DESC) |
| `audit_logs` | user_id (FK), action, entity_type, entity_id, old_value (JSONB), new_value (JSONB), ip_address | Append-only |
| `refresh_tokens` | user_id (FK), token_hash, expires_at, revoked | |

### Seed Data
Pre-populated: 5 users (admin, manager, 2 developers, viewer), 1 project, 1 team, 3 sprints, 8 tasks with dependencies, 3 code_metrics rows, 3 risk_predictions.

---

## 10. Key Design Decisions

| Decision | Rationale |
|---|---|
| **UUID PKs** | Distributed-safe; no sequential ID guessing |
| **SET NULL** on sprint/assignee delete | Preserves orphaned task data for reassignment |
| **CASCADE** on project/team delete | Children have no meaning without parent |
| **TimescaleDB for code_metrics** | 7-day chunking for efficient time-series queries |
| **JSONB `features_snapshot`** | Immutable ML feature record for reproducibility |
| **MapStruct** | Compile-time entity↔DTO mapping; zero reflection overhead |
| **Java records for DTOs** | Immutable, concise, built-in equality |
| **State-machine in TaskService** | Prevents illegal status transitions at service layer |
| **RabbitMQ for audit** | Decouples logging from business logic; async, non-blocking |
| **No soft-delete** | Audit logs are the source of truth for deletions |

---

*This document captures the master architecture plan.  
Each microservice will have its own detailed design document during implementation.*
