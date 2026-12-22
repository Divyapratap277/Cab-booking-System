# Cab Booking System — Backend

A Spring Boot backend for an Uber-style cab booking platform, covering rider/driver auth, ride matching, live location tracking, fare calculation, and in-app wallet payments.

## Features

- **Auth** — JWT access/refresh tokens, role-based access control (Rider / Driver / Admin), OTP email verification via Spring Mail
- **Ride lifecycle** — request → match → accept → start (OTP-verified) → complete, with cancellation handling
- **Driver matching strategies** — pluggable strategy pattern (nearest driver, highest-rated driver)
- **Fare calculation strategies** — pluggable strategy pattern (default fare, surge pricing)
- **Geospatial** — PostGIS/Hibernate Spatial for driver location and route distance
- **Live route data** — OSRM API integration for distance/ETA
- **Payments** — cash and in-app wallet, with wallet transaction history
- **Ratings** — post-ride rider/driver ratings
- **Admin** — endpoints for managing drivers, riders, and rides
- **API docs** — springdoc-openapi (Swagger UI)

## Tech Stack

| Layer | Technology |
|---|---|
| Language | Java 17 |
| Framework | Spring Boot 3 (Web, Security, Data JPA, Mail, Actuator) |
| Database | PostgreSQL + PostGIS (via Hibernate Spatial) |
| Auth | JWT (jjwt) |
| Mapping | ModelMapper |
| Docs | springdoc-openapi |
| Build | Maven |
| Testing | JUnit + Testcontainers (PostgreSQL) |

## Project Structure

```
src/main/java/com/rk/cab_booking_system/
├── controllers/       # REST endpoints (Auth, Rider, Driver, Admin)
├── services/           # Business logic + Implementations/
├── strategies/         # Driver matching & fare calculation strategies
├── entities/            # JPA entities
├── dtos/                # Request/response DTOs
├── repositories/     # Spring Data JPA repositories
├── security/           # JWT filter, JwtService
├── advices/            # Global exception handling & response wrapping
└── cofiguration/       # Security & mapper configuration
```

## Getting Started

### Prerequisites

- Java 17+
- Maven (or use the bundled `./mvnw`)
- PostgreSQL with the PostGIS extension enabled

### Configuration

All configuration is read from environment variables (see `.env.example`). Copy it to `.env` and fill in real values — `.env` is gitignored and never committed:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `SERVER_PORT` | Port the app listens on (default `9090`) |
| `DB_URL` | JDBC URL for PostgreSQL |
| `DB_USERNAME` / `DB_PASSWORD` | Database credentials |
| `JWT_SECRET_KEY` | Secret used to sign JWTs — generate with `openssl rand -hex 32` |
| `MAIL_USERNAME` | Gmail address used to send OTP/notification emails |
| `MAIL_PASSWORD` | Gmail **App Password** (not your login password) — [create one here](https://myaccount.google.com/apppasswords) |

### Run

```bash
./mvnw spring-boot:run
```

The API is available at `http://localhost:9090`, with Swagger UI at `http://localhost:9090/swagger-ui.html`.

### Test

```bash
./mvnw test
```

## Security Note

This repo has no hardcoded secrets — all credentials are supplied via environment variables at runtime. If you fork this project, generate your own JWT secret and Gmail app password rather than reusing any values from commit history.
