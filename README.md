# FieldOps Incident & Maintenance Workbench

A standalone Angular 21 application for tracking incidents, changing severity, and completing maintenance checklists.

## Run

In PowerShell, use `npm.cmd` so Windows does not try to run the blocked `npm.ps1` script:

```powershell
npm.cmd install
npm.cmd start
```

Open <http://localhost:4200>. Run `npm.cmd run build` for a production build. In a Command Prompt or Bash shell, ordinary `npm` commands also work.

## Data and API

The app requests `GET /api/incidents`, `POST /api/incidents`, and `PATCH /api/incidents/:id`. Without a backend, it shows three seeded incidents and keeps new incidents and updates in an in-memory signal store for the current page session. Refreshing the page resets local changes. When an API is available, its incident responses are used and local mutations remain visible while the resource reloads.

The shift control persists its `ACTIVE` or `LOCKED` state in `localStorage` under `fieldops_shift`. A locked shift blocks `/incidents/new`.
