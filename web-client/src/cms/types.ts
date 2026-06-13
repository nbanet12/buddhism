import type { SiteImageId } from '../data/site-images';

export type BoardPost = {
  id: string;
  no: number;
  title: string;
  author: string;
  date: string;
  views: number;
  body: string;
  pinned?: boolean;
};

export type CalendarEvent = {
  id: string;
  date: string;
  title: string;
};

export type MemberGroup = {
  id: string;
  orgNo?: number;
  branch: string;
  name: string;
  representative: string;
  address: string;
  dharmaName?: string;
  legalName?: string;
  title?: string;
  phone?: string;
  activities?: string;
};

export type FoundationField = { label: string; value: string };

export type FoundationContent = {
  introParagraphs: string[];
  programTitle: string;
  programBody: string;
  fields: FoundationField[];
};

export type TrainingActivityCard = {
  id: string;
  title: string;
  imageUrl: string;
  /** 빌드 시 번들 이미지 키 (`act-1` …) */
  imageKey?: string;
  excerpt: string;
};

export type TrainingContent = {
  version?: number;
  hero: { title: string; lead: string };
  intro: { title: string; body: string };
  courseVenue: string;
  courses: Array<{ title: string; date: string; period: string }>;
  goals: string[];
  valueStreams: Array<{ title: string; body: string }>;
  activityCards: TrainingActivityCard[];
  programs: {
    title: string;
    lead: string;
    items: Array<{ title: string; body: string }>;
  };
  affiliatedOrgs: {
    title: string;
    lead: string;
    items: Array<{ name: string; body: string }>;
  };
  certificates: Array<{ name: string; imageId: SiteImageId }>;
  certificatesIntro: string;
  cta: { title: string; body: string };
};

export type SiteImageOverride = {
  alt: string;
  src?: string;
};

export type FooterLink = {
  label: string;
  path: string | null;
};

export type FooterContent = {
  nameEn: string;
  nameLine1: string;
  nameLine2: string;
  address: string;
  phone: string;
  email: string;
  registration: string;
  foundedYear: string;
  legalStatus: string;
  abbr: string;
  links: FooterLink[];
};

export type CmsSnapshot = {
  version: 1;
  newsPosts: BoardPost[];
  administrationPosts: BoardPost[];
  calendarEvents: CalendarEvent[];
  memberGroups: MemberGroup[];
  foundation: FoundationContent;
  sponsors: string[];
  training: TrainingContent;
  siteImages: Partial<Record<SiteImageId, SiteImageOverride>>;
};

export const CMS_STORAGE_KEY = 'interactive.cms.v1';
export const CMS_CHANGE_EVENT = 'interactive-cms-change';
