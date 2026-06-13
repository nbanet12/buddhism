import { DBOA_FOOTER, DBOA_ORG } from './dboa';
import type { FooterContent } from '../cms/types';

export const DEFAULT_FOOTER: FooterContent = {
  nameEn: DBOA_ORG.nameEn,
  nameLine1: '대한불교',
  nameLine2: '종단총연합회',
  address: DBOA_FOOTER.address,
  phone: DBOA_FOOTER.phone,
  email: DBOA_FOOTER.email,
  registration: DBOA_FOOTER.registration,
  foundedYear: String(DBOA_ORG.founded),
  legalStatus: DBOA_ORG.legalStatus,
  abbr: DBOA_ORG.abbr,
  links: [
    { label: '개인정보처리방침', path: '/privacy' },
    { label: '이용약관', path: '/terms' },
    { label: '오시는 길', path: null },
  ],
};
