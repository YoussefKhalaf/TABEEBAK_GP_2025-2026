/**
 * API client for Tabeebak medical/lab app.
 * Mock implementation; replace with real HTTP calls when backend exists.
 */

import type {
  Doctor,
  Patient,
  Lab,
  TestRequest,
  Prediction,
  TestRequestDetailsPayload,
  CreatePatientInput,
  ApiValidationError,
} from "@/types";

// --- Mock data (aligned with existing dashboard data) ---

const doctors: Doctor[] = [
  { id: "d1", name: "Dr. Sarah Johnson", specialty: "Cardiologist" },
  { id: "d2", name: "Dr. Michael Chen", specialty: "Neurologist" },
  { id: "d3", name: "Dr. Emily Williams", specialty: "General Physician" },
];

const labs: Lab[] = [
  { id: "lab1", name: "MedLab Diagnostics", certification: "NABL Certified", type: "Laboratory" },
  { id: "lab2", name: "City Lab Center", certification: "ISO Certified", type: "Laboratory" },
];

const normalizedPatients: Patient[] = [
  { id: "p1", name: "Ahmed Ali", age: 45, gender: "Male", phone: "+1 234 567 8901", email: "ahmed@email.com", lastVisit: "Dec 10, 2024", condition: "Stable", diagnosis: "Hypertension", doctorId: "d1" },
  { id: "p2", name: "Fatima Hassan", age: 32, gender: "Female", phone: "+1 234 567 8902", email: "fatima@email.com", lastVisit: "Dec 10, 2024", condition: "Improving", diagnosis: "Arrhythmia", doctorId: "d1" },
  { id: "p3", name: "Mohammed Said", age: 58, gender: "Male", phone: "+1 234 567 8903", email: "mohammed@email.com", lastVisit: "Dec 8, 2024", condition: "Critical", diagnosis: "Heart Failure", doctorId: "d1" },
  { id: "p4", name: "Sara Ahmed", age: 28, gender: "Female", phone: "+1 234 567 8904", email: "sara@email.com", lastVisit: "Dec 5, 2024", condition: "Stable", diagnosis: "Preventive Care", doctorId: "d1" },
  { id: "p5", name: "Omar Khan", age: 52, gender: "Male", phone: "+1 234 567 8905", email: "omar@email.com", lastVisit: "Dec 3, 2024", condition: "Stable", diagnosis: "Post-Surgery", doctorId: "d2" },
  { id: "p6", name: "Layla Mahmoud", age: 40, gender: "Female", phone: "+1 234 567 8906", email: "layla@email.com", lastVisit: "Nov 28, 2024", condition: "Improving", diagnosis: "Coronary Disease", doctorId: "d3" },
  { id: "p7", name: "John Doe", email: "john.doe@example.com", phone: "+1 234 567 0000", doctorId: "d1" },
];

const testRequests: TestRequest[] = [
  { id: "tr1", patientId: "p1", labId: "lab1", testName: "Complete Blood Count", sampleId: "SMP-001234", status: "in_progress", priority: "urgent", requestedAt: "2024-12-07", progress: 75 },
  { id: "tr2", patientId: "p2", labId: "lab1", testName: "Lipid Profile", sampleId: "SMP-001235", status: "in_progress", priority: "urgent", requestedAt: "2024-12-07", progress: 40 },
  { id: "tr3", patientId: "p3", labId: "lab1", testName: "Thyroid Function", sampleId: "SMP-001236", status: "in_progress", priority: "normal", requestedAt: "2024-12-06", progress: 90 },
  { id: "tr4", patientId: "p4", labId: "lab1", testName: "HbA1c", sampleId: "SMP-001237", status: "in_progress", priority: "normal", requestedAt: "2024-12-06", progress: 20 },
  { id: "tr5", patientId: "p5", labId: "lab1", testName: "Liver Function Test", sampleId: "SMP-001238", status: "in_progress", priority: "normal", requestedAt: "2024-12-06", progress: 60 },
  { id: "tr6", patientId: "p6", labId: "lab1", testName: "Kidney Function", sampleId: "SMP-001239", status: "in_progress", priority: "urgent", requestedAt: "2024-12-08", progress: 85 },
  { id: "tr7", patientId: "p7", labId: "lab1", testName: "Complete Blood Count", sampleId: "SMP-001230", status: "completed", priority: "normal", requestedAt: "2024-12-01", completedAt: "2024-12-01" },
  { id: "tr8", patientId: "p7", labId: "lab1", testName: "Lipid Profile", sampleId: "SMP-001231", status: "completed", priority: "normal", requestedAt: "2024-11-28", completedAt: "2024-11-28" },
  { id: "tr9", patientId: "p7", labId: "lab1", testName: "HbA1c Test", sampleId: "SMP-001232", status: "completed", priority: "normal", requestedAt: "2024-11-20", completedAt: "2024-11-20" },
  { id: "tr10", patientId: "p4", labId: "lab1", testName: "Urine Analysis", sampleId: "SMP-001233", status: "completed", priority: "normal", requestedAt: "2024-12-10", completedAt: "2024-12-10" },
  { id: "tr11", patientId: "p1", labId: "lab1", testName: "Blood Sugar", sampleId: "SMP-001220", status: "completed", priority: "normal", requestedAt: "2024-12-09", completedAt: "2024-12-09" },
  { id: "tr12", patientId: "p2", labId: "lab1", testName: "Lipid Profile", sampleId: "SMP-001221", status: "completed", priority: "normal", requestedAt: "2024-12-09", completedAt: "2024-12-09" },
];

const predictions: Prediction[] = [
  { id: "pred1", testRequestId: "tr1", predictedLabel: "Normal", confidence: 0.92, modelVersion: "v2.1.0", explanation: "CBC markers within reference ranges.", createdAt: "2024-12-07T10:00:00Z" },
  { id: "pred2", testRequestId: "tr7", predictedLabel: "Normal", confidence: 0.88, modelVersion: "v2.1.0", explanation: "All parameters within normal limits.", createdAt: "2024-12-01T14:00:00Z" },
];

// In-memory store for mock (so createPatient / triggerPrediction persist in session)
let mockPatients: Patient[] = [...normalizedPatients];
let mockPredictions = [...predictions];

function getPatient(id: string): Patient | undefined {
  return mockPatients.find((p) => p.id === id);
}

function getDoctor(id: string): Doctor | undefined {
  return doctors.find((d) => d.id === id);
}

function getLab(id: string): Lab | undefined {
  return labs.find((l) => l.id === id);
}

function getTestRequest(id: string): TestRequest | undefined {
  return testRequests.find((t) => t.id === id);
}

function getPredictionByTestRequestId(testRequestId: string): Prediction | undefined {
  return mockPredictions.find((p) => p.testRequestId === testRequestId);
}

// --- Public API ---

export async function getDoctors(): Promise<Doctor[]> {
  await delay(100);
  return doctors;
}

export async function getPatients(doctorId?: string): Promise<Patient[]> {
  await delay(100);
  if (doctorId) {
    return mockPatients.filter((p) => p.doctorId === doctorId);
  }
  return [...mockPatients];
}

export async function createPatient(
  input: CreatePatientInput
): Promise<{ data?: Patient; errors?: ApiValidationError[] }> {
  await delay(200);

  const errors: ApiValidationError[] = [];

  if (!input.doctorId || String(input.doctorId).trim() === "") {
    errors.push({ field: "doctorId", message: "Doctor is required. Each patient must have exactly one doctor." });
  }
  if (!input.name?.trim()) {
    errors.push({ field: "name", message: "Name is required." });
  }
  if (!input.email?.trim()) {
    errors.push({ field: "email", message: "Email is required." });
  }
  if (!input.phone?.trim()) {
    errors.push({ field: "phone", message: "Phone is required." });
  }

  if (errors.length > 0) {
    return { errors };
  }

  const doctor = getDoctor(input.doctorId);
  if (!doctor) {
    errors.push({ field: "doctorId", message: "Selected doctor is not valid." });
    return { errors };
  }

  const newPatient: Patient = {
    id: `p${Date.now()}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    doctorId: input.doctorId,
    dateOfBirth: input.dateOfBirth,
    gender: input.gender,
  };
  mockPatients.push(newPatient);
  return { data: newPatient };
}

export async function getTestRequestDetails(id: string): Promise<{
  data?: TestRequestDetailsPayload;
  error?: string;
}> {
  await delay(150);

  const testRequest = getTestRequest(id);
  if (!testRequest) {
    return { error: "Test request not found." };
  }

  const patient = getPatient(testRequest.patientId);
  const lab = getLab(testRequest.labId);
  if (!patient || !lab) {
    return { error: "Related patient or lab not found." };
  }

  const doctor = getDoctor(patient.doctorId);
  const prediction = getPredictionByTestRequestId(id);

  const payload: TestRequestDetailsPayload = {
    testRequest,
    patient,
    lab,
    doctor: doctor ?? undefined,
    prediction: prediction ?? null,
  };
  return { data: payload };
}

export async function triggerPrediction(testRequestId: string): Promise<{
  data?: Prediction;
  error?: string;
}> {
  await delay(800); // Simulate model run

  const existing = getPredictionByTestRequestId(testRequestId);
  if (existing) {
    return { data: existing };
  }

  const testRequest = getTestRequest(testRequestId);
  if (!testRequest) {
    return { error: "Test request not found." };
  }

  const newPrediction: Prediction = {
    id: `pred-${Date.now()}`,
    testRequestId,
    predictedLabel: "Normal",
    confidence: 0.85 + Math.random() * 0.1,
    modelVersion: "v2.1.0",
    explanation: "AI analysis based on available test parameters.",
    createdAt: new Date().toISOString(),
  };
  mockPredictions.push(newPrediction);
  return { data: newPrediction };
}

export async function getTestRequestsForLab(labId?: string): Promise<TestRequest[]> {
  await delay(100);
  if (labId) {
    return testRequests.filter((t) => t.labId === labId);
  }
  return [...testRequests];
}

export async function getTestRequestsForPatient(patientId: string): Promise<TestRequest[]> {
  await delay(100);
  return testRequests.filter((t) => t.patientId === patientId);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
