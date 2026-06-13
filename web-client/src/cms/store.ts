import { createSeedSnapshot } from './seed';
import type {
  BoardPost,
  CalendarEvent,
  CmsSnapshot,
  FoundationContent,
  MemberGroup,
  SiteImageOverride,
  TrainingContent,
} from './types';
import { CMS_CHANGE_EVENT, CMS_STORAGE_KEY } from './types';
import type { SiteImageId } from '../data/site-images';

type Listener = () => void;

let cache: CmsSnapshot | null = null;
const listeners = new Set<Listener>();

function notify() {
  window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
  listeners.forEach((fn) => fn());
}

function persist(snapshot: CmsSnapshot) {
  cache = snapshot;
  localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(snapshot));
  notify();
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot(): CmsSnapshot {
  if (cache) return cache;
  const raw = localStorage.getItem(CMS_STORAGE_KEY);
  if (raw) {
    try {
      cache = JSON.parse(raw) as CmsSnapshot;
      return cache;
    } catch {
      /* fall through */
    }
  }
  cache = createSeedSnapshot();
  localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cache));
  return cache;
}

export function resetSnapshot(): void {
  persist(createSeedSnapshot());
}

function nextPostNo(posts: BoardPost[]): number {
  return posts.length === 0 ? 1 : Math.max(...posts.map((p) => p.no)) + 1;
}

function renumberPosts(posts: BoardPost[]): BoardPost[] {
  return [...posts]
    .sort((a, b) => b.no - a.no)
    .map((p, i) => ({ ...p, no: posts.length - i }));
}

// ——— News ———
export function listNewsPosts(): BoardPost[] {
  return [...getSnapshot().newsPosts].sort((a, b) => b.no - a.no);
}

export function getNewsPost(no: number): BoardPost | undefined {
  return getSnapshot().newsPosts.find((p) => p.no === no);
}

export function upsertNewsPost(input: Partial<BoardPost> & { title: string; body: string }): BoardPost {
  const snap = getSnapshot();
  if (input.id) {
    const idx = snap.newsPosts.findIndex((p) => p.id === input.id);
    if (idx >= 0) {
      const updated = { ...snap.newsPosts[idx], ...input };
      snap.newsPosts[idx] = updated;
      persist({ ...snap });
      return updated;
    }
  }
  const post: BoardPost = {
    id: crypto.randomUUID(),
    no: nextPostNo(snap.newsPosts),
    title: input.title,
    author: input.author ?? '관리자',
    date: input.date ?? new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    views: input.views ?? 0,
    body: input.body,
    pinned: input.pinned,
  };
  persist({ ...snap, newsPosts: [post, ...snap.newsPosts] });
  return post;
}

export function deleteNewsPost(id: string): void {
  const snap = getSnapshot();
  const next = renumberPosts(snap.newsPosts.filter((p) => p.id !== id));
  persist({ ...snap, newsPosts: next });
}

// ——— Administration ———
export function listAdministrationPosts(): BoardPost[] {
  return [...getSnapshot().administrationPosts].sort((a, b) => b.no - a.no);
}

export function getAdministrationPost(no: number): BoardPost | undefined {
  return getSnapshot().administrationPosts.find((p) => p.no === no);
}

export function upsertAdministrationPost(input: Partial<BoardPost> & { title: string; body: string }): BoardPost {
  const snap = getSnapshot();
  if (input.id) {
    const idx = snap.administrationPosts.findIndex((p) => p.id === input.id);
    if (idx >= 0) {
      const updated = { ...snap.administrationPosts[idx], ...input };
      snap.administrationPosts[idx] = updated;
      persist({ ...snap });
      return updated;
    }
  }
  const post: BoardPost = {
    id: crypto.randomUUID(),
    no: nextPostNo(snap.administrationPosts),
    title: input.title,
    author: input.author ?? '관리자',
    date: input.date ?? new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    views: input.views ?? 0,
    body: input.body,
  };
  persist({ ...snap, administrationPosts: [post, ...snap.administrationPosts] });
  return post;
}

export function deleteAdministrationPost(id: string): void {
  const snap = getSnapshot();
  const next = renumberPosts(snap.administrationPosts.filter((p) => p.id !== id));
  persist({ ...snap, administrationPosts: next });
}

// ——— Calendar ———
export function listCalendarEvents(): CalendarEvent[] {
  return [...getSnapshot().calendarEvents];
}

export function upsertCalendarEvent(input: Partial<CalendarEvent> & { date: string; title: string }): CalendarEvent {
  const snap = getSnapshot();
  if (input.id) {
    const idx = snap.calendarEvents.findIndex((e) => e.id === input.id);
    if (idx >= 0) {
      const updated = { ...snap.calendarEvents[idx], ...input };
      snap.calendarEvents[idx] = updated;
      persist({ ...snap });
      return updated;
    }
  }
  const event: CalendarEvent = { id: crypto.randomUUID(), date: input.date, title: input.title };
  persist({ ...snap, calendarEvents: [...snap.calendarEvents, event] });
  return event;
}

export function deleteCalendarEvent(id: string): void {
  const snap = getSnapshot();
  persist({ ...snap, calendarEvents: snap.calendarEvents.filter((e) => e.id !== id) });
}

// ——— Members ———
export function listMemberGroups(): MemberGroup[] {
  return [...getSnapshot().memberGroups];
}

export function upsertMemberGroup(input: Partial<MemberGroup> & { branch: string; name: string; representative: string; address: string }): MemberGroup {
  const snap = getSnapshot();
  if (input.id) {
    const idx = snap.memberGroups.findIndex((m) => m.id === input.id);
    if (idx >= 0) {
      const updated = { ...snap.memberGroups[idx], ...input };
      snap.memberGroups[idx] = updated;
      persist({ ...snap });
      return updated;
    }
  }
  const member: MemberGroup = {
    id: crypto.randomUUID(),
    branch: input.branch,
    name: input.name,
    representative: input.representative,
    address: input.address,
    phone: input.phone,
    activities: input.activities,
  };
  persist({ ...snap, memberGroups: [...snap.memberGroups, member] });
  return member;
}

export function deleteMemberGroup(id: string): void {
  const snap = getSnapshot();
  persist({ ...snap, memberGroups: snap.memberGroups.filter((m) => m.id !== id) });
}

// ——— Institutions ———
export function getFoundation(): FoundationContent {
  return getSnapshot().foundation;
}

export function updateFoundation(foundation: FoundationContent): void {
  const snap = getSnapshot();
  persist({ ...snap, foundation });
}

export function listSponsors(): string[] {
  return [...getSnapshot().sponsors];
}

export function updateSponsors(sponsors: string[]): void {
  const snap = getSnapshot();
  persist({ ...snap, sponsors });
}

// ——— Training ———
export function getTraining(): TrainingContent {
  return getSnapshot().training;
}

export function updateTraining(training: TrainingContent): void {
  const snap = getSnapshot();
  persist({ ...snap, training });
}

// ——— Site Images ———
export function getSiteImageOverride(id: SiteImageId): SiteImageOverride | undefined {
  return getSnapshot().siteImages[id];
}

export function updateSiteImage(id: SiteImageId, override: SiteImageOverride): void {
  const snap = getSnapshot();
  persist({ ...snap, siteImages: { ...snap.siteImages, [id]: override } });
}

export function clearSiteImage(id: SiteImageId): void {
  const snap = getSnapshot();
  const next = { ...snap.siteImages };
  delete next[id];
  persist({ ...snap, siteImages: next });
}

export function setSiteImages(overrides: Partial<Record<SiteImageId, SiteImageOverride>>): void {
  const snap = getSnapshot();
  persist({ ...snap, siteImages: { ...overrides } });
}

export function mergeSiteImagesFromServer(remote: Partial<Record<SiteImageId, SiteImageOverride>>): void {
  if (!remote || Object.keys(remote).length === 0) return;
  const snap = getSnapshot();
  persist({ ...snap, siteImages: { ...snap.siteImages, ...remote } });
}

export function listSiteImageOverrides(): Partial<Record<SiteImageId, SiteImageOverride>> {
  return { ...getSnapshot().siteImages };
}
