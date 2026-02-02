# Implementation Summary: Doctor–Patient, Test Request Details, and Prediction

## A) Doctor–Patient Relationship

### Each Patient has exactly one Doctor (`doctorId` required)

- **Types** (`src/types/index.ts`): `Patient` has required `doctorId: string`. `CreatePatientInput` includes required `doctorId`.
- **API** (`src/api/client.ts`): `createPatient(input)` validates `doctorId`; returns `errors: ApiValidationError[]` with messages like "Doctor is required. Each patient must have exactly one doctor."
- **Register** (`src/pages/Register.tsx`): Added required "Assigned Doctor" select (loads doctors via `getDoctors()`). Submit blocked with toast: "Please select a doctor. Each patient must have exactly one doctor." if no doctor selected.
- **Doctor Patients** (`src/pages/doctor/Patients.tsx`): "Add Patient" dialog with required Doctor select (defaults to current doctor). Calls `createPatient`; shows API validation errors in the dialog and via toast.

### Each Doctor can have many Patients

- **API**: `getPatients(doctorId?)` returns all patients when called without args, or only patients for that doctor when `doctorId` is provided.
- **Doctor Patients page**: Fetches `getPatients(CURRENT_DOCTOR_ID)` so the list shows only the current doctor’s patients. Add Patient form includes doctor selector (pre-filled to current doctor) for assignment.

---

## B) Details on Test Request (Patient ↔ Lab) in Dashboard

- **Lab Dashboard** (`src/pages/lab/Dashboard.tsx`): Pending tests use test request ids (`tr1`, `tr2`, …). "Details" button links to `/test-request/:id` (Test Request details page).
- **Lab Pending** (`src/pages/lab/Pending.tsx`): Same: "Details" links to `/test-request/:id`.
- **Lab Completed** (`src/pages/lab/Completed.tsx`): "View" links to `/test-request/:id`.
- **Patient Dashboard** (`src/pages/patient/Dashboard.tsx`): Recent Lab Results use test request ids; added "Details" button linking to `/test-request/:id`.
- **Patient Lab Results** (`src/pages/patient/LabResults.tsx`): Each result card opens Test Request details (navigate to `/test-request/:id` on click or "Details"). Sidebar detail panel removed; placeholder text explains that clicking a result opens Test Request details.

Test Request is the single drill-down for patient–lab interaction; no details view remains on patient or lab entities themselves for these lists.

---

## C) Test Request Details Page: Auto-Load + Prediction

- **Route**: `/test-request/:id` → `TestRequestDetails` page.
- **Hook** (`src/hooks/useTestRequestDetails.ts`): `useTestRequestDetails(id)`:
  - Fetches `getTestRequestDetails(id)` on mount and returns `{ testRequest, patient, lab, doctor?, prediction? }`.
  - Exposes `generatePrediction()` to trigger prediction when none exists.
  - State: `loading`, `error`, `predictionLoading`.
- **Page** (`src/pages/TestRequestDetails.tsx`):
  - On open: loads full Test Request, Patient, Lab, and (optional) Doctor (from `patient.doctorId`).
  - Renders cards for Test Request, Patient, Lab, Assigned Doctor.
  - **Prediction panel**: If prediction exists → shows predicted label, confidence, model version, explanation. If not → "Generate prediction" button; on click calls `generatePrediction()`, shows loading, then renders prediction panel when ready.

---

## D–E) Files Changed and How to Test

### Files changed

| File | Changes |
|------|--------|
| `src/types/index.ts` | **Added.** Types: `Doctor`, `Patient` (with required `doctorId`), `Lab`, `TestRequest`, `Prediction`, `TestRequestDetailsPayload`, `CreatePatientInput`, `ApiValidationError`. |
| `src/api/client.ts` | **Added.** Mock API: `getDoctors`, `getPatients(doctorId?)`, `createPatient` (validates `doctorId`), `getTestRequestDetails(id)`, `triggerPrediction(id)`, `getTestRequestsForLab`, `getTestRequestsForPatient`. |
| `src/hooks/useTestRequestDetails.ts` | **Added.** Hook to load test request details and optionally trigger prediction. |
| `src/pages/TestRequestDetails.tsx` | **Added.** Test Request details page with full data + prediction panel and "Generate prediction" when missing. |
| `src/App.tsx` | **Modified.** Route `/test-request/:id` → `TestRequestDetails`. |
| `src/pages/Register.tsx` | **Modified.** Required doctor select; validation message if doctor not selected. |
| `src/pages/doctor/Patients.tsx` | **Modified.** Fetches patients by doctor; "Add Patient" dialog with required doctor and API validation; list filtered by current doctor. |
| `src/pages/lab/Dashboard.tsx` | **Modified.** Pending tests use string ids; "Details" → `/test-request/:id`. |
| `src/pages/lab/Pending.tsx` | **Modified.** Same ids and Details link. |
| `src/pages/lab/Completed.tsx` | **Modified.** String ids; "View" → `/test-request/:id`. |
| `src/pages/patient/Dashboard.tsx` | **Modified.** Recent lab results use test request ids; "Details" → `/test-request/:id`. |
| `src/pages/patient/LabResults.tsx` | **Modified.** Result cards navigate to `/test-request/:id`; sidebar detail removed. |

### What was added

- Types and API client (mock) for doctors, patients (with required `doctorId`), labs, test requests, predictions.
- Test Request details page and hook.
- Doctor selection and validation in Register and Add Patient.
- All dashboard "Details" / "View" flows pointing to Test Request details with auto-load and prediction (including trigger when missing).

### What was removed

- Inline "details" for lab results on Patient Lab Results (sidebar detail panel); replaced by navigation to Test Request details.

---

## How to test (step-by-step)

1. **Doctor required on registration**
   - Go to `/register`. Submit without selecting a doctor → toast: "Please select a doctor. Each patient must have exactly one doctor."
   - Select a doctor, fill form, submit → success.

2. **Doctor–patient on Doctor Patients**
   - Log in as doctor (or go to `/doctor/patients`). List shows only that doctor’s patients (mock: Dr. Sarah Johnson = `d1`).
   - Click "Add Patient". Leave doctor unselected or clear it, fill name/email/phone, submit → validation errors shown (e.g. "Doctor is required...").
   - Select doctor, fill required fields, submit → patient added and listed.

3. **Details on Test Request (dashboard)**
   - **Lab:** Go to `/lab/dashboard` or `/lab/pending` or `/lab/completed`. Click "Details" or "View" on a row → opens `/test-request/tr1` (or corresponding id).
   - **Patient:** Go to `/patient/dashboard`. In "Recent Lab Results", click "Details" → opens Test Request details. Go to `/patient/lab-results`, click a result card or "Details" → same.

4. **Test Request details auto-load and prediction**
   - Open any `/test-request/tr1` (or `tr2`, …). Page loads Test Request, Patient, Lab, Doctor (if any).
   - If that request has a prediction (e.g. `tr1`, `tr7` in mock): prediction panel shows label, confidence, model version, explanation.
   - If not (e.g. `tr2`): panel says "No prediction available", button "Generate prediction". Click it → loading → prediction appears in panel.

5. **API validation messages**
   - In Add Patient, submit with empty doctor or invalid data → dialog shows API error messages (e.g. "Doctor is required. Each patient must have exactly one doctor.").

---

## Notes

- Backend is simulated in `src/api/client.ts`. Replace with real HTTP calls and align schema (e.g. `doctorId` required in DB) when integrating.
- Current doctor id for "My Patients" is hardcoded as `CURRENT_DOCTOR_ID = "d1"` in `src/pages/doctor/Patients.tsx`; replace with logged-in user when auth is wired.
- Test request ids in lab/patient lists match mock data in `src/api/client.ts` (e.g. `tr1`–`tr12`). Unknown ids show "Test request not found" on the details page.
