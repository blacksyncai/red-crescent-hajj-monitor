# HealthTrack - Personnel Health Monitoring Platform

## Overview
A scalable health monitoring platform dashboard that tracks people organized in groups (teams/departments) with real PostgreSQL persistence, full CRUD APIs, an interactive Leaflet map, real-time vitals monitoring, AI risk scoring, and a calming teal/health-oriented dark color scheme.

## Architecture
- **Frontend**: React + TypeScript with Tailwind CSS, TanStack React Query for data fetching
- **Backend**: Express.js with full CRUD REST APIs
- **Database**: PostgreSQL with Drizzle ORM (groups, personnel, alerts tables)
- **Map**: Leaflet + react-leaflet@4.2.1 (React 18 compatible) for GPS tracking
- **Charts**: Recharts for vital sign graphs

## Key Files
- `shared/schema.ts` - Drizzle schema: groups, personnel, alerts tables + Zod insert schemas
- `server/storage.ts` - DatabaseStorage class implementing IStorage interface for all CRUD ops
- `server/routes.ts` - REST API routes: /api/groups, /api/personnel, /api/alerts, /api/stats
- `server/seed.ts` - Idempotent seed script generating 8 groups, ~50+ personnel, alerts

## Frontend Components
- `client/src/pages/dashboard.tsx` - Main dashboard layout with tab navigation
- `client/src/components/dashboard-header.tsx` - Top nav: logo, tabs, search, live indicator, clock
- `client/src/components/paramedic-list.tsx` - Left sidebar: scrollable personnel list with mini vitals
- `client/src/components/map-view.tsx` - Center: Leaflet map with color-coded markers, AI overlay, action terminal popups
- `client/src/components/ui/interactive-map.tsx` - AdvancedMap component with ClusterLayer, search, satellite toggle, zone circles
- `client/src/components/alert-panel.tsx` - Alert list with acknowledge functionality
- `client/src/components/detail-panel.tsx` - Full vitals grid, AI risk score, HR sparkline chart
- `client/src/components/groups-panel.tsx` - Group CRUD management panel
- `client/src/components/status-bar.tsx` - Bottom status bar with system indicators
- `client/src/lib/dashboard-data.ts` - Vital classification utilities, AI insight generation

## API Endpoints
- `GET /api/stats` - Aggregate counts (total, active, ok, warning, critical, groupCount)
- `GET/POST /api/groups` - List/create groups
- `GET/PATCH/DELETE /api/groups/:id` - Get/update/delete group
- `GET/POST /api/personnel` - List (filterable by groupId, status, search) / create personnel
- `GET/PATCH/DELETE /api/personnel/:id` - Get/update/delete personnel
- `GET/POST /api/alerts` - List/create alerts
- `PATCH /api/alerts/:id/acknowledge` - Acknowledge an alert

## Design System
- Always-dark theme (no light mode toggle)
- Custom h-* color tokens: h-teal (primary), h-emerald (ok), h-amber (warning), h-rose (critical)
- Surface layers: h-bg (#080c12), h-surface, h-surface2, h-surface3
- Fonts: Share Tech Mono (mono), Barlow Condensed (display), Barlow (body)
- Custom Leaflet dark map tiles with styled markers
- Action Terminal popups on markers with 10 smart response actions (dispatch paramedic, AED drone, emergency contact, medical evacuation, live vitals streaming, monitoring frequency, wellness check, priority review, zone lockdown, GPS tracking)

## Dependencies
- leaflet@1.9.4 + react-leaflet@4.2.1 (map, React 18 compatible)
- recharts (charts)
- lucide-react (icons)
- drizzle-orm + drizzle-zod (database ORM + validation)
- @tanstack/react-query (data fetching)
