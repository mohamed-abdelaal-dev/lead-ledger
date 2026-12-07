# LeadLedger

A practice project for managing sales leads, built with Angular 21. There are two apps in one workspace:

- `apps/web` is the public form where someone leaves their details. It has a hidden honeypot field against spam.
- `apps/admin` is the dashboard: leads list and details, users, and an audit log. Pages are protected by login and role guards (Admin, Agent, Viewer).

Auth state is kept in Signals. UI is PrimeNG and Tailwind.

## Running it

```bash
npm install
npm run dev
```

The web app runs on port 4200 and the admin on 4300.

This repo is the front end only. The apps expect an API at `http://localhost:3000/api`, which is not included, so login and saving won't work without one.
