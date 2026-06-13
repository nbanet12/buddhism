import { publicGetJson } from './apiBase';
import { getJson, postJson, putJson, deleteJson } from './auth';
import { DBOA_LEADERSHIP } from '../data/leadership';

export type LeadershipMemberRow = {
  id: string;
  groupId: string;
  role: string;
  name: string;
  note: string | null;
  sortOrder: number;
};

export type LeadershipGroupRow = {
  id: string;
  groupKey: string;
  title: string;
  source: string | null;
  sortOrder: number;
  members: LeadershipMemberRow[];
};

export type LeadershipPayload = {
  disclaimer: string;
  groups: LeadershipGroupRow[];
};

export const LEADERSHIP_TAB_LABELS: Record<string, string> = {
  legal: '법인 이사회',
  operations: '사무국',
  honorific: '명예 직함',
  affiliates: '산하 단체',
};

export function leadershipTabLabel(group: LeadershipGroupRow): string {
  return LEADERSHIP_TAB_LABELS[group.groupKey] ?? group.title;
}

export function isAffiliateGroup(group: LeadershipGroupRow): boolean {
  return group.groupKey === 'affiliates';
}

export function fallbackLeadershipPayload(): LeadershipPayload {
  const { legalBoard, operations, honorific, affiliates, disclaimer } = DBOA_LEADERSHIP;
  const mk = (groupKey: string, title: string, source: string, sortOrder: number, members: { role: string; name: string; note?: string }[]) => ({
    id: groupKey,
    groupKey,
    title,
    source,
    sortOrder,
    members: members.map((m, i) => ({
      id: `${groupKey}-${i}`,
      groupId: groupKey,
      role: m.role,
      name: m.name,
      note: m.note ?? null,
      sortOrder: i + 1,
    })),
  });

  return {
    disclaimer,
    groups: [
      mk('legal', legalBoard.title, legalBoard.source, 1, legalBoard.members),
      mk('operations', operations.title, operations.source, 2, operations.members),
      mk('honorific', honorific.title, honorific.source, 3, honorific.members),
      mk(
        'affiliates',
        affiliates.title,
        affiliates.source,
        4,
        affiliates.orgs.map((o) => ({ role: o.name, name: o.leader })),
      ),
    ],
  };
}

export async function fetchPublicLeadership(): Promise<LeadershipPayload> {
  return publicGetJson<LeadershipPayload>('/api/public/leadership');
}

export async function adminFetchLeadership(): Promise<LeadershipPayload> {
  return getJson<LeadershipPayload>('/api/admin/leadership');
}

export async function adminUpdateLeadershipDisclaimer(disclaimer: string): Promise<LeadershipPayload> {
  return putJson<LeadershipPayload>('/api/admin/leadership/disclaimer', { disclaimer });
}

export async function adminCreateLeadershipGroup(input: {
  groupKey: string;
  title: string;
  source?: string;
  sortOrder?: number;
}): Promise<LeadershipGroupRow> {
  return postJson<LeadershipGroupRow>('/api/admin/leadership/groups', input);
}

export async function adminUpdateLeadershipGroup(
  id: string,
  input: { title?: string; source?: string; sortOrder?: number },
): Promise<LeadershipGroupRow> {
  return putJson<LeadershipGroupRow>(`/api/admin/leadership/groups/${id}`, input);
}

export async function adminDeleteLeadershipGroup(id: string): Promise<void> {
  await deleteJson(`/api/admin/leadership/groups/${id}`);
}

export async function adminCreateLeadershipMember(
  groupId: string,
  input: { role: string; name: string; note?: string; sortOrder?: number },
): Promise<LeadershipMemberRow> {
  return postJson<LeadershipMemberRow>(`/api/admin/leadership/groups/${groupId}/members`, input);
}

export async function adminUpdateLeadershipMember(
  id: string,
  input: { role: string; name: string; note?: string; sortOrder?: number },
): Promise<LeadershipMemberRow> {
  return putJson<LeadershipMemberRow>(`/api/admin/leadership/members/${id}`, input);
}

export async function adminDeleteLeadershipMember(id: string): Promise<void> {
  await deleteJson(`/api/admin/leadership/members/${id}`);
}
