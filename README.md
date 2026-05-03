# AUI Makeup Session Management - Demo Package

This folder is a clean, demo-ready project layout for GitHub.

## Structure

- `webapp/` - React frontend + Node/Express backend
- `database/` - final SQL assets used by the app
- `legacy_sql/` - old schema/seed files kept for reference
- `Final_Project_Report_DB_WebApp.docx` - final integration report

## Quick Start

1. Go to `webapp/`
2. Install dependencies:
   - `npm install`
3. Copy `.env.example` to `.env` and set PostgreSQL credentials
4. Ensure PostgreSQL is running
5. Reset/load final database:
   - `npm run db:reset`
6. Start backend:
   - `npm run start:backend`
7. Start frontend (new terminal):
   - `npm run dev:frontend`

## Auth Rule (Demo)

Passwords follow:

- `lastname+123`

Examples:

- `a.dehhaoui@aui.ma` -> `dehhaoui+123`
- `a.elamlaoui@aui.ma` -> `elamlaoui+123`
- `n.assem@aui.ma` -> `assem+123`
- `f.alami@aui.ma` -> `alami+123`
