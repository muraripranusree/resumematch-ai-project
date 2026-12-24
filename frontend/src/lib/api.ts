import type { AnalysisResult } from '../types';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api';

export async function analyzeResumeRequest(
  file: File,
  jobDescription: string
): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('job_description', jobDescription);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      'Unable to reach the analysis server. Please ensure the FastAPI backend is running on http://127.0.0.1:8001.'
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON error body
  }

  if (!response.ok) {
    const detail =
      payload && typeof payload === 'object' && 'detail' in payload
        ? String((payload as { detail: unknown }).detail)
        : `Analysis failed (HTTP ${response.status}).`;
    throw new Error(detail);
  }

  return payload as AnalysisResult;
}
