# Running the Healthcare Application

This guide covers how to run the Angular client **without a backend** (local JSON fixtures) and how to **integrate with a Spring Boot backend** when it is available.

---

## Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js     | 18.x or 20.x (LTS recommended) |
| npm         | 9+ (ships with Node.js) |

Verify your setup:

```bash
node -v
npm -v
```

---

## 1. Local development (no backend)

The app runs independently of Spring Boot. Seed data is served as static JSON files from `public/api/` and loaded at startup via Angular `HttpClient`.

### Install dependencies

From the project root:

```bash
npm install
```

### Start the dev server

```bash
npm start
```

Open [http://localhost:4200](http://localhost:4200) in your browser.

### Demo accounts

| Role    | Username       | Password     |
|---------|----------------|--------------|
| Admin   | `admin`        | `admin123`   |
| Doctor  | `dr.smith`     | `doctor123`  |
| Patient | `john.patient` | `patient123` |

Select the matching **role** on the login form before signing in.

### How data works locally

1. **Lazy loading** — each JSON file is fetched via `HttpClient` only when a feature first needs it (e.g. login loads `users.json`, appointment list loads `appointments.json`). Responses are cached in memory for the session.
2. **Read-only seed data** — users, appointments, doctors, profiles, specialities, and availability come from `public/api/`.
3. **User changes** — bookings, profile edits, and blocked schedule slots are persisted in the browser (`localStorage` / `sessionStorage`) until a real backend is wired in.

### Local JSON fixtures

| File | Purpose |
|------|---------|
| `public/api/users.json` | Demo login accounts |
| `public/api/appointments.json` | Initial appointment list |
| `public/api/doctors.json` | Bookable doctors (appointment flow) |
| `public/api/doctors-directory.json` | Doctor search on patient home |
| `public/api/doctor-availability.json` | Static availability for doctors 2–4 |
| `public/api/doctor-profiles.json` | Default doctor profile seed |
| `public/api/patient-profiles.json` | Default patient profile seed |
| `public/api/specialities.json` | Speciality list and icons |
| `public/api/blocked-slots.json` | Initial blocked schedule slots |

To change demo data, edit the relevant JSON file and refresh the browser. Clear browser storage if you need to reset local changes:

- **Appointments / profiles / schedule:** clear `localStorage` for `localhost:4200`
- **Login session:** clear `sessionStorage`, or use Logout

### Production build (local)

```bash
npm run build
```

Output is written to `dist/`. Serve the `dist/` folder with any static file server; JSON fixtures in `public/api/` are included in the build.

---

## 2. Backend integration (Spring Boot)

When the Spring Boot API is ready, point the client at it by updating the API configuration.

### Step 1 — Set the API base URL

Edit `src/app/core/api/api.config.ts`:

```typescript
/** Local JSON fixtures (default) */
// export const API_BASE_URL = '/api';

/** Spring Boot backend */
export const API_BASE_URL = 'http://localhost:8080/api';
```

Update `API_ENDPOINTS` to match your REST paths. For example:

```typescript
export const API_ENDPOINTS = {
  users: `${API_BASE_URL}/users`,
  appointments: `${API_BASE_URL}/appointments`,
  doctors: `${API_BASE_URL}/doctors`,
  doctorsDirectory: `${API_BASE_URL}/doctors/directory`,
  doctorAvailability: `${API_BASE_URL}/doctors/availability`,
  doctorProfiles: `${API_BASE_URL}/profiles/doctors`,
  patientProfiles: `${API_BASE_URL}/profiles/patients`,
  specialities: `${API_BASE_URL}/specialities`,
  blockedSlots: `${API_BASE_URL}/schedule/blocked-slots`,
} as const;
```

The response shapes must match the existing JSON fixtures in `public/api/` (same field names and structure).

### Step 2 — Avoid CORS during development (optional)

If the backend runs on a different origin (e.g. `localhost:8080`), add a dev proxy so the Angular app calls same-origin URLs.

Create `proxy.conf.json` in the project root:

```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

Then set `API_BASE_URL = '/api'` and start with:

```bash
ng serve --proxy-config proxy.conf.json
```

Or add a script in `package.json`:

```json
"start:backend": "ng serve --proxy-config proxy.conf.json"
```

### Step 3 — Replace localStorage with API calls (future)

Currently, **reads** go through `HttpClient` (fixtures or backend), while **writes** (book appointment, save profile, block slot) still use `localStorage`. For full backend integration:

| Service | Current write behaviour | Backend action needed |
|---------|-------------------------|------------------------|
| `AuthService` | session in `sessionStorage` | `POST /api/auth/login`, JWT/session cookie |
| `AppointmentStorageService` | `localStorage` | `POST/PUT /api/appointments` |
| `ProfileStorageService` | `localStorage` | `PUT /api/profiles/{userId}` |
| `ScheduleStorageService` | `localStorage` | `POST/DELETE /api/schedule/blocked-slots` |

Extend `ApiDataService` (or add domain-specific API services) with `HttpClient` methods for mutations and remove the `localStorage` fallbacks once endpoints exist.

### Expected response contracts

Use `public/api/*.json` as the contract reference for each endpoint. Key types live in:

- `src/app/core/api/models/api.models.ts`
- `src/app/core/appointment/models/appointment.model.ts`
- `src/app/core/profile/models/`

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Blank page / login fails immediately | Check browser DevTools → Network for failed `/api/*.json` requests. Ensure `npm start` is running and `public/api/` files exist. |
| Stale appointment or profile data | Clear site data for `localhost:4200` in browser settings. |
| CORS errors with backend | Use the proxy config above, or enable CORS on Spring Boot for `http://localhost:4200`. |
| `npm install` fails | Use Node.js LTS; delete `node_modules` and `package-lock.json`, then run `npm install` again. |

---

## Related documentation

- [Feature Specification](./FeatureSpecification.md) — functional requirements
- [Technical Documentation](./TechnicalDocumentation.md) — architecture overview
