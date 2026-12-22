# Cab Booking System — Frontend

A React + TypeScript frontend for a cab booking platform, with dedicated dashboards for riders, drivers, and admins.

## Features

- **Auth** — login/signup, JWT access token with automatic silent refresh via HttpOnly cookie
- **Rider** — request rides, live map tracking, ride history, wallet
- **Driver** — real-time incoming ride requests (Server-Sent Events), active ride flow, ride history, wallet
- **Admin** — manage drivers, riders, and rides
- **Live map** — Leaflet/React-Leaflet for pickup/drop selection and live route display
- **Role-based routing** — protected routes gated by rider/driver/admin role

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Forms | React Hook Form + Zod |
| State | Zustand |
| HTTP | Axios (with interceptor-based token refresh) |
| Maps | Leaflet / React-Leaflet |

## Project Structure

```
src/
├── api/            # Axios instance + endpoint modules
├── components/  # Shared and role-specific UI components
├── hooks/          # Custom hooks (e.g. useSse for driver ride requests)
├── pages/          # Route-level pages, grouped by role (rider/driver/admin/auth)
├── routes/        # Route definitions and role-based guards
├── store/          # Zustand stores
└── types/          # Shared TypeScript types
```

## Getting Started

### Prerequisites

- Node.js 18+
- The [backend](../backend) running (default `http://localhost:9090`)

### Configuration

Copy `.env.example` to `.env` and point it at your backend:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API (default `http://localhost:9090`) |

### Run

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### Build

```bash
npm run build
```
