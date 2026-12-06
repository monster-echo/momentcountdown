import { suite, ok, eq } from './harness';
import { CountdownEvent } from '../entry/src/main/ets/common/CoreTypes';
import {
  buildMonthCalendarGrid,
  compareEvents,
  computeView,
  eventsOccurringOnDate
} from '../entry/src/main/ets/model/DateCore';
import { calendarSpecialLabel } from '../entry/src/main/ets/model/SolarTerms';
import {
  computeFullYears,
  constellationOfSolar,
  formatEventAlmanacLine,
  ganZhiAndZodiacOfLunarYear,
  getAlmanacProfile
} from '../entry/src/main/ets/model/AlmanacInfo';
import {
  createPinRecord,
  hasPinRecord,
  isValidPin,
  sha256Hex,
  verifyPin
} from '../entry/src/main/ets/model/PinLock';

function makeEv(id: string, title: string, targetDate: string): CountdownEvent {
  return {
    id: id,
    title: title,
    targetDate: targetDate,
    endDate: '',
    isLunar: false,
    lunarYear: 0,
    lunarMonth: 0,
    lunarDay: 0,
    isLeapMonth: false,
    direction: 'down',
    repeat: 'none',
    categoryId: 'life',
    pinned: false,
    archived: false,
    coverId: 'b_life_sage',
    customBgPath: '',
    remindDays: [0],
    remindTime: '09:00',
    note: '',
    checklist: [],
    createdAt: new Date(2026, 10, 1, 12, 0, 0).getTime(),
    updatedAt: new Date(2026, 10, 1, 12, 0, 0).getTime(),
    sortOrder: 0
  };
}

suite('multi-day span endDate states & sorting', () => {
  const examWeek: CountdownEvent = makeEv('exam_wk', '期末考试周', '2026-12-10');
  examWeek.endDate = '2026-12-14'; // 5-day span

  // 1. Before start date
  const before = computeView(examWeek, { year: 2026, month: 12, day: 6 }, 'day1', 'feb28');
  eq(before.isMultiDay, true, 'isMultiDay true');
  eq(before.inSpan, false, 'not yet inSpan');
  eq(before.state, 'future', 'future state before start');
  eq(before.days, 4, '4 days until start');
  eq(before.spanTotalDays, 5, '5 total days');

  // 2. Day 1 of span (2026-12-10)
  const day1 = computeView(examWeek, { year: 2026, month: 12, day: 10 }, 'day1', 'feb28');
  eq(day1.inSpan, true, 'inSpan on start date');
  eq(day1.spanDayIndex, 1, 'Day 1 of 5');
  eq(day1.spanRemainDays, 4, '4 days left');
  eq(day1.spanProgressPercent, 20, '20% progress on Day 1 of 5');
  eq(day1.spanStatusText, '进行中 · 第 1 / 5 天（还剩 4 天结束）', 'exact Day 1 status text');

  // 3. Middle day of span (2026-12-12 -> Day 3 of 5)
  const day3 = computeView(examWeek, { year: 2026, month: 12, day: 12 }, 'day1', 'feb28');
  eq(day3.inSpan, true, 'inSpan on middle day');
  eq(day3.spanDayIndex, 3, 'Day 3 of 5');
  eq(day3.spanRemainDays, 2, '2 days left');
  eq(day3.spanProgressPercent, 60, '60% progress on Day 3 of 5');
  eq(day3.spanStatusText, '进行中 · 第 3 / 5 天（还剩 2 天结束）', 'exact Day 3 status text');
  eq(day3.days, 2, 'countdown shows 2 days until end');

  // 4. Final day of span (2026-12-14 -> Day 5 of 5)
  const day5 = computeView(examWeek, { year: 2026, month: 12, day: 14 }, 'day1', 'feb28');
  eq(day5.inSpan, true, 'inSpan on end date');
  eq(day5.state, 'today', 'today state on final day');
  eq(day5.spanProgressPercent, 100, '100% progress on final day');
  eq(day5.spanStatusText, '进行中 · 第 5 / 5 天（还剩 0 天结束）', 'exact final day status text');

  // 5. After end date (2026-12-16 -> 2 days past endDate)
  const after = computeView(examWeek, { year: 2026, month: 12, day: 16 }, 'day1', 'feb28');
  eq(after.inSpan, false, 'no longer inSpan after endDate');
  eq(after.state, 'past', 'past state after endDate');
  eq(after.days, 2, 'days past measured from endDate');

  // 6. Ongoing multi-day event sorts ahead of upcoming future events
  const singleFuture = computeView(makeEv('f1', '明天会议', '2026-12-13'), { year: 2026, month: 12, day: 12 }, 'day1', 'feb28');
  ok(compareEvents(day3, singleFuture) < 0, 'inSpan multi-day event floats ahead of future single-day event');
});

suite('monthly calendar grid & occurrence projection', () => {
  const singleEv = makeEv('e_single', '考研首日', '2026-12-20');
  const spanEv = makeEv('e_span', '元旦短途游', '2026-12-30');
  spanEv.endDate = '2027-01-01';
  const weeklyEv = makeEv('e_week', '组会', '2026-12-02'); // Wednesday
  weeklyEv.repeat = 'weekly';
  const monthlyEv = makeEv('e_month', '信用卡还款', '2026-01-31');
  monthlyEv.repeat = 'monthly';
  const lunarBday = makeEv('e_lunar', '奶奶寿辰', '1950-12-20'); // 1950 农历冬月十二
  lunarBday.isLunar = true;
  lunarBday.lunarYear = 1950;
  lunarBday.lunarMonth = 11;
  lunarBday.lunarDay = 12;
  lunarBday.repeat = 'yearly';
  lunarBday.categoryId = 'bday';
  const loveUp = makeEv('e_love', '在一起', '2023-12-25');
  loveUp.direction = 'up';
  loveUp.repeat = 'none';

  const all = [singleEv, spanEv, weeklyEv, monthlyEv, lunarBday, loveUp];
  const today = { year: 2026, month: 12, day: 6 };

  // 2026-12-01 is Tuesday (weekdayIndex = 2) -> Monday start has 1 leading blank; Sunday start has 2 leading blanks
  const gridMon = buildMonthCalendarGrid(2026, 12, all, today, 'mon', 'feb28', calendarSpecialLabel);
  const gridSun = buildMonthCalendarGrid(2026, 12, all, today, 'sun', 'feb28', calendarSpecialLabel);
  eq(gridMon.weekdayHeaders[0], '一', 'Monday-first header');
  eq(gridSun.weekdayHeaders[0], '日', 'Sunday-first header');
  eq(gridMon.weeks[0][0].inMonth, false, 'Mon-start Dec 2026 col 0 is blank');
  eq(gridMon.weeks[0][1].day, 1, 'Mon-start Dec 2026 col 1 is Dec 1');
  eq(gridSun.weeks[0][2].day, 1, 'Sun-start Dec 2026 col 2 is Dec 1');

  // Check Solar Term & Festival special labels in Dec 2026 (Dec 22 = 冬至, Dec 25 = 圣诞)
  const flatCells = gridMon.weeks.reduce((acc, w) => acc.concat(w), []);
  const dec22 = flatCells.find((c) => c.isoDate === '2026-12-22');
  const dec25 = flatCells.find((c) => c.isoDate === '2026-12-25');
  ok(dec22 !== undefined && dec22.subLabel === '冬至' && dec22.isSpecialLabel, 'Dec 22 shows Solar Term 冬至');
  ok(dec25 !== undefined && dec25.subLabel === '圣诞' && dec25.isSpecialLabel, 'Dec 25 shows Festival 圣诞');

  // Check lunar birthday + single countdown both hit on 2026-12-20 (2026 农历冬月十二 = 2026-12-20)
  const dec20Hits = eventsOccurringOnDate(all, { year: 2026, month: 12, day: 20 }, 'feb28');
  const dec20Ids = dec20Hits.map((h) => h.eventId);
  ok(dec20Ids.indexOf('e_single') >= 0 && dec20Ids.indexOf('e_lunar') >= 0, 'both solar target and lunar yearly birthday hit Dec 20');

  // Check weekly hits on Dec 2, 9, 16, 23, 30
  for (const d of [2, 9, 16, 23, 30]) {
    const h = eventsOccurringOnDate(all, { year: 2026, month: 12, day: d }, 'feb28');
    ok(h.some((x) => x.eventId === 'e_week'), `weekly event hits Dec ${d}`);
  }

  // Check monthly 31st clamps to Feb 28 in non-leap year 2026, and hits Dec 31 + multi-day span hits Dec 31
  const feb28Hits = eventsOccurringOnDate(all, { year: 2026, month: 2, day: 28 }, 'feb28');
  ok(feb28Hits.some((x) => x.eventId === 'e_month'), 'monthly 31st clamps to Feb 28');
  const dec31Hits = eventsOccurringOnDate(all, { year: 2026, month: 12, day: 31 }, 'feb28');
  ok(dec31Hits.some((x) => x.eventId === 'e_month') && dec31Hits.some((x) => x.eventId === 'e_span' && x.badgeText === '第 2 / 3 天'),
    'Dec 31 has both monthly event and Day 2/3 of span');

  // Check count-up anniversary even when repeat === 'none'
  const dec25Hits = eventsOccurringOnDate(all, { year: 2026, month: 12, day: 25 }, 'feb28');
  ok(dec25Hits.some((x) => x.eventId === 'e_love' && x.badgeText === '第 3 周年'), 'count-up 3rd anniversary projected on Dec 25');
});

suite('ganzhi, zodiac, constellation & full-year age calculation', () => {
  // 1984 = 甲子鼠年
  const gz1984 = ganZhiAndZodiacOfLunarYear(1984);
  eq(gz1984.fullText, '甲子年 · 生肖鼠', '1984 is 甲子鼠');

  // Lunar New Year boundary: 2026 Spring Festival is 2026-02-17
  const eve2026 = getAlmanacProfile({ year: 2026, month: 2, day: 16 });
  const cny2026 = getAlmanacProfile({ year: 2026, month: 2, day: 17 });
  eq(eve2026.ganZhiZodiac, '乙巳年 · 生肖蛇', '2026-02-16 (Lunar Eve) is still 乙巳蛇年');
  eq(cny2026.ganZhiZodiac, '丙午年 · 生肖马', '2026-02-17 (Lunar 1/1) enters 丙午马年');

  // All 12 constellations boundary check
  eq(constellationOfSolar(1, 19), '摩羯座', 'Jan 19 Capricorn');
  eq(constellationOfSolar(1, 20), '水瓶座', 'Jan 20 Aquarius');
  eq(constellationOfSolar(2, 19), '双鱼座', 'Feb 19 Pisces');
  eq(constellationOfSolar(3, 21), '白羊座', 'Mar 21 Aries');
  eq(constellationOfSolar(4, 20), '金牛座', 'Apr 20 Taurus');
  eq(constellationOfSolar(5, 21), '双子座', 'May 21 Gemini');
  eq(constellationOfSolar(6, 22), '巨蟹座', 'Jun 22 Cancer');
  eq(constellationOfSolar(7, 23), '狮子座', 'Jul 23 Leo');
  eq(constellationOfSolar(8, 23), '处女座', 'Aug 23 Virgo');
  eq(constellationOfSolar(9, 23), '天秤座', 'Sep 23 Libra');
  eq(constellationOfSolar(10, 24), '天蝎座', 'Oct 24 Scorpio');
  eq(constellationOfSolar(11, 22), '天蝎座', 'Nov 22 Scorpio');
  eq(constellationOfSolar(11, 23), '射手座', 'Nov 23 Sagittarius');
  eq(constellationOfSolar(12, 22), '摩羯座', 'Dec 22 Capricorn');

  // Full years (周岁) before vs on birthday
  eq(computeFullYears({ year: 2000, month: 11, day: 10 }, { year: 2026, month: 11, day: 9 }), 25, 'day before 26th birthday is 25 周岁');
  eq(computeFullYears({ year: 2000, month: 11, day: 10 }, { year: 2026, month: 11, day: 10 }), 26, 'on 26th birthday is 26 周岁');

  const bdayEv = makeEv('b1', '小美生日', '2000-11-05');
  bdayEv.categoryId = 'bday';
  bdayEv.repeat = 'yearly';
  const line = formatEventAlmanacLine(bdayEv, { year: 2027, month: 11, day: 5 }, { year: 2026, month: 12, day: 6 }, 'feb28');
  ok(line.indexOf('庚辰年·生肖龙') >= 0 && line.indexOf('天蝎座') >= 0 && line.indexOf('满 26 周岁') >= 0,
    `event almanac line includes birth zodiac, Scorpio & 26 周岁: ${line}`);
});

suite('4-digit PIN lock salted SHA-256 verification', () => {
  // NIST FIPS 180-4 test vector for 'abc'
  eq(sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'SHA-256 NIST vector');

  ok(isValidPin('0429') && !isValidPin('429') && !isValidPin('12a4') && !isValidPin('12345'), 'PIN format validation');
  eq(createPinRecord('12a4'), '', 'invalid PIN rejected');

  const recA = createPinRecord('2580', 'a1b2c3d4e5f60718');
  const recB = createPinRecord('2580', 'ff00ee11dd22cc33');
  ok(hasPinRecord(recA) && hasPinRecord(recB), 'valid records produced');
  ok(recA !== recB, 'distinct salts yield distinct hashes');
  ok(verifyPin('2580', recA) && verifyPin('2580', recB), 'correct PIN verifies');
  ok(!verifyPin('2581', recA) && !verifyPin('0000', recA), 'wrong PIN rejected');
  ok(!verifyPin('2580', '') && !verifyPin('2580', 'corrupted'), 'empty or corrupted record rejected');
});
