import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { getPatients, getDoctors, createPatient } from "@/api/client";
import type { Patient, Doctor } from "@/types";
import {
  Calendar,
  Users,
  Clock,
  Stethoscope,
  Home,
  Settings,
  HelpCircle,
  MessageSquare,
  Search,
  Phone,
  Mail,
  ChevronRight,
  UserPlus,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

const navItems = [
  { title: "Dashboard", url: "/doctor/dashboard", icon: Home },
  { title: "Appointments", url: "/doctor/appointments", icon: Calendar },
  { title: "Patients", url: "/doctor/patients", icon: Users },
  { title: "Schedule", url: "/doctor/schedule", icon: Clock },
  { title: "Settings", url: "/doctor/settings", icon: Settings },
  { title: "Help", url: "/doctor/help", icon: HelpCircle },
];

const CURRENT_DOCTOR_ID = "d1";

const DoctorPatients = () => {
  const [doctor] = useState({ id: CURRENT_DOCTOR_ID, name: "Dr. Sarah Johnson", specialty: "Cardiologist" });
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", email: "", phone: "", doctorId: CURRENT_DOCTOR_ID });
  const [addErrors, setAddErrors] = useState<string[]>([]);
  const [addSubmitting, setAddSubmitting] = useState(false);

  useEffect(() => {
    getPatients(CURRENT_DOCTOR_ID).then((data) => {
      setPatients(data);
      setLoading(false);
    });
    getDoctors().then(setDoctors);
  }, []);

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case "Stable": return "bg-green-100 text-green-700";
      case "Improving": return "bg-blue-100 text-blue-700";
      case "Critical": return "bg-red-100 text-red-700";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddErrors([]);
    if (!addForm.doctorId || addForm.doctorId.trim() === "") {
      setAddErrors(["Doctor is required. Each patient must have exactly one doctor."]);
      return;
    }
    setAddSubmitting(true);
    const result = await createPatient({
      name: addForm.name.trim(),
      email: addForm.email.trim(),
      phone: addForm.phone.trim(),
      doctorId: addForm.doctorId,
    });
    setAddSubmitting(false);
    if (result.errors && result.errors.length > 0) {
      setAddErrors(result.errors.map((err) => err.message));
      toast.error("Validation failed. Please fix the form.");
      return;
    }
    if (result.data) {
      setPatients((prev) => [...prev, result.data!]);
      setAddForm({ name: "", email: "", phone: "", doctorId: CURRENT_DOCTOR_ID });
      setAddOpen(false);
      toast.success("Patient added successfully.");
    }
  };

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout
      userRole="doctor"
      userName={doctor.name}
      userSubtitle={doctor.specialty}
      navItems={navItems}
      userIcon={Stethoscope}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">My Patients</h1>
          <p className="text-muted-foreground">View and manage your patient records (each patient has exactly one doctor)</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Patient
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Patient</DialogTitle>
              <DialogDescription>
                Each patient must have exactly one doctor. Doctor is required.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddPatient} className="space-y-4">
              {addErrors.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <ul className="list-disc pl-4">
                      {addErrors.map((msg, i) => (
                        <li key={i}>{msg}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="add-doctorId">Doctor (required)</Label>
                <Select
                  value={addForm.doctorId}
                  onValueChange={(v) => setAddForm((f) => ({ ...f, doctorId: v }))}
                >
                  <SelectTrigger id="add-doctorId">
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name} – {d.specialty}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Each patient must have exactly one doctor.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-name">Name</Label>
                <Input
                  id="add-name"
                  value={addForm.name}
                  onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Full name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-email">Email</Label>
                <Input
                  id="add-email"
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="email@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-phone">Phone</Label>
                <Input
                  id="add-phone"
                  value={addForm.phone}
                  onChange={(e) => setAddForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+1 234 567 890"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={addSubmitting}>
                {addSubmitting ? "Saving..." : "Save Patient"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search patients..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="text-muted-foreground">Loading patients...</p>
          ) : (
            <div className="space-y-3">
              {filteredPatients.map((patient) => (
                <Card
                  key={patient.id}
                  className={`cursor-pointer hover:border-primary/50 transition-colors ${
                    selectedPatient?.id === patient.id ? "border-primary" : ""
                  }`}
                  onClick={() => setSelectedPatient(patient)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary">{getInitials(patient.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{patient.name}</h3>
                          {patient.age != null && (
                            <span className="text-sm text-muted-foreground">
                              {patient.age} yrs{patient.gender ? `, ${patient.gender}` : ""}
                            </span>
                          )}
                        </div>
                        {patient.diagnosis && <p className="text-sm text-muted-foreground">{patient.diagnosis}</p>}
                        {patient.lastVisit && <p className="text-xs text-muted-foreground mt-1">Last visit: {patient.lastVisit}</p>}
                      </div>
                      {patient.condition && (
                        <Badge className={getConditionColor(patient.condition)}>{patient.condition}</Badge>
                      )}
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          {selectedPatient ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="bg-primary/10 text-primary text-xl">
                      {getInitials(selectedPatient.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>{selectedPatient.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {selectedPatient.age != null && `${selectedPatient.age} years`}
                      {selectedPatient.gender && `, ${selectedPatient.gender}`}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedPatient.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedPatient.email}</span>
                  </div>
                </div>

                <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                  {selectedPatient.diagnosis && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Diagnosis</span>
                      <span className="font-medium">{selectedPatient.diagnosis}</span>
                    </div>
                  )}
                  {selectedPatient.condition && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Condition</span>
                      <Badge className={getConditionColor(selectedPatient.condition)}>
                        {selectedPatient.condition}
                      </Badge>
                    </div>
                  )}
                  {selectedPatient.lastVisit && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Last Visit</span>
                      <span className="font-medium">{selectedPatient.lastVisit}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Button className="w-full">View Full Record</Button>
                  <Button variant="outline" className="w-full">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Appointment
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-muted/30">
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Select a patient to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorPatients;
