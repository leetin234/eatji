// 데모 데이터. 가격은 모두 시연용 예시다(화면에 항상 '예시 시세 기준' 표시).

export type Category = '정육' | '채소' | '달걀·두부';
export type CategoryFilter = '전체' | Category;

export type Buy = { q: number; label: string; price: number };

export type Item = {
  id: 'pork' | 'onion' | 'scallion' | 'egg' | 'tofu';
  name: string;
  /** 네이버 쇼핑 검색어에 쓰는 품목명 */
  q: string;
  cat: Category;
  /** 저녁 필요량 */
  need: number;
  unit: 'g' | '개';
  /** 첫 구매 계획 */
  b0: Buy;
  /** 예산 조정 후 구매 계획(없으면 그대로) */
  b1?: Buy;
  /** 사용자가 고정한 재료 */
  lock?: boolean;
  /** 다음 날 아침에 쓰는 양 */
  morning?: number;
  reason?: string;
};

export const ITEMS: Item[] = [
  { id: 'pork', name: '돼지고기 앞다리살', q: '돼지고기 앞다리살', cat: '정육', need: 600, unit: 'g',
    b0: { q: 600, label: '600g', price: 12800 }, lock: true },
  { id: 'onion', name: '양파', q: '양파', cat: '채소', need: 200, unit: 'g',
    b0: { q: 1000, label: '1kg', price: 4800 }, b1: { q: 500, label: '500g', price: 3200 },
    reason: '저녁에 200g만 써서 1kg 대신 500g 포장으로 바꿨어요.' },
  { id: 'scallion', name: '대파', q: '대파', cat: '채소', need: 100, unit: 'g',
    b0: { q: 500, label: '500g', price: 4000 }, b1: { q: 200, label: '200g', price: 2800 }, morning: 40,
    reason: '두 요리에 합쳐 100g이 필요해 200g이면 충분해요.' },
  { id: 'egg', name: '달걀', q: '달걀', cat: '달걀·두부', need: 6, unit: '개',
    b0: { q: 15, label: '15구', price: 6900 }, b1: { q: 10, label: '10구', price: 5300 }, morning: 3,
    reason: '두부계란찜에 6개, 남는 4개는 다음 끼니에 쓸 수 있어요.' },
  { id: 'tofu', name: '두부', q: '두부', cat: '달걀·두부', need: 300, unit: 'g',
    b0: { q: 300, label: '300g', price: 4100 } },
];

export const CATEGORIES: CategoryFilter[] = ['전체', '정육', '채소', '달걀·두부'];

export const HOME = ['쌀', '간장', '고추장', '고춧가루', '설탕', '다진 마늘', '참기름', '식용유', '소금'];

export const BUDGET = 30000;
/** 진행 바의 100% 기준 금액. 예산선은 30,000/34,000 = 88.2% 위치. */
export const BAR_MAX = 34000;

export type RecipeId = 'jeyuk' | 'dubu' | 'bf';

export type Recipe = {
  id: RecipeId;
  when: '오늘 저녁' | '내일 아침';
  title: string;
  serves: string;
  photoAlt: string;
  src: string;
  credit: string;
  creditHref: string;
  summary?: string;
  isB?: boolean;
  /** 추천 소비기한: 실온, 냉장, 냉동 */
  keep: [string, string, string];
  keepNote: string;
  /** 유튜브 검색어 */
  yt: string;
  /** [재료명, 분량, 집에 있음] */
  qty: [string, string, boolean?][];
  steps: string[];
};

export const RECIPES: Recipe[] = [
  { id: 'jeyuk', when: '오늘 저녁', title: '제육볶음', serves: '4인분', photoAlt: '제육볶음 사진',
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jeyuk-bokkeum_4.jpg?width=960',
    credit: '예시 사진 · 대경라이프, Wikimedia Commons',
    creditHref: 'https://commons.wikimedia.org/wiki/File:Jeyuk-bokkeum_4.jpg',
    summary: '돼지고기 600g · 양파 200g · 대파 50g · 양념 집에 있음',
    keep: ['2시간 이내', '2일', '2주'],
    keepNote: '한 김 식힌 뒤 밀폐 용기에 담아 보관하고, 다시 먹을 때는 팬에 한 번 더 볶아 주세요.',
    yt: '제육볶음 레시피',
    qty: [['돼지고기 앞다리살', '600g'], ['양파', '1개 (200g)'], ['대파', '1/2대 (50g)'], ['고추장', '3큰술', true],
      ['고춧가루', '1큰술', true], ['간장', '2큰술', true], ['설탕', '1큰술', true], ['다진 마늘', '1큰술', true],
      ['참기름', '1큰술', true], ['쌀', '3컵', true]],
    steps: ['고추장, 고춧가루, 간장, 설탕, 다진 마늘을 섞어 양념장을 만든다.', '돼지고기에 양념장을 버무려 15분 재운다.',
      '양파는 채 썰고 대파는 어슷 썬다.', '달군 팬에 고기를 넣고 센 불에서 5분 볶는다.',
      '양파를 넣고 3분 더 볶은 뒤 대파와 참기름을 넣고 불을 끈다.'] },
  { id: 'dubu', when: '오늘 저녁', title: '두부계란찜', serves: '4인분', photoAlt: '두부계란찜 사진',
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Korean.cuisine-Gyeran.jjim-01.jpg?width=960',
    credit: '예시 사진 · Wikimedia Commons',
    creditHref: 'https://commons.wikimedia.org/wiki/File:Korean.cuisine-Gyeran.jjim-01.jpg',
    summary: '두부 300g · 달걀 6개 · 대파 50g · 간장 집에 있음',
    keep: ['2시간 이내', '1일', '권장 안 함'],
    keepNote: '달걀찜은 식감이 쉽게 변해 만든 날 드시는 게 좋아요. 남으면 냉장 후 전자레인지로 데워 주세요.',
    yt: '두부계란찜 레시피',
    qty: [['두부', '1모 (300g)'], ['달걀', '6개'], ['대파', '1/2대 (50g)'], ['물', '200ml'], ['간장', '1큰술', true]],
    steps: ['두부는 키친타월로 물기를 빼고 으깬다.', '달걀 6개를 풀고 물 200ml, 간장 1큰술을 섞는다.',
      '으깬 두부와 송송 썬 대파 절반을 넣고 섞는다.', '뚝배기에 붓고 약불에서 저어가며 8분 익힌다.',
      '뚜껑을 덮고 2분 뜸 들인 뒤 남은 대파를 올린다.'] },
];

export const BREAKFAST: Recipe = {
  id: 'bf', when: '내일 아침', title: '대파 달걀볶음밥', serves: '2인분', photoAlt: '대파 달걀볶음밥 사진',
  src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Egg_Fried_rice.jpg?width=960',
  credit: '예시 사진 · Anna Ekambaram, Wikimedia Commons',
  creditHref: 'https://commons.wikimedia.org/wiki/File:Egg_Fried_rice.jpg', isB: true,
  keep: ['2시간 이내', '1일', '2주'],
  keepNote: '밥이 들어간 요리라 실온에 오래 두지 말고, 남으면 바로 냉장·냉동해 주세요.',
  yt: '대파 달걀볶음밥 레시피',
  qty: [['달걀', '3개'], ['대파', '40g'], ['밥', '2공기', true], ['간장', '1큰술', true], ['식용유', '2큰술', true], ['소금', '약간', true]],
  steps: ['대파 40g을 송송 썰어 식용유에 볶아 파기름을 낸다.', '달걀 3개를 풀어 넣고 반쯤 익으면 밥 2공기를 넣는다.',
    '간장 1큰술을 팬 가장자리에 둘러 함께 볶는다.', '소금으로 간을 맞추고 불을 끈다.'],
};

export const FIRST_U = '오늘 저녁 제육볶음이랑 두부계란찜 4인분. 쌀이랑 간장은 집에 있고 장보기는 3만 원까지.';
export const FIRST_A = '레시피 2개를 정리하고 공통 재료를 합쳐 5개 품목을 담았어요. 예상 32,600원으로 예산보다 2,600원 많아요.';

export type Intent = 'adjust' | 'breakfast' | 'save';

export const CHIP_TEXT: Record<Intent, string> = {
  adjust: '돼지고기는 그대로 두고 예산을 줄여줘.',
  breakfast: '그대로 내일 아침까지 먹게 해줘.',
  save: '계획 저장해줘.',
};

export const BUSY_TEXT: Record<Intent, string> = {
  adjust: '시세를 다시 보고 구매량을 조정하는 중…',
  breakfast: '남는 재료로 아침 메뉴를 찾는 중…',
  save: '계획을 저장하는 중…',
};

export const PLANS_KEY = 'hbjd-plans-v1';

// ── helpers ──
export const won = (n: number) => n.toLocaleString('ko-KR') + '원';
export const amt = (n: number, u: Item['unit']) => (u === 'g' ? (n >= 1000 ? n / 1000 + 'kg' : n + 'g') : n + u);
export const planOf = (it: Item, adjusted: boolean): Buy => (adjusted && it.b1 ? it.b1 : it.b0);
export const totalOf = (adjusted: boolean) => ITEMS.reduce((s, it) => s + planOf(it, adjusted).price, 0);
export const leftOf = (id: Item['id'], adjusted: boolean) => {
  const it = ITEMS.find((i) => i.id === id)!;
  return planOf(it, adjusted).q - it.need;
};

export const naverHref = (it: Item, adjusted: boolean) =>
  'https://search.shopping.naver.com/search/all?query=' + encodeURIComponent(`${it.q} ${planOf(it, adjusted).label}`);
export const youtubeHref = (q: string) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

/** 프로토타입 규칙. 실제로는 LLM/Agent로 교체한다. */
export function detectIntent(text: string): Intent | null {
  if (/아침/.test(text)) return 'breakfast';
  if (/저장/.test(text)) return 'save';
  if (/예산|줄여|만 ?원|싸게|절약/.test(text)) return 'adjust';
  return null;
}

export type Plan = {
  id: number;
  name: string;
  date: string; // YYYY-MM-DD
  menus: string[];
  adjusted: boolean;
  breakfast: boolean;
  total: number;
};
