import { suite, ok, eq } from './harness';
import { CountdownEvent } from '../entry/src/main/ets/common/CoreTypes';
import { computeAnniversaryMilestones, computeCountdownCheckpoints } from '../entry/src/main/ets/model/Milestones';

function sampleEvent(targetDate: string, direction: 'up' | 'down'): CountdownEvent {
  return {
    id: 'm1',
    title: '在一起',
    targetDate: targetDate,
    endDate: '',
    isLunar: false,
    lunarYear: 0,
    lunarMonth: 0,
    lunarDay: 0,
    isLeapMonth: false,
    direction: direction,
    repeat: 'none',
    categoryId: 'love',
    pinned: false,
    archived: false,
    coverId: 'i_love_heart',
    customBgPath: '',
    remindDays: [0],
    remindTime: '09:00',
    note: '',
    checklist: [],
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    sortOrder: 0
  };
}

suite('milestones & countdown checkpoints', () => {
  const upEv = sampleEvent('2026-01-01', 'up');
  const listDay1 = computeAnniversaryMilestones(upEv, { year: 2026, month: 6, day: 1 }, 'day1', 'feb28');
  eq(listDay1.length, 13, 'all 13 anniversary milestones generated');

  // With countFrom = day1, 2026-01-01 is day 1, so 100th day is 2026-04-10 (+99 days)
  eq(listDay1[0].label, '100天', 'first milestone is 100天');
  eq(listDay1[0].solarDate, '2026-04-10', '100th day from 2026-01-01 (day1 mode)');
  eq(listDay1[0].status, 'reached', '100天 already reached by 2026-06-01');
  eq(listDay1[0].statusText, '已达成', 'reached label');

  // With countFrom = day0, 100 days is 2026-04-11 (+100 days)
  const listDay0 = computeAnniversaryMilestones(upEv, { year: 2026, month: 6, day: 1 }, 'day0', 'feb28');
  eq(listDay0[0].solarDate, '2026-04-11', '100 days elapsed from 2026-01-01 (day0 mode)');

  // Check 1周年, 520天, 10000天 presence
  const labels = listDay1.map((m) => m.label);
  for (const expected of ['100天', '200天', '300天', '1周年', '520天', '666天', '999天', '1000天', '1314天', '3周年', '5周年', '10周年', '10000天']) {
    ok(labels.indexOf(expected) >= 0, `contains ${expected}`);
  }

  // Lunar 1周年 milestone uses lunar calendar!
  const lunarUp = sampleEvent('2025-01-29', 'up'); // 2025 春节 正月初一
  lunarUp.isLunar = true;
  lunarUp.lunarYear = 2025;
  lunarUp.lunarMonth = 1;
  lunarUp.lunarDay = 1;
  const lunarMilestones = computeAnniversaryMilestones(lunarUp, { year: 2026, month: 1, day: 1 }, 'day1', 'feb28');
  const oneYear = lunarMilestones.find((m) => m.id === 'years_1');
  ok(oneYear !== undefined, '1周年 lunar milestone found');
  if (oneYear) {
    eq(oneYear.solarDate, '2026-02-17', '2026 lunar 1st anniversary is 2026-02-17 (Spring Festival)');
  }

  // Countdown checkpoints: 100, 60, 30, 14, 7, 3, 1 days before target
  const exam = sampleEvent('2026-12-20', 'down');
  exam.title = '考研';
  const cps = computeCountdownCheckpoints(exam, { year: 2026, month: 12, day: 6 }, 'feb28');
  eq(cps.length, 7, '7 countdown checkpoints generated');
  eq(cps[0].label, '倒数 100 天', 'first checkpoint is 100d');
  eq(cps[0].status, 'reached', '100d checkpoint passed by Dec 6');
  const cp14 = cps.find((c) => c.id === 'cp_14');
  ok(cp14 !== undefined && cp14.status === 'today', '14 days before Dec 20 is Dec 6 (today)');
  const cp7 = cps.find((c) => c.id === 'cp_7');
  ok(cp7 !== undefined && cp7.daysFromToday === 7 && cp7.statusText === '还有 7 天', '7d checkpoint is 7 days away');
});
