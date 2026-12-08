# City University Events & Clubs (CUEC) — API Reference

Base URL: `/api`

## Health & Statistics
- `GET /api/health` — Returns portal status and MongoDB connection state (`mongodb` or `in-memory-fallback`).
- `GET /api/stats` — Returns aggregate counts (`totalEvents`, `upcomingEvents`, `totalRegistrations`, `totalCapacity`, `totalClubs`, `totalUsers`).

## Events (Primary Module)
- `GET /api/events` — List events. Supports query filters: `?clubId=`, `?wingSlug=`, `?status=`, `?search=`.
- `GET /api/events/:id` — Get full event details and registrations.
- `POST /api/events` — Create a new event *(Requires `administrator` or `controller` Bearer token)*.
- `PUT /api/events/:id` — Update event details/status *(Requires `administrator` or `controller` Bearer token)*.
- `DELETE /api/events/:id` — Delete an event *(Requires `administrator` or `controller` Bearer token)*.
- `POST /api/events/:id/register` — Register a student for an event and issue a Digital Ticket Pass (`CUEC-XXX-####`).
- `POST /api/events/:id/registrations/:regId/approve` — Approve an attendee registration *(Requires `administrator` or `controller`)*.
- `POST /api/events/:id/registrations/:regId/reject` — Reject an attendee registration *(Requires `administrator` or `controller`)*.
- `DELETE /api/events/:id/registrations/:regId` — Remove an attendee registration *(Requires `administrator` or `controller`)*.

## Authentication
- `POST /api/auth/login` — Sign in with email (and optional password) to receive `{ user, token }`.
- `POST /api/auth/register` — Register a new student account and receive `{ user, token }`.
- `GET /api/auth/me` — Verify active Bearer token and return current user profile.

## Clubs, Announcements & Gallery
- `GET /api/clubs` / `GET /api/clubs/:id`
- `GET /api/announcements` / `POST /api/announcements` / `DELETE /api/announcements/:id`
- `GET /api/gallery` / `POST /api/gallery/:id/like` / `POST /api/gallery`
