import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  Calendar,
  FileText,
  FlaskConical,
  User,
  Heart,
  Pill,
  Home,
  Settings,
  HelpCircle,
  Download,
  Eye,
} from "lucide-react";

const navItems = [
  { title: "Dashboard", url: "/patient/dashboard", icon: Home },
  { title: "Appointments", url: "/patient/appointments", icon: Calendar },
  { title: "Lab Results", url: "/patient/lab-results", icon: FlaskConical },
  { title: "Medical Records", url: "/patient/records", icon: FileText },
  { title: "Prescriptions", url: "/patient/prescriptions", icon: Pill },
  { title: "Health Tips", url: "/patient/tips", icon: Heart },
  { title: "Settings", url: "/patient/settings", icon: Settings },
  { title: "Help", url: "/patient/help", icon: HelpCircle },
];

const labResults = [
  { id: "tr7", name: "Complete Blood Count (CBC)", date: "Dec 1, 2024", status: "normal", doctor: "Dr. Sarah Johnson", lab: "MedLab Diagnostics", values: [{ name: "Hemoglobin", value: "14.5 g/dL", status: "normal", range: "13.5-17.5" }, { name: "WBC", value: "7,500 /μL", status: "normal", range: "4,500-11,000" }, { name: "Platelets", value: "250,000 /μL", status: "normal", range: "150,000-400,000" }] },
  { id: "tr8", name: "Lipid Profile", date: "Nov 28, 2024", status: "attention", doctor: "Dr. Sarah Johnson", lab: "MedLab Diagnostics", values: [{ name: "Total Cholesterol", value: "220 mg/dL", status: "high", range: "<200" }, { name: "LDL", value: "145 mg/dL", status: "high", range: "<100" }, { name: "HDL", value: "45 mg/dL", status: "low", range: ">40" }, { name: "Triglycerides", value: "160 mg/dL", status: "normal", range: "<150" }] },
  { id: "tr9", name: "HbA1c Test", date: "Nov 20, 2024", status: "normal", doctor: "Dr. Michael Chen", lab: "City Lab Center", values: [{ name: "HbA1c", value: "5.4%", status: "normal", range: "<5.7%" }] },
  { id: "tr3", name: "Thyroid Function Test", date: "Nov 15, 2024", status: "normal", doctor: "Dr. Emily Williams", lab: "MedLab Diagnostics", values: [{ name: "TSH", value: "2.5 mIU/L", status: "normal", range: "0.4-4.0" }, { name: "T4", value: "8.2 μg/dL", status: "normal", range: "4.5-12.0" }] },
];

const PatientLabResults = () => {
  const navigate = useNavigate();
  const [user] = useState({ name: "John Doe" });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal":
        return "bg-green-100 text-green-700";
      case "attention":
      case "high":
        return "bg-yellow-100 text-yellow-700";
      case "low":
        return "bg-blue-100 text-blue-700";
      case "critical":
        return "bg-red-100 text-red-700";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <DashboardLayout
      userRole="patient"
      userName={user.name}
      navItems={navItems}
      userIcon={User}
    >
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Lab Results</h1>
        <p className="text-muted-foreground">
          View and download your laboratory test results
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {labResults.map((result) => (
            <Card
              key={result.id}
              className="cursor-pointer transition-all hover:border-primary/50"
              onClick={() => navigate(`/test-request/${result.id}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        result.status === "normal"
                          ? "bg-green-100 text-green-600"
                          : "bg-yellow-100 text-yellow-600"
                      }`}
                    >
                      <FlaskConical className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{result.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {result.date} • {result.lab}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Ordered by: {result.doctor}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={getStatusColor(result.status)}>
                      {result.status === "normal" ? "All Normal" : "Needs Attention"}
                    </Badge>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate(`/test-request/${result.id}`); }}>
                        <Eye className="h-4 w-4" />
                        Details
                      </Button>
                      <Button size="sm" variant="ghost" onClick={(e) => e.stopPropagation()}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-6">
          <Card className="bg-muted/30">
            <CardContent className="p-8 text-center">
              <FlaskConical className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Click a test result to open Test Request details (patient–lab request, prediction, and full data).
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PatientLabResults;
