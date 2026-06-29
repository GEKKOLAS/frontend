# Skylift — Frontend (Next.js console)

The control surface for the drone delivery platform. Next.js 15 (App Router) +
React 19, Clerk auth, Tailwind + shadcn/ui, MapLibre for the live tracking map,
and STOMP-over-SockJS for real-time telemetry.

## Design

"Mission Control" — an avionics-inspired dark theme. Deep slate base,
signal-cyan for live/active states, amber for caution (low battery). Data
readouts (coordinates, battery, telemetry) use a monospace face so they read
like instrument output. The signature view is the live tracking map with a
cockpit-style telemetry HUD.

## Stack

- **Next.js 15 / React 19** — App Router, server components where static
- **Clerk** (`@clerk/nextjs`) — auth; the JWT is attached to every API call
- **Tailwind + shadcn/ui** — component primitives (hand-vendored in `components/ui`)
- **MapLibre GL** — the map (free Carto dark tiles, no API key)
- **@stomp/stompjs + sockjs-client** — live telemetry over the backend's `/ws`

## Setup

```bash
npm install
cp .env.local.example .env.local   # fill in your Clerk keys
npm run dev                         # http://localhost:3000
```

The backend (Spring Boot) must be running on `http://localhost:8080`. See the
`backend/` project. Make sure the backend's `FRONTEND_ORIGIN` allows
`http://localhost:3000` (it's the default).

### Environment

| Var | Purpose |
|-----|---------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_API_URL` | Backend base URL (default `http://localhost:8080`) |
| `NEXT_PUBLIC_WS_URL` | Backend websocket URL (default `http://localhost:8080/ws`) |

The **same Clerk app** powers both frontend and backend: the frontend signs
users in, the backend validates the resulting JWT via `CLERK_ISSUER_URI`.

## Structure

```
src/
├── app/
│   ├── page.tsx              # landing (public)
│   ├── dashboard/            # overview (protected)
│   ├── orders/               # list + [id] live tracking (protected)
│   └── fleet/                # drone roster (protected)
├── components/
│   ├── ui/                   # shadcn primitives
│   ├── map/                  # tracking map + telemetry HUD
│   ├── orders/               # new-order dialog
│   ├── fleet/                # battery gauge
│   └── layout/               # app shell (sidebar)
├── hooks/
│   ├── use-api-token.ts      # binds Clerk getToken to the api client
│   └── use-drone-tracking.ts # STOMP live telemetry subscription
├── lib/
│   ├── api.ts                # typed backend client
│   └── utils.ts
├── types/api.ts              # DTOs mirroring the backend
└── middleware.ts             # Clerk route protection
```

## Demo flow

1. Sign up / sign in from the landing page.
2. **Fleet** → register a couple of drones (gives dispatch something to assign).
3. **Orders** → New order → add items (under 5 kg) → place.
4. Open the order → **Confirm & dispatch** (creates a delivery via the backend).
5. From the backend, run the telemetry simulator for that delivery + drone:
   `./scripts/simulate-telemetry.sh <DELIVERY_ID> <DRONE_ID> 20`
6. Watch the drone move across the map with live HUD readouts.
