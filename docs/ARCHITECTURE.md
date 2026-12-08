# CUEC Architecture Guide

This project is organized cleanly so every layer of the application is easy to locate, understand, and explain:

1. **Frontend (`frontend/`)**
   - `frontend/public/` — Static campus images, wing icons, City University logo, and `favicon.ico`.
   - `frontend/css/` — Global CSS3 stylesheets (`variables.css`, `style.css`, `components.css`, `responsive.css`) implementing Day (White & Crimson) and Night (Deep Dark & Crimson) themes.
   - `frontend/js/` — Pure JavaScript & React (`.js` / `.jsx`) application:
     - `main.js` — React DOM entry point.
     - `api.js` — Fetch wrapper attaching Bearer session tokens from memory.
     - `auth.js` & `theme.js` — React Context providers for authentication and Day/Night theming.
     - `validation.js` & `utils.js` — Shared input validators, URL safety checks, and date/capacity formatters.
     - `components/` — Modular React components (`Navbar`, `NoticeTicker`, `Footer`, `MobileBottomNav`, `WingIcon`, `AuthModal`, `SearchModal`, `EventTicketModal`) styled with CSS Modules (`*.module.css`).
     - `pages/` — Route views (`HomePage`, `EventsPage`, `ClubsPage`, `GalleryPage`, `AnnouncementsPage`, `AboutContactPage`, `AdminDashboard`) styled with CSS Modules (`*.module.css`).
   - `frontend/pages/` & `frontend/components/` — Clean HTML5 reference pages (`index.html`, `about.html`, `contact.html`, `login.html`, `register.html`) and structural HTML5 templates (`navbar.html`, `footer.html`, `sidebar.html`).

2. **Backend (`backend/src/`)**
   - `config/database.js` — Connects to MongoDB via Mongoose (`MONGODB_URI`) and falls back gracefully to a seeded in-memory store when no local `mongod` service is active.
   - `models/` — Mongoose schemas (`Event.js`, `User.js`, `Club.js`, `Announcement.js`, `GalleryItem.js`, `Product.js`).
   - `controllers/` — Request validation and HTTP response logic (`eventController.js`, `authController.js`, `userController.js`, `clubController.js`, `announcementController.js`, `galleryController.js`).
   - `routes/` — Express routers mapping REST endpoints and RBAC middleware.
   - `middleware/` — `authMiddleware.js` (HMAC-SHA256 Bearer token verification & role checks) and `errorMiddleware.js`.
   - `services/dataService.js` — Unified persistence layer abstracting MongoDB & fallback store.

3. **Database (`database/`) & Verification (`tests/`)**
   - `database/migrations/` & `database/seeders/` — Index setup and initial seeding scripts.
   - `tests/` — Automated Node test suites verifying input sanitization, validation, and live Event API / RBAC endpoints.
