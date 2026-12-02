'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import s from './app.module.css';
import {
  BAR_MAX, BREAKFAST, BUDGET, BUSY_TEXT, CATEGORIES, CHIP_TEXT, FIRST_A, FIRST_U, HOME, ITEMS, PLANS_KEY, RECIPES,
  amt, detectIntent, leftOf, naverHref, planOf, totalOf, won, youtubeHref,
  type CategoryFilter, type Intent, type Plan, type Recipe, type RecipeId,
} from '@/lib/data';

type Msg = { u: string; a: string };

const INITIAL_MSGS: Msg[] = [{ u: FIRST_U, a: FIRST_A }];

export default function TwoMealsApp() {
  const [adjusted, setAdjusted] = useState(false);
  const [breakfast, setBreakfast] = useState(false);
  const [cat, setCat] = useState<CategoryFilter>('전체');
  const [sel, setSel] = useState<RecipeId | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(INITIAL_MSGS);
  const [busy, setBusy] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [plans, setPlans] = useState<Plan[]>([]);
  const [savedOpen, setSavedOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // 타이머 콜백이 최신 상태를 읽도록 ref로 보관
  const live = useRef({ adjusted, breakfast, plans });
  live.current = { adjusted, breakfast, plans };
  const applyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(PLANS_KEY) || '[]');
      if (Array.isArray(p)) setPlans(p);
    } catch {}
    return () => { clearTimeout(applyTimer.current); clearTimeout(toastTimer.current); };
  }, []);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [msgs, busy]);

  useEffect(() => {
    if (!savedOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { setSavedOpen(false); setEditing(null); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [savedOpen]);

  const persist = (next: Plan[]) => {
    setPlans(next);
    try { localStorage.setItem(PLANS_KEY, JSON.stringify(next)); } catch {}
  };

  const showToast = (t: string) => {
    clearTimeout(toastTimer.current);
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  const reply = (text: string) => {
    setMsgs((m) => { const n = m.slice(); n[n.length - 1] = { ...n[n.length - 1], a: text }; return n; });
    setBusy(null);
  };

  const doSave = (): Plan => {
    const { adjusted: adj, breakfast: bf, plans: cur } = live.current;
    const d = new Date();
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const p: Plan = {
      id: Date.now(),
      name: `${d.getMonth() + 1}월 ${d.getDate()}일 ${bf ? '저녁·아침' : '저녁'}`,
      date: iso,
      menus: ['제육볶음', '두부계란찜', ...(bf ? ['대파 달걀볶음밥'] : [])],
      adjusted: adj, breakfast: bf, total: totalOf(adj),
    };
    persist([p, ...cur]);
    showToast('저장한 계획에 추가했어요');
    return p;
  };

  const apply = (intent: Intent | null) => {
    const { adjusted: adj } = live.current;
    if (intent === 'adjust') {
      if (adj) return reply('이미 28,200원으로 예산 안이에요. 돼지고기 600g은 고정돼 있어요.');
      setAdjusted(true); setLogOpen(true);
      return reply('돼지고기 600g은 그대로 두고 양파·대파·달걀 포장을 줄였어요. 4,400원 줄어 28,200원이에요.');
    }
    if (intent === 'breakfast') {
      setBreakfast(true); setSel('bf'); setJustAdded(true);
      return reply(`남는 달걀 ${leftOf('egg', adj)}개와 대파 ${leftOf('scallion', adj)}g으로 대파 달걀볶음밥을 더했어요. 추가 구매 없이 두 끼예요.`);
    }
    if (intent === 'save') {
      const p = doSave();
      return reply(`‘${p.name}’으로 저장했어요.`);
    }
    reply('지금은 예산 조정, 내일 아침 추가, 계획 저장을 도와드릴 수 있어요.');
  };

  const send = (raw: string) => {
    const text = (raw || '').trim();
    if (!text || busy) return;
    const intent = detectIntent(text);
    setMsgs((m) => [...m, { u: text, a: '' }]);
    setBusy(intent ? BUSY_TEXT[intent] : '요청을 읽는 중…');
    setDraft('');
    clearTimeout(applyTimer.current);
    applyTimer.current = setTimeout(() => apply(intent), intent === 'save' ? 400 : 1000);
  };

  const reset = () => {
    clearTimeout(applyTimer.current);
    setAdjusted(false); setBreakfast(false); setSel(null); setLogOpen(false); setCat('전체'); setJustAdded(false);
    setMsgs(INITIAL_MSGS); setBusy(null);
  };

  const openPlan = (p: Plan) => {
    clearTimeout(applyTimer.current);
    setBusy(null);
    setAdjusted(p.adjusted); setBreakfast(p.breakfast); setSel(null); setSavedOpen(false); setEditing(null);
    setLogOpen(p.adjusted); setJustAdded(false);
    setMsgs((m) => [...m, { u: `‘${p.name}’ 열기`, a: `‘${p.name}’ 계획을 열었어요. ${won(p.total)}, ${p.menus.join('·')}.` }]);
  };

  const updatePlan = (id: number, patch: Partial<Plan>) => persist(plans.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const deletePlan = (id: number) => { persist(plans.filter((p) => p.id !== id)); if (editing === id) setEditing(null); };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) send(draft);
  };

  const openSaved = useCallback(() => { setSavedOpen(true); setToast(null); }, []);
  const closeSaved = useCallback(() => { setSavedOpen(false); setEditing(null); }, []);

  // ── 파생 값 ──
  const total = totalOf(adjusted);
  const over = total > BUDGET;
  const eggLeft = leftOf('egg', adjusted);
  const scLeft = leftOf('scallion', adjusted);
  const meals: Recipe[] = breakfast ? [...RECIPES, BREAKFAST] : RECIPES;
  const selR = meals.find((r) => r.id === sel) ?? null;
  const last = msgs[msgs.length - 1];

  const rows = useMemo(() => ITEMS.map((it) => {
    const plan = planOf(it, adjusted);
    const changed = !!(adjusted && it.b1);
    const locked = !!(adjusted && it.lock);
    const left = plan.q - it.need;
    const mUse = breakfast ? it.morning || 0 : 0;
    let leftText = left === 0 ? '저녁에 모두 사용' : `${amt(left, it.unit)} 남음`;
    if (mUse) leftText += ` · 아침 ${amt(mUse, it.unit)} 사용`;
    return {
      it, plan, changed, locked, morning: mUse > 0, leftText,
      needText: amt(it.need, it.unit),
      diffText: changed ? '−' + won(it.b0.price - plan.price) : '',
      href: naverHref(it, adjusted),
      state: changed ? 'changed' : locked ? 'locked' : 'none',
    };
  }), [adjusted, breakfast]);
  const visibleRows = cat === '전체' ? rows : rows.filter((r) => r.it.cat === cat);

  type LogStep = { title: string; lines: string[]; k: 'ok' | 'warn' | 'wait'; mark: string };
  const steps: LogStep[] = [
    { k: 'ok', mark: '✓', title: '레시피 조회', lines: ['제육볶음·두부계란찜 4인분 분량을 정리했어요.'] },
    { k: 'ok', mark: '✓', title: '공통 재료 합산', lines: ['대파 50g + 50g = 100g, 간장은 두 요리 공통이며 집에 있어요.'] },
    { k: 'ok', mark: '✓', title: '시세 조회', lines: ['5개 품목, 예시 시세 기준 32,600원.'] },
    { k: 'warn', mark: '!', title: '예산 초과', lines: ['예산 30,000원보다 2,600원 많아요.'] },
    adjusted
      ? { k: 'ok', mark: '✓', title: '구매량 조정', lines: [
          '돼지고기 600g 고정 · 요청대로 그대로 유지',
          '양파 1kg → 500g · 저녁에 200g만 필요해서 (−1,600원)',
          '대파 500g → 200g · 두 요리 합계 100g에 여유분만 남겨서 (−1,200원)',
          '달걀 15구 → 10구 · 찜에 6개, 남는 4개는 다음 끼니로 (−1,600원)',
          '합계 32,600원 → 28,200원 · 4,400원 절감'] }
      : { k: 'wait', mark: '5', title: '구매량 조정', lines: ['요청을 기다리는 중 · 고정할 재료를 알려주세요.'] },
  ];
  if (breakfast) steps.push({ k: 'ok', mark: '✓', title: '다음 날 아침 계획',
    lines: [`남은 달걀 ${eggLeft}개 중 3개, 대파 ${scLeft}g 중 40g으로 대파 달걀볶음밥 · 추가 구매 0원`] });

  const chips = [
    { key: 'adjust' as const, label: '돼지고기 그대로, 3만 원 안으로', hint: '예산 맞추기', done: adjusted },
    { key: 'breakfast' as const, label: '이 장보기로 내일 아침까지', hint: '추가 구매 0원', done: breakfast },
    { key: 'save' as const, label: '계획 저장', hint: '저장한 계획에 추가', done: false },
  ];

  const statusColor = over ? 'var(--red)' : 'var(--green)';
  const Pulse = () => <span className={s.pulse} aria-hidden />;

  const composer = (
    <div className={s.composer}>
      <input
        className={s.input}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKey}
        placeholder="바꿀 점을 말해 주세요"
        aria-label="요청 입력"
      />
      <button className={s.send} onClick={() => send(draft)}>보내기</button>
    </div>
  );

  return (
    <div className={s.page}>
      <header className={s.header}>
        <div className={s.headerInner}>
          <span className={s.brand}>한 번 장봐서 두 끼</span>
          <nav className={s.nav}>
            <button className={s.navBtn} data-on={!savedOpen} onClick={closeSaved}>오늘 계획</button>
            <button className={s.navBtn} data-on={savedOpen} onClick={openSaved}>저장한 계획 {plans.length}</button>
          </nav>
          <button className={s.saveBtn} onClick={() => send(CHIP_TEXT.save)}>계획 저장</button>
        </div>
      </header>

      <div className={s.body}>
        <main className={s.main}>
          {/* 요약 카드 */}
          <section className={s.summary} aria-label="예상 장보기 요약">
            <div className={s.sumLeft}>
              <span className={s.sumLabel}>예상 장보기 · {breakfast ? '오늘 저녁 4인분 + 내일 아침' : '오늘 저녁 4인분'}</span>
              <span className={s.sumTotal}>{won(total)}</span>
              {over ? (
                <span className={s.sumStatus} style={{ color: 'var(--red)' }}>예산보다 +{won(total - BUDGET)} · 예산 30,000원</span>
              ) : (
                <span className={s.sumStatus} style={{ color: 'var(--green)' }}>
                  처음 계획보다 −4,400원 (−13.5%) · 예산 안 {won(BUDGET - total)} 남음
                </span>
              )}
              <div className={s.bar} role="img" aria-label={`예산 30,000원 중 ${won(total)}`}>
                <div className={s.barFill} style={{ width: Math.min(100, (total / BAR_MAX) * 100).toFixed(1) + '%', background: statusColor }} />
                <div className={s.barBudget} />
              </div>
              <div className={s.barLegend}><span>예시 시세 기준</span><span>예산 30,000원</span></div>
            </div>
            <div className={s.stats}>
              <Stat label="끼니" value={breakfast ? '2끼' : '1끼'} />
              <Stat label="구매 품목" value="5개" />
              <Stat label="집에 있음" value="9개" />
              <Stat label="변경 품목" value={adjusted ? '3개' : '0개'} />
            </div>
          </section>

          {/* 레시피북 */}
          <section className={s.recipes}>
            <div className={s.secHead}>
              <h2 className={s.h2}>레시피북</h2>
              <span className={s.secSub}>{breakfast ? '저녁 2가지 · 아침 1가지 · 카드를 눌러 조리법 보기' : '카드를 눌러 분량·조리법 보기'}</span>
            </div>
            <div className={s.strip}>
              {meals.map((r) => (
                <div
                  key={r.id}
                  role="button"
                  tabIndex={0}
                  aria-expanded={sel === r.id}
                  className={s.mealCard}
                  data-on={sel === r.id}
                  data-b={!!r.isB}
                  data-anim={!!r.isB && justAdded}
                  onClick={() => setSel((cur) => (cur === r.id ? null : r.id))}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel((cur) => (cur === r.id ? null : r.id)); } }}
                >
                  <div className={s.photo}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.src} alt={r.photoAlt} loading="lazy" />
                    <a className={s.credit} href={r.creditHref} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                      {r.credit}
                    </a>
                  </div>
                  <div className={s.mealText}>
                    <span className={s.mealWhen}>{r.when}</span>
                    <span className={s.mealTitleRow}>
                      <span className={s.mealTitle}>{r.title}</span>
                      <span className={s.mealServes}>{r.serves}</span>
                    </span>
                    <span className={s.mealSummary}>
                      {r.isB ? `남은 달걀 ${eggLeft}개 중 3개 · 대파 ${scLeft}g 중 40g · 추가 구매 0원` : r.summary}
                    </span>
                  </div>
                </div>
              ))}
              {!breakfast && (
                <button className={s.addCard} onClick={() => send(CHIP_TEXT.breakfast)} disabled={!!busy}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--mute)' }}>다음 날 아침</span>
                  <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>남는 재료로 아침 추가</span>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>추가 구매 없이</span>
                </button>
              )}
            </div>

            {selR && <RecipeDetail key={selR.id} r={selR} eggLeft={eggLeft} scLeft={scLeft} onClose={() => setSel(null)} />}
          </section>

          {/* 장보기 목록 */}
          <section className={s.list}>
            <div className={s.listHead}>
              <h2 className={s.h2}>장보기 목록</h2>
              <div className={s.seg} role="tablist" aria-label="카테고리">
                {CATEGORIES.map((c) => (
                  <button key={c} role="tab" aria-selected={cat === c} className={s.segBtn} data-on={cat === c} onClick={() => setCat(c)}>
                    {c} {c === '전체' ? ITEMS.length : ITEMS.filter((i) => i.cat === c).length}
                  </button>
                ))}
              </div>
            </div>
            <div className={`${s.tCols} ${s.tHead} ${s.wideOnly}`}>
              <span>재료</span><span className={s.right}>필요량</span><span className={s.right}>구매 계획</span>
              <span>저녁 후</span><span className={s.right}>예상 비용</span><span />
            </div>
            {visibleRows.map((row) => {
              const tags = (
                <>
                  <span className={s.itemName}>{row.it.name}</span>
                  {row.locked && <span className={`${s.tag} ${s.tagLock}`}><LockIcon />고정</span>}
                  {row.changed && <span className={`${s.tag} ${s.tagChg}`}>↓ 변경</span>}
                  {row.morning && <span className={`${s.tag} ${s.tagAm}`}>아침에 사용</span>}
                </>
              );
              const buy = (
                <>
                  {row.changed && <><s className={s.old}>{row.it.b0.label}</s> <span className={s.arrow}>→</span> </>}
                  {row.plan.label}
                </>
              );
              const shop = <a className={s.shop} href={row.href} target="_blank" rel="noopener noreferrer">네이버 쇼핑에서 검색 ↗</a>;
              return (
                <div key={row.it.id} className={s.row} data-state={row.state}>
                  <div className={`${s.tCols} ${s.wideOnly}`}>
                    <div className={s.nameCell}>{tags}</div>
                    <span className={s.needCell}>{row.needText}</span>
                    <span className={s.buyCell}>{buy}</span>
                    <span className={s.leftCell}>{row.leftText}</span>
                    <span className={s.costCell}>
                      <span className={s.cost}>{won(row.plan.price)}</span>
                      {row.changed && <span className={s.diff}><s>{row.it.b0.price.toLocaleString('ko-KR')}</s> {row.diffText}</span>}
                    </span>
                    {shop}
                  </div>
                  <div className={s.narrowOnly}>
                    <div className={s.nameCell}>{tags}</div>
                    <div className={s.nGrid}>
                      <span className={s.nCell}><span className={s.nLabel}>필요</span><span className={s.needCell} style={{ textAlign: 'left' }}>{row.needText}</span></span>
                      <span className={s.nCell}><span className={s.nLabel}>구매</span><span className={s.buyCell} style={{ textAlign: 'left' }}>{buy}</span></span>
                      <span className={`${s.nCell} ${s.nCellEnd}`}>
                        <span className={s.nLabel}>예상 비용</span>
                        <span className={s.cost}>{won(row.plan.price)}</span>
                        {row.changed && <span className={s.diff}>{row.diffText}</span>}
                      </span>
                    </div>
                    <div className={s.nFoot}><span className={s.leftCell}>{row.leftText}</span>{shop}</div>
                  </div>
                  {row.changed && <div className={s.reason}>{row.it.reason}</div>}
                </div>
              );
            })}
            {cat === '전체' && (
              <div className={s.homeRow}>
                <span className={s.homeLabel}>집에 있음 · 구매 안 함</span>
                {HOME.map((h) => <span key={h} className={s.homeChip}>{h}</span>)}
              </div>
            )}
            <div className={s.listTotal}>
              <span className={s.listTotalLabel}>합계 · 5개 품목</span>
              <span className={s.listTotalVal}>
                {adjusted && <s>32,600원</s>}
                <b>{won(total)}</b>
              </span>
            </div>
          </section>

          {/* 실행 내역 */}
          <section className={s.log}>
            <button className={s.logToggle} onClick={() => setLogOpen((o) => !o)} aria-expanded={logOpen}>
              <span className={s.logTitleWrap}>
                <span className={s.logTitle}>실행 내역</span>
                <span className={s.secSub}>{adjusted ? `${steps.length}단계 완료` : '4단계 완료 · 구매량 조정 대기'}</span>
              </span>
              <span className={s.logToggleText}>{logOpen ? '접기' : '펼치기'}</span>
            </button>
            {logOpen && (
              <ol className={s.logList}>
                {steps.map((st, i) => (
                  <li key={i} className={s.logItem}>
                    <span className={s.dot} data-k={st.k}>{st.mark}</span>
                    <div className={s.logBody}>
                      <span className={s.logStepTitle} style={{ color: st.k === 'warn' ? 'var(--red)' : st.k === 'wait' ? 'var(--mute)' : 'var(--ink)' }}>{st.title}</span>
                      {st.lines.map((ln) => <span key={ln} className={s.logLine}>{ln}</span>)}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <p className={s.footer}>
            가격은 예시 시세 기준이에요. 사진은 예시이며 Wikimedia Commons에서 가져왔어요 ·{' '}
            {[...RECIPES, BREAKFAST].map((r, i) => (
              <span key={r.id}>{i > 0 && ' · '}<a href={r.creditHref} target="_blank" rel="noopener noreferrer">{r.title}</a></span>
            ))}
          </p>
        </main>

        {/* 요청 패널(넓은 화면) */}
        <aside className={s.rail} aria-label="요청">
          <div className={s.railHead}>
            <span className={s.railTitle}>요청</span>
            <span className={s.secSub}>말하면 장보기 목록이 바로 바뀌어요</span>
          </div>
          <div className={s.thread} ref={threadRef} aria-live="polite">
            {msgs.map((m, i) => {
              const pending = i === msgs.length - 1 && !!busy;
              return (
                <div key={i} className={s.turn}>
                  <div className={s.me}>
                    <span className={s.who} style={{ paddingRight: 4 }}>나</span>
                    <div className={s.meBubble}>{m.u}</div>
                  </div>
                  <div className={s.agent}>
                    <span className={s.avatar} aria-hidden>두</span>
                    <div className={s.agentCol}>
                      <span className={s.who} style={{ paddingLeft: 4 }}>장보기 도우미</span>
                      <div className={s.agentBubble}>{pending && <Pulse />}{pending ? busy : m.a}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className={s.railFoot}>
            {chips.map((c) => (
              <button key={c.key} className={s.chip} disabled={c.done} onClick={() => send(CHIP_TEXT[c.key])}>
                <span>{c.done ? '✓ ' + c.label : c.label}</span>
                <span className={s.chipHint}>{c.done ? '완료' : c.hint}</span>
              </button>
            ))}
            {composer}
            <button className={s.reset} onClick={reset}>처음 계획으로</button>
          </div>
        </aside>
      </div>

      {/* 하단 고정 바(좁은 화면) */}
      <div className={s.dock}>
        <div className={s.dockTop}>
          <span className={s.sumLabel} style={{ fontSize: 13 }}>예상 합계</span>
          <span className={s.dockTotal}>
            {won(total)}{' '}
            <span className={s.dockStatus} style={{ color: statusColor }}>{over ? `+${won(total - BUDGET)} 초과` : '−4,400원'}</span>
          </span>
        </div>
        <span className={s.dockLast} aria-live="polite">{busy && <Pulse />}{busy || last.a}</span>
        <div className={s.dockChips}>
          {chips.map((c) => (
            <button key={c.key} className={s.pill} disabled={c.done} onClick={() => send(CHIP_TEXT[c.key])}>
              {c.done ? '✓ ' + c.label : c.label}
            </button>
          ))}
        </div>
        {composer}
      </div>

      {toast && (
        <div className={s.toast} role="status">
          <span>{toast}</span>
          <button className={s.toastBtn} onClick={openSaved}>보기</button>
        </div>
      )}

      {savedOpen && (
        <>
          <div className={s.scrim} onClick={closeSaved} />
          <aside className={s.drawer} role="dialog" aria-modal="true" aria-label="저장한 계획">
            <div className={s.drawerHead}>
              <h2 className={s.h2}>저장한 계획</h2>
              <button className={s.closeBtn} onClick={closeSaved}>닫기</button>
            </div>
            <div className={s.drawerBody}>
              {plans.length === 0 && (
                <p className={s.empty}>아직 저장한 계획이 없어요. ‘계획 저장’을 누르면 날짜와 메뉴 구성이 여기에 쌓여요.</p>
              )}
              {plans.map((p) => {
                const isEditing = editing === p.id;
                const [y, m, d] = (p.date || '').split('-');
                return (
                  <div key={p.id} className={s.plan}>
                    {isEditing ? (
                      <>
                        <label className={s.field}>이름
                          <input className={s.fieldInput} value={p.name} onChange={(e) => updatePlan(p.id, { name: e.target.value })} />
                        </label>
                        <label className={s.field}>날짜
                          <input className={s.fieldInput} type="date" value={p.date} onChange={(e) => updatePlan(p.id, { date: e.target.value })} />
                        </label>
                      </>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <span className={s.planName}>{p.name}</span>
                        <span className={s.planDate}>{y ? `${y}년 ${+m}월 ${+d}일` : ''}</span>
                      </div>
                    )}
                    <div className={s.planMenus}>{p.menus.join(' · ')}</div>
                    <div className={s.planMeta}>
                      <span className={s.planDate}>{p.breakfast ? '저녁 4인분 + 다음 날 아침' : '저녁 4인분'}</span>
                      <b>{won(p.total)}</b>
                    </div>
                    <div className={s.planBtns}>
                      <button className={`${s.planBtn} ${s.pbOpen}`} onClick={() => openPlan(p)}>열기</button>
                      <button className={`${s.planBtn} ${s.pbEdit}`} onClick={() => setEditing(isEditing ? null : p.id)}>{isEditing ? '완료' : '수정'}</button>
                      <button className={`${s.planBtn} ${s.pbDel}`} onClick={() => deletePlan(p.id)}>삭제</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={s.stat}>
      <span className={s.statLabel}>{label}</span>
      <span className={s.statValue}>{value}</span>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
      <rect x="2" y="5.5" width="8" height="6" rx="1" fill="currentColor" />
      <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" stroke="currentColor" strokeWidth="1.4" fill="none" />
    </svg>
  );
}

function RecipeDetail({ r, eggLeft, scLeft, onClose }: { r: Recipe; eggLeft: number; scLeft: number; onClose: () => void }) {
  return (
    <div className={s.detail}>
      <div className={s.detailHead}>
        <span className={s.detailTitle}>{r.title} <span className={s.detailServes}>{r.serves}</span></span>
        <div className={s.keepRow}>
          <span className={s.keepLabel}>추천 소비기한</span>
          <span className={s.keepChip}>실온 <b>{r.keep[0]}</b></span>
          <span className={s.keepChip}>냉장 <b>{r.keep[1]}</b></span>
          <span className={s.keepChip}>냉동 <b>{r.keep[2]}</b></span>
          <span className={s.keepNoteSmall}>예시 기준</span>
        </div>
        <button className={s.ghostBtn} onClick={onClose}>접기</button>
      </div>
      {r.isB && (
        <div className={s.links}>
          <div className={s.link} data-tone="red"><span className={s.linkLabel}>장보기 연결 · 달걀</span><span className={s.linkValue}>저녁에 남은 달걀 {eggLeft}개 중 3개 사용</span></div>
          <div className={s.link} data-tone="red"><span className={s.linkLabel}>장보기 연결 · 대파</span><span className={s.linkValue}>대파 {scLeft}g 중 40g 사용</span></div>
          <div className={s.link} data-tone="green"><span className={s.linkLabel}>집에 있음</span><span className={s.linkValue}>쌀·간장 집에 있음</span></div>
          <div className={s.link} data-tone="green"><span className={s.linkLabel}>두 끼 완성</span><span className={s.linkValue} style={{ fontWeight: 700 }}>추가 구매 0원</span></div>
        </div>
      )}
      <div className={s.detailCols}>
        <div className={s.block}>
          <div className={s.blockTitle}>분량</div>
          {r.qty.map(([name, a, home]) => (
            <div key={name} className={s.qtyRow}>
              <span>{name}{home && <span className={s.homeTag}>집에 있음</span>}</span>
              <span className={s.qtyAmt}>{a}</span>
            </div>
          ))}
        </div>
        <div className={s.stack}>
          <div className={s.block}>
            <div className={s.blockTitle} style={{ marginBottom: 12 }}>조리 순서</div>
            <ol className={s.steps}>
              {r.steps.map((t, i) => (
                <li key={i} className={s.step}><span className={s.stepNum}>{i + 1}</span><span>{t}</span></li>
              ))}
            </ol>
            <div className={s.keepNote}>보관 · {r.keepNote}</div>
          </div>
          <div className={s.video}>
            <div className={s.blockTitle} style={{ marginBottom: 0 }}>추천 레시피 영상</div>
            <a className={s.yt} href={youtubeHref(r.yt)} target="_blank" rel="noopener noreferrer">
              <span className={s.ytIcon}><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden><path d="M0 0L12 7L0 14Z" fill="#FFFFFF" /></svg></span>
              <span className={s.ytText}>
                <span className={s.ytTitle}>유튜브에서 레시피 영상 보기</span>
                <span className={s.ytSub}>‘{r.yt}’ 검색 결과</span>
              </span>
              <span className={s.ytArrow}>↗</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
