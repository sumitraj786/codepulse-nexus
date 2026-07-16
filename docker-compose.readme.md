# ═══════════════════════════════════════════════════════════════
# CodePulse Nexus — Local Development Quick Start
# ═══════════════════════════════════════════════════════════════

## Prerequisites

- Docker Desktop 4.30+ (with Compose V2)
- 8 GB RAM allocated to Docker (recommended: 12 GB)

## Quick Start

```bash
# 1. Environment setup
cp .env.example .env

# 2. Start all services
docker compose up -d

# 3. Monitor startup (wait for all health checks to pass)
docker compose ps

# 4. Check logs for a specific service
docker compose logs -f auth-service

# 5. Stop all services
docker compose down

# 6. Stop and remove volumes (destroys database data)
docker compose down -v
```

## Service Access

| Service             | Port  | URL                                    | Credentials          |
|---------------------|-------|----------------------------------------|----------------------|
| PostgreSQL          | 5432  | `localhost:5432`                       | postgres / postgres  |
| Redis               | 6379  | `localhost:6379`                       | —                    |
| RabbitMQ            | 5672  | `amqp://localhost:5672`                | guest / guest        |
| RabbitMQ Management | 15672 | `http://localhost:15672`               | guest / guest        |
| MailHog SMTP        | 1025  | `localhost:1025`                       | —                    |
| MailHog UI          | 8025  | `http://localhost:8025`                | —                    |
| Auth Service        | 8081  | `http://localhost:8081`                | —                    |
| Core Service        | 8082  | `http://localhost:8082`                | —                    |
| Notification Service| 8083  | `http://localhost:8083`                | —                    |
| Reporting Service   | 8084  | `http://localhost:8084`                | —                    |
| AI Gateway          | 8085  | `http://localhost:8085`                | —                    |
| FastAPI AI Service  | 8000  | `http://localhost:8000`                | —                    |
| Angular Frontend    | 4200  | `http://localhost:4200`                | —                    |

## Health Check URLs

```bash
# Infrastructure
curl http://localhost:5432                    # PostgreSQL (will show auth error — DB is up)
redis-cli -h localhost ping                   # Redis (should return PONG)
curl http://localhost:15672                   # RabbitMQ Management UI

# Spring Boot services (actuator health)
curl http://localhost:8081/actuator/health    # Auth Service
curl http://localhost:8082/actuator/health    # Core Service
curl http://localhost:8083/actuator/health    # Notification Service
curl http://localhost:8084/actuator/health    # Reporting Service
curl http://localhost:8085/actuator/health    # AI Gateway

# FastAPI
curl http://localhost:8000/health             # AI Service
curl http://localhost:8000/docs               # Swagger UI

# Angular
curl http://localhost:4200                    # Frontend
```

## Rebuilding a Single Service

```bash
# After code changes, rebuild and restart a service:
docker compose up -d --build auth-service

# Follow its startup logs:
docker compose logs -f auth-service
```

## Development with Hot Reload

```bash
# Start with dev overrides for hot-reload (FastAPI auto-restarts on file changes):
docker compose -f docker-compose.yml -f docker-compose.override.yml up -d

# For Angular, run locally outside Docker for the best dev experience:
cd frontend
npm install
ng serve --proxy-config proxy.conf.json
```

## Architecture — Service Dependency Graph

```
                     ┌─────────────┐
                     │   Frontend   │ :4200
                     │  (Angular)   │
                     └──────┬──────┘
                            │ /api
                     ┌──────▼──────┐
                     │  AI Gateway │ :8085
                     └──┬───┬───┬──┘
                        │   │   │
               ┌────────┘   │   └────────┐
               ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │  Auth    │ │  Core    │ │Reporting │
        │ :8081    │ │ :8082    │ │ :8084    │
        └──┬───┬───┘ └──┬───┬───┘ └──┬───┬───┘
           │   │        │   │        │   │
           ▼   ▼        ▼   ▼        ▼   ▼
        ┌────┐ ┌───┐ ┌────┐ ┌───┐ ┌────┐ ┌───┐
        │ PG │ │Rd │ │ PG │ │Rmq│ │ PG │ │Rmq│
        └────┘ └───┘ └────┘ └───┘ └────┘ └───┘

  PG = PostgreSQL :5432    Rd = Redis :6379
  Rmq= RabbitMQ :5672       AI = FastAPI :8000

  ┌──────────┐     ┌──────────┐
  │   AI     │────▶│  AI      │
  │ Gateway  │     │ Service  │
  │ :8085    │     │ :8000    │
  └──────────┘     └──────────┘
```

## Docker Compose Commands Reference

```bash
# Start all services (detached)
docker compose up -d

# View running services
docker compose ps

# View logs (all services)
docker compose logs -f

# View logs (single service)
docker compose logs -f auth-service

# Execute command in a running container
docker compose exec postgres psql -U postgres -d codepulse_nexus

# Restart a service
docker compose restart notification-service

# Rebuild and restart a service
docker compose up -d --build core-service

# Stop all services (preserves data)
docker compose down

# Stop all services and delete volumes (destroys data!)
docker compose down -v

# Scale a service (for load testing)
docker compose up -d --scale core-service=2
```

## Troubleshooting

**Service fails to start:**
```bash
# Check logs
docker compose logs <service-name>

# Check if dependencies are healthy
docker compose ps

# Manually test dependency
docker compose exec postgres pg_isready -U postgres
```

**Port conflicts:**
Edit `.env` to change host port mappings:
```env
AUTH_SERVICE_PORT=8081
CORE_SERVICE_PORT=8082
# ... etc
```

**Slow Maven build:**
The first build downloads all Maven dependencies. Subsequent builds use the Docker cache. Use `--build` only when source changes.

**Out of memory:**
Increase Docker Desktop memory to 8 GB minimum. For memory-constrained environments, start only infrastructure:
```bash
docker compose up -d postgres redis rabbitmq mailhog
```
Then run services locally with your IDE.
