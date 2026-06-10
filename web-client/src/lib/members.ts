import { apiUrl } from './apiBase';
import type { MemberGroup } from '../cms/types';

type MemberOrganizationDto = {
  id: string;
  orgNo: number;
  branch: string;
  name: string;
  representative: string;
  address: string;
  dharmaName?: string | null;
  legalName?: string | null;
  title?: string | null;
  phone?: string | null;
  activities?: string | null;
};

export async function fetchMemberOrganizations(): Promise<MemberGroup[]> {
  const res = await fetch(apiUrl('/api/public/member-organizations'));
  if (!res.ok) {
    throw new Error(`회원단체 목록을 불러오지 못했습니다. (${res.status})`);
  }
  const rows = (await res.json()) as MemberOrganizationDto[];
  return rows.map((row) => ({
    id: row.id,
    orgNo: row.orgNo,
    branch: row.branch,
    name: row.name,
    representative: row.representative,
    address: row.address,
    dharmaName: row.dharmaName ?? undefined,
    legalName: row.legalName ?? undefined,
    title: row.title ?? undefined,
    phone: row.phone ?? undefined,
    activities: row.activities ?? undefined,
  }));
}
