# HealthTrack - Hajj Pilgrimage Health Monitoring Platform

## Overview
A scalable health monitoring platform for Hajj pilgrimage operations in Saudi Arabia. Tracks pilgrims and medical responders across holy sites (Mina, Arafat, Muzdalifah, Grand Mosque, Jamarat) with real PostgreSQL persistence, full CRUD APIs, an interactive Leaflet map with zone overlays, real-time vitals monitoring, AI risk scoring, nearest responder dispatch, and a white/light professional color scheme.

## Architecture
- **Frontend**: React + TypeScript with Tailwind CSS, TanStack React Query for data fetching
- **Backend**: Express.js with full CRUD REST APIs, session-based auth (passport-local + express-session)
- **Database**: PostgreSQL with Drizzle ORM (users, groups, personnel, alerts, tickets, leads, lead_calls, watches, watch_readings, webhook_configs tables)
- **Auth**: Login page gates all access; sessions stored in PostgreSQL via connect-pg-simple
- **Map**: Leaflet + react-leaflet@4.2.1 (React 18 compatible) for GPS tracking
- **Charts**: Recharts for vital sign graphs and analytics dashboards

## Default Credentials
- Admin: username `admin`, password `admin123`
- Operator: username `operator`, password `operator123`

## Key Files
- `shared/schema.ts` - Drizzle schema: users, groups, personnel (with role, medical fields), alerts, tickets, leads, lead_calls tables + Zod insert schemas
- `server/auth.ts` - Passport.js local auth, session setup, password hashing (scrypt), login/logout/me endpoints
- `server/ai-health.ts` - AI health analysis engine: generates personalized HealthAnalysis from vitals + medical profile; supports 5 languages (en/ar/ur/id/ms); includes glucose monitoring, medical history insights, health record status badges
- `server/storage.ts` - DatabaseStorage class: CRUD ops, getNearestResponders (Haversine), getAnalytics (zone/role/risk stats), getBIAnalytics (condition breakdown, age distribution, medication usage, staff coverage, response metrics, conditions by zone)
- `server/routes.ts` - REST API routes including /api/analytics, /api/analytics/bi, /api/personnel/:id/nearest-responders, /api/personnel/:id/health-analysis?lang=
- `server/seed.ts` - Idempotent seed: 8 Hajj groups, ~700 personnel (pilgrims + paramedics/doctors/nurses), alerts

## Frontend Components
- `client/src/pages/dashboard.tsx` - Main dashboard with vertical icon sidebar (9 tabs: Overview, Personnel, Alerts, Wearables, Analytics, Tickets, Register, AI Automation) + content area
- `client/src/components/wearables-view.tsx` - Smartwatch integration hub: live vital cards per device, 60-min sparkline trends, webhook automation panel with CRUD + test + toggle + threshold reference table
- `client/src/components/ui/n8n-workflow-block-shadcnui.tsx` - Interactive n8n-style workflow builder with draggable nodes, animated connections, add/remove nodes, live node/connection counts
- `client/src/components/dashboard-header.tsx` - Slim top bar: logo text, search, language toggle, LIVE badge, alert count, clock (no tabs — tabs moved to left sidebar)
- `client/src/components/paramedic-list.tsx` - Left sidebar: personnel list with vitals + role badges (EMT/DR/RN)
- `client/src/components/map-view.tsx` - Leaflet map with markers, AI overlay, action terminal popups
- `client/src/components/ui/interactive-map.tsx` - AdvancedMap with ClusterLayer, search, satellite, zones
- `client/src/components/analytics-view.tsx` - Full analytics + BI dashboard: zone health charts, risk distribution, role pie charts, top critical cases, business intelligence tabs (operations/health/staff)
- `client/src/components/personnel-table.tsx` - Sortable/filterable data table with pagination, role/status/zone filters
- `client/src/components/enhanced-alerts.tsx` - Alert center with stats cards, severity filters, bulk acknowledge, timeline
- `client/src/components/nearest-responders.tsx` - Nearest medical responders panel with distance/ETA and dispatch
- `client/src/components/alert-panel.tsx` - Compact alert list with acknowledge (sidebar use)
- `client/src/components/person-detail-page.tsx` - Full-screen detail overlay (double-click): vitals, 3 area charts, risk score, nearest responders, 8 action buttons
- `client/src/components/detail-panel.tsx` - Full vitals grid, AI risk score, HR sparkline, nearest responders
- `client/src/pages/admin.tsx` - Admin portal with system info, personnel stats, operations, and configuration in multi-level accordions
- `client/src/components/ui/accordion-multi-level.tsx` - Reusable multi-level accordion component (accordion + collapsible)
- `client/src/components/leads-crm.tsx` - CRM-style leads management: two-pane layout with lead list (search, status badges) and detail view (call timeline with audio player, transcript, notes, quick stats); replaces outbound-tickets in Tickets tab
- `client/src/components/register-personnel.tsx` - Registration form: add new pilgrim/staff with watch ID, personal info, medical data, group/zone assignment
- `client/src/components/groups-panel.tsx` - Group CRUD management panel
- `client/src/pages/login.tsx` - Landing page with globe hero, features section, and login form
- `client/src/components/ui/globe.tsx` - Interactive 3D globe (cobe) centered on Makkah with pilgrim origin markers
- `client/src/components/landing-features.tsx` - 2x2 feature grid: dotted map, AI alerts feed, vitals chart, feature cards
- `client/src/components/ai-dispatch-modal.tsx` - AI Dispatch Recommendation modal: analyzes critical/warning pilgrims, finds nearest responders (Haversine), shows ETAs, priority levels, risk factors, dispatch actions
- `client/src/components/status-bar.tsx` - Bottom status bar with system indicators
- `client/src/lib/dashboard-data.ts` - Vital classification utilities, AI insight generation

## API Endpoints
- `POST /api/auth/login` - Login with username/password, returns user object + session cookie
- `POST /api/auth/logout` - Logout, destroys session
- `GET /api/auth/me` - Get current authenticated user (401 if not logged in)
- `GET /api/stats` - Aggregate counts (total, active, ok, warning, critical, groupCount)
- `GET /api/analytics` - Zone stats, role distribution, risk distribution, status breakdown, alert stats, top critical
- `GET/POST /api/groups` - List/create groups
- `GET/PATCH/DELETE /api/groups/:id` - Get/update/delete group
- `GET/POST /api/personnel` - List (filterable by groupId, status, search, role) / create
- `GET/PATCH/DELETE /api/personnel/:id` - Get/update/delete personnel
- `GET /api/personnel/:id/nearest-responders` - Find nearest paramedics/doctors/nurses by Haversine distance
- `GET /api/personnel/:id/health-analysis` - AI-generated personalized health analysis (vitals + medical context)
- `GET/POST /api/alerts` - List (filterable by type, acknowledged) / create alerts
- `PATCH /api/alerts/:id/acknowledge` - Acknowledge single alert
- `POST /api/alerts/bulk-acknowledge` - Bulk acknowledge alerts by IDs

## Personnel Roles
- pilgrim (default, ~84%) - Hajj pilgrims being monitored
- paramedic (~8%) - Emergency medical technicians
- doctor (~4%) - Medical doctors
- nurse (~4%) - Registered nurses

## Design System
- Premium command-center visual quality with glassmorphism and subtle animations
- Clean white/light theme with professional color scheme
- Custom h-* color tokens: light backgrounds (h-bg=#f8fafc, h-surface=#fff, h-surface2=#f1f5f9), dark text (h-text=#475569, h-text-bright=#0f172a)
- Accent colors: h-teal (primary), h-emerald (ok), h-amber (warning), h-rose (critical) — always use rose (never red) for critical states
- CSS utilities: glass-panel, glass-panel-strong (frosted glass), card-premium (shadow+lift), vital-glow-critical/warning/ok (status shadows), hover-elevate
- CSS animations: animate-scan-line (header), animate-pulse-ring (LIVE badge), animate-data-stream (status bar), animate-subtle-breathe (AI labels), fade-in-up
- Personnel sidebar: slow marquee scroll (600s/650s), border-l accent bars (rose/amber/emerald), pulsing dot on critical
- Left sidebar: dark (slate-900) icon-only vertical nav rail (52px), teal logo icon at top, 6 nav icons, admin (amber) + logout (rose) at bottom
- Header: slim h-12 bar with logo text, search, LIVE badge with pulse ring, AST timezone clock, scan-line at bottom
- Status bar: system health icons, uptime counter, data-stream animation, last-sync time
- Fonts: Share Tech Mono (mono), Barlow Condensed (display), Barlow (body)
- Leaflet map: CartoDB light_all tiles, satellite toggle, colored pill stat badges
- Map markers: pilgrims = small circular dots (20px) with short ID; staff = larger rounded-rect icons (30px) with role SVG + label (EMT/DR/RN)
- Map control buttons: Live Track, Heatmap, Zones, Satellite, plus "Alerts Only" filter (shows only critical/warning personnel when active)
- Action Terminal popups with 8+ response actions, rounded-lg buttons, rose/emerald color scheme
- Double-click on map markers, sidebar cards, or table rows opens full-screen person detail overlay

## Dependencies
- leaflet@1.9.4 + react-leaflet@4.2.1 (map, React 18 compatible)
- recharts (charts)
- lucide-react (icons)
- drizzle-orm + drizzle-zod (database ORM + validation)
- @tanstack/react-query (data fetching)
