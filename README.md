# City University Events & Clubs (CUEC) — Events Portal

Official campus events and clubs portal for **City University** featuring full **Event Management**, **Student Event Registration**, **Digital Event Ticket Passes**, **Calendar Schedule View**, and **Event Controller Dashboard**.

## Tech Stack
- **Frontend**: HTML5, CSS3, CSS Modules (`*.module.css`), JavaScript, React
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM with automatic seeded fallback when `mongod` is offline)

## Project Structure
- `frontend/public/` — Logos, campus photography, and wing icons
- `frontend/css/` — Global variables, base styles, shared component styles, and responsive rules
- `frontend/js/` — React app, CSS Modules, API client, Auth/Theme providers, and validation utilities
- `frontend/pages/` & `frontend/components/` — HTML5 entry & reference templates
- `backend/src/` — Express server, Mongoose models, controllers, routes, auth middleware, and data service
- `database/` — MongoDB index migrations and seed scripts
- `docs/` — Architecture and API documentation
- `tests/` — Automated validation and API contract tests

## Commands
- `npm run dev` — Start Express + Vite dev server on port `3000`
- `npm run build` — Build frontend bundle into `dist/`
- `npm start` — Run production Express server on port `3000`
- `npm run lint` — Verify JavaScript syntax checks and execute Node test suites (`tests/*.test.js`)
