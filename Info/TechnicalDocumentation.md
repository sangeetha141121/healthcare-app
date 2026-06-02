# Technical Documentation for HealthCare App

## 1. Introduction
This document outlines the technical architecture, key technologies, and implementation details of the HealthCare App. The application is built as a Single Page Application (SPA) using Angular, focusing on modularity, scalability, and maintainability.

## 2. Technology Stack
*   **Frontend Framework:** Angular (TypeScript)
*   **State Management:** (Implied, likely component-based services or RxJS)
*   **Styling:** CSS (with modular component-specific CSS files)
*   **Build Tool:** Angular CLI
*   **Package Manager:** npm
*   **Testing Frameworks:** Karma, Jasmine (as indicated by `src/app/app.spec.ts`, `tsconfig.spec.json`)

## 3. Project Structure
The project follows a standard Angular CLI structure, with a clear separation of concerns:

*   **`src/`**: Contains all application source code.
    *   **`src/app/`**: Core application logic.
        *   **`src/app/core/`**: Contains core modules, services, models, and utilities that are central to the application's functionality (e.g., `api`, `auth`, `appointment`, `patient-registry`, `profile`, `schedule`).
            *   Each core domain has its own directory with `models`, `services`, `guards`, and `utils` subdirectories as needed.
        *   **`src/app/features/`**: Feature-specific components (e.g., `appointments`, `home`, `login`, `patients`, `profile`, `schedule`).
    *   **`src/assets/`**: Static assets.
*   **`public/`**: Public assets including `favicon.ico` and **`public/api/`** JSON seed data loaded by `HttpClient` for local development without a backend.
*   **`Info/`**: Documentation files.

## 4. Key Architectural Components
### 4.1 Modules and Components
The application is organized into a root module (`AppModule` via `app.config.ts`) and feature modules. Components are responsible for rendering UI and interacting with services.

### 4.2 Services
Services are used for business logic, data fetching, and state management, promoting reusability and separation of concerns. Examples include:
*   [`ApiDataService`](src/app/core/api/services/api-data.service.ts): Loads seed/API data via `HttpClient`.
*   [`AuthService`](src/app/core/auth/services/auth.service.ts): Handles user authentication and authorization.
*   [`AppointmentStorageService`](src/app/core/appointment/services/appointment-storage.service.ts): Manages appointment data.
*   [`DoctorCatalogService`](src/app/core/appointment/services/doctor-catalog.service.ts): Provides doctor information for booking.
*   [`PatientRegistryService`](src/app/core/patient-registry/services/patient-registry.service.ts): Manages patient records.
*   [`ProfileStorageService`](src/app/core/profile/services/profile-storage.service.ts): Handles user profile data.
*   [`ScheduleStorageService`](src/app/core/schedule/services/schedule-storage.service.ts): Manages doctor schedules and blocked slots.

### 4.3 Routing and Guards
Angular Router is used for navigation. Route guards (e.g., [`AuthGuard`](src/app/core/auth/guards/auth.guard.ts), [`GuestGuard`](src/app/core/auth/guards/guest.guard.ts), [`RoleGuard`](src/app/core/auth/guards/role.guard.ts)) are implemented to protect routes based on authentication status and user roles.

### 4.4 Data Models and Interfaces
Strongly typed models and interfaces (e.g., [`appointment.model.ts`](src/app/core/appointment/models/appointment.model.ts), [`user-role.model.ts`](src/app/core/auth/models/user-role.model.ts), [`doctor-profile.model.ts`](src/app/core/profile/models/doctor-profile.model.ts)) are used throughout the application to ensure type safety and improve code readability and maintainability.

### 4.5 Data Layer

Seed data is loaded over HTTP at application startup:

*   **`public/api/`** — JSON fixtures served as static files (users, appointments, doctors, profiles, specialities, etc.).
*   **`ApiDataService`** ([`src/app/core/api/services/api-data.service.ts`](../src/app/core/api/services/api-data.service.ts)) — preloads all fixtures via `HttpClient` in an `APP_INITIALIZER`.
*   **`api.config.ts`** — central API base URL; switch from `/api` (local JSON) to a Spring Boot URL when integrating the backend.

User mutations (book appointment, save profile, block schedule slot) are persisted in browser storage until backend write endpoints are connected. See [RunningTheApplication.md](./RunningTheApplication.md) for local and backend setup.

## 5. Development and Build Process
*   **Development Server:** `ng serve` (via `package.json` scripts)
*   **Build:** `ng build` (via `package.json` scripts)
*   **Testing:** `ng test` (via `package.json` scripts)

## 6. Testing Strategy
*   **Unit Tests:** Written using Karma and Jasmine, located in `*.spec.ts` files alongside the components and services they test.
*   **End-to-End Tests:** (Not explicitly visible in the provided file list, but typically set up with Protractor or Cypress in Angular projects).

## 7. Configuration
*   `angular.json`: Angular CLI workspace configuration.
*   `package.json`: Project metadata and dependencies.
*   `tsconfig.json`, `tsconfig.app.json`, `tsconfig.spec.json`: TypeScript configurations.