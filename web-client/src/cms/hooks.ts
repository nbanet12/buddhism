import { useEffect, useState } from 'react';
import { useSyncExternalStore } from 'react';
import { fetchMemberOrganizations } from '../lib/members';
import * as cmsApi from './api';
import { calendarEventsToMap } from './seed';
import * as store from './store';
import { DEFAULT_FOOTER } from '../data/footer';
import { TRAINING_CONTENT } from '../data/training';
import { resolveSiteImageEntry } from '../data/site-images';
import { CMS_CHANGE_EVENT, type BoardPost, type CalendarEvent, type FoundationContent, type MemberGroup, type TrainingContent } from './types';

export function normalizeTraining(data: TrainingContent | null | undefined): TrainingContent {
  if (data?.version && data.version >= 2 && data.hero?.title) {
    return data;
  }
  return TRAINING_CONTENT;
}

function subscribeCms(onChange: () => void) {
  const off = store.subscribe(onChange);
  const onEvent = () => onChange();
  window.addEventListener(CMS_CHANGE_EVENT, onEvent);
  return () => {
    off();
    window.removeEventListener(CMS_CHANGE_EVENT, onEvent);
  };
}

function useCmsVersion(): number {
  return useSyncExternalStore(subscribeCms, () => {
    const snap = store.getSnapshot();
    return (
      snap.newsPosts.length +
      snap.calendarEvents.length +
      snap.memberGroups.length +
      Object.keys(snap.siteImages).length
    );
  });
}

function useServerList<T>(fetcher: () => Promise<T[]>, fallback: () => T[]): T[] {
  const version = useCmsVersion();
  const [serverRows, setServerRows] = useState<T[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((rows) => {
        if (!cancelled) setServerRows(rows);
      })
      .catch(() => {
        if (!cancelled) setServerRows(null);
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  return serverRows ?? fallback();
}

function useServerItem<T>(fetcher: () => Promise<T>, fallback: () => T | undefined, key: number): T | undefined {
  const version = useCmsVersion();
  const [item, setItem] = useState<T | null>(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setOk(false);
    fetcher()
      .then((row) => {
        if (!cancelled) {
          setItem(row);
          setOk(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setItem(null);
          setOk(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [version, key]);

  if (ok && item) return item;
  return fallback();
}

function useServerJson<T>(fetcher: () => Promise<T>, fallback: () => T): T {
  const version = useCmsVersion();
  const [value, setValue] = useState<T | null>(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setOk(false);
    fetcher()
      .then((row) => {
        if (!cancelled) {
          setValue(row);
          setOk(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setValue(null);
          setOk(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  if (ok && value !== null) return value;
  return fallback();
}

export function useNewsPosts() {
  return useServerList<BoardPost>(cmsApi.fetchPublicNewsPosts, store.listNewsPosts);
}

export function useNewsPost(no: number) {
  return useServerItem(
    () => cmsApi.fetchPublicNewsPost(no),
    () => store.getNewsPost(no),
    no,
  );
}

export function useAdministrationPosts() {
  return useServerList<BoardPost>(cmsApi.fetchPublicAdministrationPosts, store.listAdministrationPosts);
}

export function useAdministrationPost(no: number) {
  return useServerItem(
    () => cmsApi.fetchPublicAdministrationPost(no),
    () => store.getAdministrationPost(no),
    no,
  );
}

export function useCalendarEventMap() {
  const events = useServerList<CalendarEvent>(cmsApi.fetchPublicCalendarEvents, store.listCalendarEvents);
  return calendarEventsToMap(events);
}

export function useMemberGroups() {
  const version = useCmsVersion();
  const cmsMembers = store.listMemberGroups();
  const [apiMembers, setApiMembers] = useState<MemberGroup[] | null>(null);
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMemberOrganizations()
      .then((rows) => {
        if (!cancelled) {
          setApiMembers(rows);
          setApiReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiMembers(null);
          setApiReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  if (apiReady && apiMembers && apiMembers.length > 0) return apiMembers;
  return cmsMembers;
}

export function useFoundation() {
  return useServerJson<FoundationContent>(cmsApi.fetchPublicFoundation, store.getFoundation);
}

export function useSponsors() {
  return useServerJson<string[]>(cmsApi.fetchPublicSponsors, store.listSponsors);
}

export function useTraining(): TrainingContent {
  const raw = useServerJson<TrainingContent>(cmsApi.fetchPublicTraining, () => normalizeTraining(store.getTraining()));
  return normalizeTraining(raw);
}

export function useFooter() {
  return useServerJson(cmsApi.fetchPublicFooter, () => DEFAULT_FOOTER);
}

export function useSiteImageOverride(id: import('../data/site-images').SiteImageId) {
  useCmsVersion();
  return store.getSiteImageOverride(id);
}

export function useSiteImageResolved(id: import('../data/site-images').SiteImageId) {
  useCmsVersion();
  const overrides = store.listSiteImageOverrides();
  return resolveSiteImageEntry(id, overrides);
}

export function useSiteImagesHydration() {
  useEffect(() => {
    let cancelled = false;
    cmsApi.fetchPublicSiteImages()
      .then((remote) => {
        if (!cancelled) store.mergeSiteImagesFromServer(remote);
      })
      .catch(() => {
        /* 로컬 CMS·기본값 사용 */
      });
    return () => {
      cancelled = true;
    };
  }, []);
}

export { store as cmsStore };
