/** Vertical stack cards: map almost the full track to card transitions (slower, easier to read). */
export const STACK_CARD_SCROLL_LO = 0.035;
export const STACK_CARD_SCROLL_HI = 0.945;

/**
 * `band` 0~1 중 여기까지에서만 카드 인덱스가 0→마지막까지 진행.
 * 그 이후는 마지막 카드만 유지(추가 스크롤로 읽을 시간 확보).
 */
export const STACK_CARD_DWELL_END = 0.62;

/** 문화·의례(가로 갤러리), 회원 종단(슬라이드): 넓은 밴드 + 마지막 카드 체류 */
export const GALLERY_SCROLL_LO = 0.06;
export const GALLERY_SCROLL_HI = 0.94;
/** 카드 전환은 이 지점까지 끝내고, 이후 스크롤은 마지막 카드 체류 */
export const GALLERY_DWELL_END = 0.64;
