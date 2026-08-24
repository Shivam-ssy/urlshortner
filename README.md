# ShortURL — Full Stack URL Shortener

> Spring Boot 4 · Java 25 · React 18 · TypeScript · MySQL · Redis · Docker

A full-stack URL shortening service with authentication, RBAC, click analytics,
URL expiry, Redis caching, and a React dashboard.

## Monorepo Structure

```
shorturl-app/
├── shorturl-backend/    # Spring Boot 4 REST API
├── shorturl-frontend/   # React 18 + TypeScript dashboard
└── docker-compose.yml   # Spins up everything
```

## Quick Start

### One command (Docker)
```bash
docker compose up --build
# Backend → http://localhost:8080
# Frontend → http://localhost:3000
```

### Local dev
```bash
# Start MySQL + Redis only
docker compose up mysql redis -d

# Backend
cd shorturl-backend
cp .env.example .env   # fill in your values
./mvnw spring-boot:run

# Frontend (new terminal)
cd shorturl-frontend
cp .env.example .env
npm install && npm run dev
```

## Architecture

```
React Dashboard (port 3000)
      │
      │  REST API (Basic Auth)
      ▼
Spring Boot API (port 8080)
      ├── Redis  → cache hot redirects (60s TTL)
      └── MySQL  → persist URLs, users, click counts
```

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | Public | Register |
| GET | /api/auth/me | Basic | Current user |
| POST | /api/urls | Basic | Create short URL |
| GET | /{shortCode} | Public* | Redirect |
| GET | /api/urls/me | Basic | My URLs |
| DELETE | /api/urls/{id} | Basic | Delete URL |
| GET | /api/admin/urls | Admin | All URLs |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | Java 25 |
| Backend | Spring Boot 4 · Spring Security · Flyway |
| Frontend | React 18 · TypeScript · Tailwind CSS · Redux |
| Cache | Redis 7 |
| Database | MySQL 8 |
| DevOps | Docker · Docker Compose |

