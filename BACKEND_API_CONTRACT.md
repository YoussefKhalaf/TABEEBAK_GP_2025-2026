# Backend API Contract — Tabeebak Medical/Lab Frontend

This document lists **all backend APIs** the frontend requires. It is a contract for backend implementation. No frontend or backend code is provided; no mock or sample data is included.

**Assumptions:** Frontend uses Axios and fetches all data from real APIs. Pagination, loading states, and error handling are required where applicable.

**Base URL:** All endpoints are relative to a base (e.g. `/api/v1`). Replace with your actual base path.

**Common conventions:**
- **Errors:** Use HTTP 4xx/5xx with a JSON body. For validation errors use `{ "errors": [{ "field": string, "message": string }] }`. For other errors use `{ "error": string }`.
- **Pagination:** For list endpoints that support pagination, use query params (e.g. `page`, `limit` or `offset`). Response should include the list of items and metadata (e.g. `total`, `page`, `limit` or `hasNext`).
- **Auth:** The frontend will send auth (e.g. Bearer token or session). Backend must enforce that doctors see only their patients, patients only their data, labs only their test requests, etc. Filtering by `doctorId`, `patientId`, or `labId` may come from auth context or explicit query params as specified below.

---

## 1. Doctors

| Method | Endpoint | Purpose | Params | Response shape |
|--------|----------|---------|--------|----------------|
| **GET** | `/doctors` | List all doctors (e.g. for registration and “Assign doctor” dropdowns). | **Query (optional):** `page`, `limit` for pagination. | `{ "data": Doctor[] }` or paginated: `{ "data": Doctor[], "total": number, "page": number, "limit": number }`. **Doctor:** `{ id, name, specialty, email?, phone? }`. |

**Notes:**
- Used on: Register (patient) and Doctor Patients “Add Patient” to populate the doctor selector.
- Patient must have exactly one doctor; this list is the source of valid `doctorId` values.

---

## 2. Patients

| Method | Endpoint | Purpose | Params | Response shape |
|--------|----------|---------|--------|----------------|
| **GET** | `/patients` | List patients. When called by a doctor (or with filter), return only patients assigned to that doctor. | **Query:** `doctorId` (optional but recommended for “My Patients” — filter by assigned doctor). Optional: `page`, `limit`, `search` (e.g. by name/email). | `{ "data": Patient[] }` or paginated: `{ "data": Patient[], "total": number, "page": number, "limit": number }`. **Patient:** `{ id, name, email, phone, doctorId, dateOfBirth?, gender?, age?, lastVisit?, condition?, diagnosis? }`. `doctorId` is required on every patient. |
| **POST** | `/patients` | Create a patient. Used when a doctor adds a patient or (if applicable) when a patient registers with an assigned doctor. | **Body:** `{ name, email, phone, doctorId, dateOfBirth?, gender? }`. `doctorId` is **required**. | **Success (201):** `{ "data": Patient }`. **Validation error (400):** `{ "errors": [{ "field": string, "message": string }] }`. Example messages: `"Doctor is required. Each patient must have exactly one doctor."`, `"Name is required."`, `"Selected doctor is not valid."`, etc. |

**Validation rules (backend must enforce):**
- `doctorId` is required; reject with validation error if missing or invalid.
- `name`, `email`, `phone` are required.
- `doctorId` must reference an existing doctor.

**Notes:**
- Used on: Doctor Patients page (list filtered by current doctor, Add Patient form).
- Used on: Register if patient self-registration includes doctor assignment (frontend sends `doctorId` in body).

---

## 3. Labs

| Method | Endpoint | Purpose | Params | Response shape |
|--------|----------|---------|--------|----------------|
| **GET** | `/labs` | List labs (e.g. for dropdowns or lab dashboard context). | **Query (optional):** `page`, `limit`. | `{ "data": Lab[] }` or paginated. **Lab:** `{ id, name, certification?, type? }`. |
| **GET** | `/labs/:id` | Get a single lab (e.g. for detail or header). | **Path:** `id` — lab ID. | **Success (200):** `{ "data": Lab }`. **Not found (404):** `{ "error": string }`. |

**Notes:**
- Lab list may be used when creating test requests or for lab switcher. Single lab used when test request details include lab info (or can be embedded in test request details response).

---

## 4. Test Requests

| Method | Endpoint | Purpose | Params | Response shape |
|--------|----------|---------|--------|----------------|
| **GET** | `/test-requests` | List test requests. For lab dashboard: filter by `labId`. For patient: filter by `patientId`. | **Query:** `labId` (optional — list for a lab). `patientId` (optional — list for a patient). At least one filter or auth-based scope is expected. Optional: `status`, `page`, `limit`. | `{ "data": TestRequest[] }` or paginated. **TestRequest:** `{ id, patientId, labId, testName, sampleId, status, priority, requestedAt, completedAt?, progress? }`. `status`: e.g. `"pending"` \| `"in_progress"` \| `"completed"` \| `"delivered"`. `priority`: e.g. `"normal"` \| `"urgent"`. |
| **GET** | `/test-requests/:id` | **Composite details for Test Request details view.** Return the test request plus related patient, lab, and optionally doctor (from patient’s `doctorId`). Optionally include existing prediction for this test request. | **Path:** `id` — test request ID. | **Success (200):** `{ "data": { "testRequest": TestRequest, "patient": Patient, "lab": Lab, "doctor"?: Doctor, "prediction"?: Prediction \| null } }`. **Not found (404):** `{ "error": string }`. |

**Notes:**
- Used on: Lab Dashboard, Lab Pending, Lab Completed (list by `labId`); Patient Dashboard, Patient Lab Results (list by `patientId`).
- Used on: Test Request details page (single composite GET by `id`). Frontend expects one call that returns test request + patient + lab + doctor + prediction (if any).

---

## 5. Predictions

| Method | Endpoint | Purpose | Params | Response shape |
|--------|----------|---------|--------|----------------|
| **GET** | `/test-requests/:testRequestId/prediction` | Get existing prediction for a test request (if any). Optional; frontend can also get prediction inside GET `/test-requests/:id` composite. | **Path:** `testRequestId` — test request ID. | **Success (200):** `{ "data": Prediction \| null }`. **Prediction:** `{ id, testRequestId, predictedLabel, confidence, modelVersion, explanation?, createdAt }`. **Not found (404):** `{ "error": string }` if test request does not exist. |
| **POST** | `/test-requests/:testRequestId/prediction` | Generate (or regenerate) prediction for a test request. Frontend calls this when the details view has no prediction and user clicks “Generate prediction”. | **Path:** `testRequestId` — test request ID. | **Success (200 or 201):** `{ "data": Prediction }`. If prediction already exists, backend may return existing one or replace; frontend expects a single Prediction object. **Not found (404):** `{ "error": string }` if test request does not exist. **Processing (202):** Optional: accept request and return job id; frontend would poll or use websocket — specify in backend design. |

**Notes:**
- Used on: Test Request details page — load prediction (via composite GET or dedicated GET), and trigger generation via POST when missing.
- **Prediction:** `predictedLabel` (string), `confidence` (number 0–1), `modelVersion` (string), `explanation` (optional string), `createdAt` (ISO string).

---

## 6. Summary Table by Domain

| Domain       | Method | Endpoint                                  | Purpose |
|-------------|--------|-------------------------------------------|---------|
| Doctors     | GET    | `/doctors`                                | List doctors (dropdowns, assignment). |
| Patients    | GET    | `/patients?doctorId=...`                  | List patients (optionally by doctor); dashboard list. |
| Patients    | POST   | `/patients`                               | Create patient (doctorId required); validation errors in body. |
| Labs        | GET    | `/labs`                                   | List labs. |
| Labs        | GET    | `/labs/:id`                               | Get one lab. |
| Test Requests | GET  | `/test-requests?labId=...` or `?patientId=...` | List test requests for lab or patient; dashboard lists. |
| Test Requests | GET  | `/test-requests/:id`                     | Composite: test request + patient + lab + doctor + prediction. |
| Predictions | GET    | `/test-requests/:testRequestId/prediction` | Get prediction for a test request (optional if embedded in composite). |
| Predictions | POST   | `/test-requests/:testRequestId/prediction` | Generate prediction for test request. |

---

## 7. Pagination, Loading, and Error Handling

- **Pagination:** For `GET /doctors`, `GET /patients`, `GET /test-requests`, and `GET /labs`, support `page` and `limit` (or equivalent). Response should allow the frontend to know if there are more pages (e.g. `total` and `limit`, or `hasNext`).
- **Loading:** Frontend will show loading state until the response is received. Backend should respond in a reasonable time; long-running prediction may return 202 and a job id if you support async prediction.
- **Errors:** Use appropriate HTTP status codes. Return JSON: `{ "error": string }` for single error (e.g. 404, 500), and `{ "errors": [{ "field": string, "message": string }] }` for validation (400). Frontend will display these to the user.

---

## 8. Data Types (Reference)

- **Doctor:** `id`, `name`, `specialty`, `email?`, `phone?`
- **Patient:** `id`, `name`, `email`, `phone`, `doctorId` (required), `dateOfBirth?`, `gender?`, `age?`, `lastVisit?`, `condition?`, `diagnosis?`
- **Lab:** `id`, `name`, `certification?`, `type?`
- **TestRequest:** `id`, `patientId`, `labId`, `testName`, `sampleId`, `status`, `priority`, `requestedAt`, `completedAt?`, `progress?`
- **Prediction:** `id`, `testRequestId`, `predictedLabel`, `confidence`, `modelVersion`, `explanation?`, `createdAt`
- **ApiValidationError:** `field`, `message`

All IDs and date/time fields are strings (e.g. ISO 8601 for dates). Numeric fields (e.g. `confidence`, `progress`) are numbers.
