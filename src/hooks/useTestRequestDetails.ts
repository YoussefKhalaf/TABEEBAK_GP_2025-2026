import { useState, useEffect, useCallback } from "react";
import { getTestRequestDetails, triggerPrediction } from "@/api/client";
import type { TestRequestDetailsPayload, Prediction } from "@/types";

export interface UseTestRequestDetailsResult {
  data: TestRequestDetailsPayload | null;
  loading: boolean;
  error: string | null;
  predictionLoading: boolean;
  refetch: () => Promise<void>;
  generatePrediction: () => Promise<Prediction | null>;
}

export function useTestRequestDetails(testRequestId: string | undefined): UseTestRequestDetailsResult {
  const [data, setData] = useState<TestRequestDetailsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [predictionLoading, setPredictionLoading] = useState(false);

  const fetchDetails = useCallback(async () => {
    if (!testRequestId) {
      setLoading(false);
      setError("No test request ID");
      return;
    }
    setLoading(true);
    setError(null);
    const result = await getTestRequestDetails(testRequestId);
    if (result.error) {
      setError(result.error);
      setData(null);
    } else if (result.data) {
      setData(result.data);
    }
    setLoading(false);
  }, [testRequestId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const generatePrediction = useCallback(async (): Promise<Prediction | null> => {
    if (!testRequestId) return null;
    setPredictionLoading(true);
    const result = await triggerPrediction(testRequestId);
    setPredictionLoading(false);
    if (result.error || !result.data) return null;
    setData((prev) =>
      prev ? { ...prev, prediction: result.data ?? null } : null
    );
    return result.data ?? null;
  }, [testRequestId]);

  return {
    data,
    loading,
    error,
    predictionLoading,
    refetch: fetchDetails,
    generatePrediction,
  };
}
