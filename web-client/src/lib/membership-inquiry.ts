import { apiUrl } from './apiBase';

export type MembershipInquiryInput = {
  organizationName: string;
  representativeName: string;
  dharmaName?: string;
  phone: string;
  email?: string;
  branch?: string;
  address?: string;
  message?: string;
};

export type MembershipInquiryResult = {
  id: string;
  createdAt: string;
};

export async function submitMembershipInquiry(input: MembershipInquiryInput): Promise<MembershipInquiryResult> {
  const res = await fetch(apiUrl('/api/public/membership-inquiries'), {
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
  return JSON.parse(text) as MembershipInquiryResult;
}

export type MembershipInquiryRow = {
  id: string;
  organizationName: string;
  representativeName: string;
  dharmaName: string | null;
  phone: string;
  email: string | null;
  branch: string | null;
  address: string | null;
  message: string | null;
  createdAt: string;
};
