import { deleteJson, getJson, postJson, putJson } from '../lib/auth';
import { publicGetJson } from '../lib/apiBase';
import type { ScrapedNewsDetail, ScrapedNewsListResult } from '../lib/scraped-news';
import type { BoardPost, CalendarEvent, FooterContent, FoundationContent, MemberGroup, SiteImageOverride, TrainingContent } from './types';
import type { SiteImageId } from '../data/site-images';
import { CMS_CHANGE_EVENT } from './types';

export function notifyCmsChanged(): void {
  window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
}

// ——— Public read ———

export async function fetchPublicNewsPosts(): Promise<BoardPost[]> {
  return publicGetJson<BoardPost[]>('/api/public/news-posts');
}

export async function fetchPublicNewsPost(no: number): Promise<BoardPost> {
  return publicGetJson<BoardPost>(`/api/public/news-posts/${no}`);
}

export async function fetchPublicAdministrationPosts(): Promise<BoardPost[]> {
  return publicGetJson<BoardPost[]>('/api/public/administration-posts');
}

export async function fetchPublicAdministrationPost(no: number): Promise<BoardPost> {
  return publicGetJson<BoardPost>(`/api/public/administration-posts/${no}`);
}

export async function fetchPublicCalendarEvents(): Promise<CalendarEvent[]> {
  return getJson<CalendarEvent[]>('/api/public/calendar-events');
}

export async function fetchPublicFoundation(): Promise<FoundationContent> {
  return getJson<FoundationContent>('/api/public/foundation');
}

export async function fetchPublicSponsors(): Promise<string[]> {
  return getJson<string[]>('/api/public/sponsors');
}

export async function fetchPublicTraining(): Promise<TrainingContent> {
  return publicGetJson<TrainingContent>('/api/public/training');
}

export async function fetchPublicSiteImages(): Promise<Partial<Record<SiteImageId, SiteImageOverride>>> {
  return publicGetJson('/api/public/site-images');
}

export async function fetchPublicFooter(): Promise<FooterContent> {
  return publicGetJson<FooterContent>('/api/public/footer');
}

// ——— Admin: board ———

type BoardCategory = 'news' | 'administration';

export async function adminListPosts(category: BoardCategory): Promise<BoardPost[]> {
  return getJson<BoardPost[]>(`/api/admin/posts?category=${category}`);
}

export async function adminUpsertPost(
  category: BoardCategory,
  input: Partial<BoardPost> & { title: string; body: string },
): Promise<BoardPost> {
  const payload = {
    title: input.title,
    body: input.body,
    author: input.author,
    date: input.date,
    views: input.views,
    pinned: input.pinned,
  };
  const result = input.id
    ? await putJson<BoardPost>(`/api/admin/posts/${input.id}`, payload)
    : await postJson<BoardPost>('/api/admin/posts', { category, ...payload });
  notifyCmsChanged();
  return result;
}

export async function adminDeletePost(id: string): Promise<void> {
  await deleteJson(`/api/admin/posts/${id}`);
  notifyCmsChanged();
}

// ——— Admin: calendar ———

export async function adminListCalendarEvents(): Promise<CalendarEvent[]> {
  return getJson<CalendarEvent[]>('/api/admin/calendar-events');
}

export async function adminUpsertCalendarEvent(
  input: Partial<CalendarEvent> & { date: string; title: string },
): Promise<CalendarEvent> {
  const payload = { date: input.date, title: input.title };
  const result = input.id
    ? await putJson<CalendarEvent>(`/api/admin/calendar-events/${input.id}`, payload)
    : await postJson<CalendarEvent>('/api/admin/calendar-events', payload);
  notifyCmsChanged();
  return result;
}

export async function adminDeleteCalendarEvent(id: string): Promise<void> {
  await deleteJson(`/api/admin/calendar-events/${id}`);
  notifyCmsChanged();
}

// ——— Admin: institutions ———

export async function adminGetFoundation(): Promise<FoundationContent> {
  return getJson<FoundationContent>('/api/admin/cms/foundation');
}

export async function adminSaveFoundation(foundation: FoundationContent): Promise<FoundationContent> {
  const result = await putJson<FoundationContent>('/api/admin/cms/foundation', foundation);
  notifyCmsChanged();
  return result;
}

export async function adminGetSponsors(): Promise<string[]> {
  return getJson<string[]>('/api/admin/cms/sponsors');
}

export async function adminSaveSponsors(sponsors: string[]): Promise<string[]> {
  const result = await putJson<string[]>('/api/admin/cms/sponsors', sponsors);
  notifyCmsChanged();
  return result;
}

// ——— Admin: training ———

export async function adminGetTraining(): Promise<TrainingContent> {
  return getJson<TrainingContent>('/api/admin/cms/training');
}

export async function adminSaveTraining(training: TrainingContent): Promise<TrainingContent> {
  const result = await putJson<TrainingContent>('/api/admin/cms/training', training);
  notifyCmsChanged();
  return result;
}

export async function adminFetchSiteImages(): Promise<Partial<Record<SiteImageId, SiteImageOverride>>> {
  return getJson('/api/admin/cms/site-images');
}

export async function adminSaveSiteImages(
  images: Partial<Record<SiteImageId, SiteImageOverride>>,
): Promise<Partial<Record<SiteImageId, SiteImageOverride>>> {
  const result = await putJson<Partial<Record<SiteImageId, SiteImageOverride>>>('/api/admin/cms/site-images', images);
  notifyCmsChanged();
  return result;
}

export async function adminGetFooter(): Promise<FooterContent> {
  return getJson<FooterContent>('/api/admin/cms/footer');
}

export async function adminSaveFooter(footer: FooterContent): Promise<FooterContent> {
  const result = await putJson<FooterContent>('/api/admin/cms/footer', footer);
  notifyCmsChanged();
  return result;
}

// ——— Admin: member organizations ———

type MemberOrgDto = {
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

function mapMemberOrg(row: MemberOrgDto): MemberGroup {
  return {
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
  };
}

export async function adminListMemberOrganizations(): Promise<MemberGroup[]> {
  const rows = await getJson<MemberOrgDto[]>('/api/admin/member-organizations');
  return rows.map(mapMemberOrg);
}

export async function adminUpsertMemberOrganization(
  input: Partial<MemberGroup> & { branch: string; name: string; representative: string; address: string },
): Promise<MemberGroup> {
  const payload = {
    orgNo: input.orgNo,
    branch: input.branch,
    name: input.name,
    representative: input.representative,
    address: input.address,
    dharmaName: input.dharmaName,
    legalName: input.legalName,
    title: input.title,
    phone: input.phone,
    activities: input.activities,
  };
  const result = input.id
    ? await putJson<MemberOrgDto>(`/api/admin/member-organizations/${input.id}`, payload)
    : await postJson<MemberOrgDto>('/api/admin/member-organizations', payload);
  notifyCmsChanged();
  return mapMemberOrg(result);
}

export async function adminDeleteMemberOrganization(id: string): Promise<void> {
  await deleteJson(`/api/admin/member-organizations/${id}`);
  notifyCmsChanged();
}

// ——— Admin: press articles (Supabase) ———

export type PressArticleInput = {
  title: string;
  subheading?: string;
  description?: string;
  authorName?: string;
  publishedAt?: string;
  thumbnailUrl?: string;
  bodyHtml?: string;
};

export async function adminListPressArticles(page = 1, size = 30, q?: string): Promise<ScrapedNewsListResult> {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (q?.trim()) params.set('search', q.trim());
  return getJson<ScrapedNewsListResult>(`/api/admin/press-articles?${params}`);
}

export async function adminGetPressArticle(id: string): Promise<ScrapedNewsDetail> {
  return getJson<ScrapedNewsDetail>(`/api/admin/press-articles/${id}`);
}

export async function adminCreatePressArticle(input: PressArticleInput): Promise<ScrapedNewsDetail> {
  return postJson<ScrapedNewsDetail>('/api/admin/press-articles', input);
}

export async function adminUpdatePressArticle(id: string, input: PressArticleInput): Promise<ScrapedNewsDetail> {
  return putJson<ScrapedNewsDetail>(`/api/admin/press-articles/${id}`, input);
}

export async function adminDeletePressArticle(id: string): Promise<void> {
  await deleteJson(`/api/admin/press-articles/${id}`);
}
