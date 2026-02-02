import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTestRequestDetails } from "@/hooks/useTestRequestDetails";
import {
  ArrowLeft,
  FlaskConical,
  User,
  Building2,
  Stethoscope,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";

const TestRequestDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    data,
    loading,
    error,
    predictionLoading,
    generatePrediction,
  } = useTestRequestDetails(id);

  const handleGeneratePrediction = async () => {
    await generatePrediction();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="max-w-3xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background p-6">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error ?? "Test request not found."}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const { testRequest, patient, lab, doctor, prediction } = data;
  const statusColor =
    testRequest.status === "completed" || testRequest.status === "delivered"
      ? "bg-green-100 text-green-700"
      : testRequest.status === "in_progress"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-muted text-muted-foreground";

  return (
    <div className="min-h-screen bg-background p-6">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold">Test Request: {testRequest.testName}</h1>
          <Badge className={statusColor}>{testRequest.status}</Badge>
          {testRequest.priority === "urgent" && (
            <Badge variant="destructive">Urgent</Badge>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FlaskConical className="h-5 w-5" />
              Test Request
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sample ID</span>
              <span className="font-medium">{testRequest.sampleId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Requested</span>
              <span className="font-medium">{testRequest.requestedAt}</span>
            </div>
            {testRequest.completedAt && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Completed</span>
                <span className="font-medium">{testRequest.completedAt}</span>
              </div>
            )}
            {testRequest.progress != null && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{testRequest.progress}%</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5" />
              Patient
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{patient.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium">{patient.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Phone</span>
              <span className="font-medium">{patient.phone}</span>
            </div>
            {patient.diagnosis && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Diagnosis</span>
                <span className="font-medium">{patient.diagnosis}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Lab
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{lab.name}</span>
            </div>
            {lab.certification && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Certification</span>
                <span className="font-medium">{lab.certification}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {doctor && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Assigned Doctor
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{doctor.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Specialty</span>
                <span className="font-medium">{doctor.specialty}</span>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Prediction
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {predictionLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Generating prediction...</span>
              </div>
            ) : prediction ? (
              <>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block">Predicted result</span>
                    <span className="font-semibold text-lg">{prediction.predictedLabel}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Confidence</span>
                    <span className="font-semibold">
                      {(prediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Model version</span>
                    <span className="font-medium">{prediction.modelVersion}</span>
                  </div>
                </div>
                {prediction.explanation && (
                  <div className="pt-2 border-t">
                    <span className="text-muted-foreground text-sm block mb-1">
                      Explanation
                    </span>
                    <p className="text-sm">{prediction.explanation}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  No prediction available yet for this test request.
                </p>
                <Button
                  onClick={handleGeneratePrediction}
                  disabled={predictionLoading}
                >
                  {predictionLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate prediction
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestRequestDetailsPage;
