/**
 * Domain types for Tabeebak medical/lab app.
 * Patient must have exactly one Doctor (doctorId required).
 */

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  email?: string;
  phone?: string;
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  age?: number;
  /** Required: each patient has exactly one doctor */
  doctorId: string;
  lastVisit?: string;
  condition?: string;
  diagnosis?: string;
}

export interface Lab {
  id: string;
  name: string;
  certification?: string;
  type?: string;
}

export type TestRequestStatus = "pending" | "in_progress" | "completed" | "delivered";
export type TestRequestPriority = "normal" | "urgent";

export interface TestRequest {
  id: string;
  patientId: string;
  labId: string;
  testName: string;
  sampleId: string;
  status: TestRequestStatus;
  priority: TestRequestPriority;
  requestedAt: string;
  completedAt?: string;
  progress?: number;
}

export interface Prediction {
  id: string;
  testRequestId: string;
  predictedLabel: string;
  confidence: number;
  modelVersion: string;
  explanation?: string;
  createdAt: string;
}

export interface TestRequestDetailsPayload {
  testRequest: TestRequest;
  patient: Patient;
  lab: Lab;
  doctor?: Doctor;
  prediction?: Prediction | null;
}

export interface ApiValidationError {
  field: string;
  message: string;
}

export interface CreatePatientInput {
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  /** Required */
  doctorId: string;
}
