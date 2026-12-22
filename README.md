# Cab Booking System

A full-stack, Uber-style cab booking platform: request rides, match with nearby drivers, track them live on a map, and pay by cash or in-app wallet. Built as a monorepo with a Spring Boot backend and a React + TypeScript frontend.

## Screenshots / Demo

_Add screenshots or a demo GIF here once the app is running end-to-end._

## Architecture

```
cab-booking-system/
├── backend/    # Spring Boot REST API (Java 17, PostgreSQL + PostGIS)
└── frontend/   # React + TypeScript SPA (Vite, Tailwind CSS)
```

- **Backend** exposes a REST API secured with JWT, handles ride matching (pluggable strategies), fare calculation (default + surge pricing), OSRM-based routing, wallet payments, and pushes live ride requests to drivers over Server-Sent Events.
- **Frontend** consumes that API with role-based dashboards for riders, drivers, and admins, live map tracking via Leaflet, and automatic access-token refresh.

See [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) for details specific to each.

## Core Features

- JWT auth with role-based access control (Rider / Driver / Admin) and OTP email verification
- Full ride lifecycle: request → driver match → accept → OTP-verified start → complete
- Pluggable driver matching (nearest / highest-rated) and fare strategies (default / surge)
- Live driver location and route distance via PostGIS + OSRM
- Cash and in-app wallet payments with transaction history
- Post-ride ratings
- Admin dashboard for managing drivers, riders, and rides

## Tech Stack

| | |
|---|---|
| **Backend** | Java 17, Spring Boot 3 (Web, Security, Data JPA, Mail, Actuator), PostgreSQL + PostGIS, JWT, springdoc-openapi |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, React Router, React Hook Form + Zod, Zustand, Leaflet |

## Getting Started

Clone the repo, then set up each half:

```bash
git clone https://github.com/KrishnaRajput2774/cab-booking-system.git
cd cab-booking-system
```

1. **Backend** — see [backend/README.md](backend/README.md) for environment setup and `./mvnw spring-boot:run`
2. **Frontend** — see [frontend/README.md](frontend/README.md) for `npm install && npm run dev`

By default the backend runs on `http://localhost:9090` and the frontend dev server on `http://localhost:5173`.

## Security

No secrets are committed to this repository — both the backend and frontend read configuration from environment variables (`.env`, gitignored in both projects; see each project's `.env.example`).
