import type { SiteImageId } from './site-images';
import type { TrainingContent } from '../cms/types';

import trainingActivityImg1 from '../assets/contents/b_12.png';
import trainingActivityImg2 from '../assets/contents/b_9.png';
import trainingActivityImg3 from '../assets/contents/b_11.png';
import trainingActivityImg4 from '../assets/contents/b_6.png';

/** 교육 페이지 공개 콘텐츠 — 불교교육 강좌(운영 자료), 사업계획서 §V, 불교일보 현항(8028) 부설 단체 기준 */
export const TRAINING_ACTIVITY_IMAGES = {
  'act-1': trainingActivityImg1,
  'act-2': trainingActivityImg2,
  'act-3': trainingActivityImg3,
  'act-4': trainingActivityImg4,
} as const;

export const TRAINING_CONTENT: TrainingContent = {
  version: 2,
  hero: {
    title: '배움으로 이어지는 수행과 지혜',
    lead: '대한불교종단총연합회 불교교육 강좌 — 불교의 사상과 교리, 수행과 전통문화를 함께 배우는 교육 과정입니다.',
  },
  intro: {
    title: '불교의 지혜를 배우고, 자비를 실천합니다',
    body: '본회 불교교육 강좌는 불교의 사상과 교리를 체계적으로 배우고, 전통문화 체험과 수행 교육을 통해 지혜와 자비를 실천하는 인재 양성을 목표로 합니다. 경전과 교리 교육에 머무르지 않고 현장 수행·문화 체험·국제 교류·사회봉사까지 이어지는 통합 교육을 지향합니다.',
  },
  courseVenue: '본회 교육도량 사교교원 대법당',
  courses: [
    { title: '불교학문학과', date: '1월 8일 개강', period: '1년 과정' },
    { title: '불교미술학과', date: '1월 8일 개강', period: '1년 과정' },
    { title: '불교학개론', date: '2월 8일 개강', period: '1년 과정' },
    { title: '한국불교사', date: '2월 8일 개강', period: '1년 과정' },
    { title: '반야사상', date: '3월 2일 개강', period: '1년 과정' },
    { title: '정토사상', date: '3월 2일 개강', period: '1년 과정' },
    { title: '화엄사상', date: '3월 2일 개강', period: '1년 과정' },
    { title: '한국의 전통문화', date: '3월 2일 개강', period: '1년 과정' },
  ],
  goals: ['선지식 양성', '불교 교리 이해', '전통문화 계승', '사회 화합 실천', '국제 교류 확대', '자비와 봉사 실현'],
  valueStreams: [
    { title: '체계적 불교교육', body: '반야·정토·화엄 등 사상사를 따라가며 경전 읽기와 강의·토론을 병행합니다.' },
    { title: '수행과 체험', body: '좌선·염불·예불 의식 등 몸으로 익히는 수행 시간을 강좌 안에 배치합니다.' },
    { title: '문화 계승', body: '한글 편지·다도·연등·음악 등 전통문화를 전승과 체험의 두 축으로 다룹니다.' },
    { title: '사회적 실천', body: '자비와 봉사를 개인의 실천에서 공동체의 약속으로 이어지도록 교육합니다.' },
  ],
  activityCards: [
    {
      id: 'act-1',
      imageKey: 'act-1',
      imageUrl: '',
      title: '국제문화교류 행사',
      excerpt: '네팔·태국·미얀마 등 불교 국가와 MOU·문화 교류를 이어갑니다.',
    },
    {
      id: 'act-2',
      imageKey: 'act-2',
      imageUrl: '',
      title: '전통문화 체험 실습 교육',
      excerpt: '의복·차례·서예 등 한국 전통문화를 손으로 익히는 체험형 교육입니다.',
    },
    {
      id: 'act-3',
      imageKey: 'act-3',
      imageUrl: '',
      title: '불교교육 강좌 운영',
      excerpt: '사교교원 대법당에서 경전·수행·불교학·미술·사상 과정을 운영합니다.',
    },
    {
      id: 'act-4',
      imageKey: 'act-4',
      imageUrl: '',
      title: '법사 전법·찬불가 행사',
      excerpt: '법사 전법·찬불가 대회 등 의식 행사로 수행 공동체의 연대를 다집니다.',
    },
  ],
  programs: {
    title: '연합 교육·문화 사업',
    lead: '연합회가 정례적으로 추진하는 문화·포교·명상·인재 양성 사업입니다.',
    items: [
      { title: '대한불교문화주간', body: '불교문화를 시민과 함께 나누는 연합 행사' },
      { title: '불교예술상', body: '불교 예술·문화 공헌을 기리는 시상' },
      { title: '청년명상대회', body: '청년 세대를 위한 명상·수행 프로그램' },
      { title: '법사 전법', body: '법사 양성과 전법 의식' },
      { title: '찬불가 대회', body: '찬불가 경연과 포교 문화 확산' },
      { title: '인재 양성', body: '불교 지식인·문화 인재 육성' },
      { title: '사찰문화 아카이브', body: '사찰·전통 문화 기록 보존' },
    ],
  },
  affiliatedOrgs: {
    title: '산하 교육·포교 단체',
    lead: '연합회 산하에서 교육·포교·문화 전승을 담당하는 부설 단체입니다.',
    items: [
      { name: '한국불교법사대학', body: '법사 양성 및 전법 교육' },
      { name: '한국불교포교회', body: '불교 포교·교육 사업' },
      { name: '한국불교전법포교단', body: '전법·찬불 포교' },
      { name: '전통불교문화예술보존회', body: '전통 불교 문화·예술 교육' },
    ],
  },
  certificates: [
    { name: '선법', imageId: 'certificate.seon' satisfies SiteImageId },
    { name: '중법', imageId: 'certificate.jung' satisfies SiteImageId },
    { name: '대법', imageId: 'certificate.dae' satisfies SiteImageId },
    { name: '승법', imageId: 'certificate.seung' satisfies SiteImageId },
    { name: '종사', imageId: 'certificate.jong' satisfies SiteImageId },
  ],
  certificatesIntro: '선법·중법·대법·승법·종사 단계별 수료 및 법계 과정을 안내합니다.',
  cta: {
    title: '강좌·수강 문의',
    body: '개강 일정·수강 신청·법계 과정은 사무국으로 문의해 주세요.',
  },
};
