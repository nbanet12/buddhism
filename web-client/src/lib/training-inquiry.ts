import { apiUrl } from './apiBase';

export type TrainingInquiryInput = {
  applicantName: string;
  phone: string;
  email?: string;
  courseTitle?: string;
  message?: string;
};

export type TrainingInquiryResult = {
  id: string;
  createdAt: string;
};

export async function submitTrainingInquiry(input: TrainingInquiryInput): Promise<TrainingInquiryResult> {
  const res = await fetch(apiUrl('/api/public/training-inquiries'), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(input),
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    if (text.trim().startsWith('{')) {
      try {
        const j = JSON.parse(text) as { message?: string };
        if (j.message) msg = j.message;
      } catch {
        /* ignore */
      }
    } else if (text.trim()) {
      msg = text.trim();
    }
    throw new Error(msg);
  }
  return JSON.parse(text) as TrainingInquiryResult;
}

export type TrainingInquiryRow = {
  id: string;
  applicantName: string;
  phone: string;
  email: string | null;
  courseTitle: string | null;
  message: string | null;
  createdAt: string;
};
