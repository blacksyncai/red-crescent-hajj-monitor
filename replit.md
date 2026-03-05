# Saudi Red Crescent - Paramedic Command Center

## Overview
A real-time paramedic field command center dashboard for the Saudi Red Crescent Authority. Features an interactive dark-themed command center UI with live GPS tracking, vital signs monitoring, AI risk assessment, and alert management for field paramedic personnel.

## Architecture
- **Frontend**: React + TypeScript with Tailwind CSS
- **Backend**: Express.js (minimal - serves frontend)
- **Map**: Leaflet + react-leaflet for GPS tracking
- **Charts**: Recharts for vital sign graphs
- **Data**: Frontend-only with simulated real-time data (no database needed)

## Key Components
- `client/src/pages/dashboard.tsx` - Main dashboard layout
- `client/src/components/dashboard-header.tsx` - Top navigation bar with logo, nav tabs, live feed indicator, alert counter, clock
- `client/src/components/paramedic-list.tsx` - Left sidebar with scrollable list of field personnel and mini vitals
- `client/src/components/map-view.tsx` - Center map panel with Leaflet, color-coded markers, AI overlay
- `client/src/components/alert-panel.tsx` - Right sidebar alerts with dispatch/acknowledge actions
- `client/src/components/detail-panel.tsx` - Right sidebar detail view with full vitals grid, AI risk score, HR chart
- `client/src/components/status-bar.tsx` - Bottom status bar with system status indicators
- `client/src/lib/dashboard-data.ts` - Data models, mock data, utility functions

## Design System
- Dark command center theme (always dark mode)
- Custom colors: cmd-bg, cmd-surface, cmd-red, cmd-green, cmd-amber, cmd-blue
- Fonts: Share Tech Mono (monospace), Barlow Condensed (display), Barlow (body)
- Custom Leaflet map styling with dark tiles

## Dependencies
- leaflet@1.9.4 + react-leaflet@4.2.1 (map)
- recharts (charts)
- lucide-react (icons)
- framer-motion (animations)
