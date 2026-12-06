import { suite, ok, eq } from './harness';
import { CountdownEvent } from '../entry/src/main/ets/common/CoreTypes';
import {
  calculateDateInterval,
  calculateDateOffset,
  computeTimeProgress,
  formatDate,
  formatUnitCycle,
  nextCountUpAnniversary,
  parseDate
} from '../entry/src/main/ets/model/DateCore';
import { SolarDate, lunarToSolar, solarToLunar } from '../entry/src/main/ets/model/LunarCore';

function makeBaseEvent(targetDate: string): CountdownEvent {
  return {
    id: 'ev_1',
    title: '结婚纪念日',
    targetDate: targetDate,
    endDate: '',
    isLunar: false,
    lunarYear: 0,
    lunarMonth: 0,
    lunarDay: 0,
    isLeapMonth: false,
    direction: 'up',
    repeat: 'yearly',
    categoryId: 'love',
    pinned: false,
    archived: false,
    coverId: 'b_love_rose',
    customBgPath: '',
    remindDays: [0, 7],
    remindTime: '09:00',
    note: '',
    checklist: [],
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    sortOrder: 0
  };
}

suite('date calculator, unit cycling & lunar yearly anniversary', () => {
  // 1. Unit cycling across short & long durations
  const d1: SolarDate = { year: 2026, month: 12, day: 1 };
  const d2: SolarDate = { year: 2026, month: 12, day: 6 };
  eq(formatUnitCycle(d1, d2, 5, 0), ['5', '天'], 'mode 0 days');
  eq(formatUnitCycle(d1, d2, 5, 1), ['0', '周 5 天'], 'mode 1 short weeks');
  eq(formatUnitCycle(d1, d2, 5, 2), ['0', '个月 5 天'], 'mode 2 short months');
  eq(formatUnitCycle(d1, d2, 5, 3), ['0', '年 5 天'], 'mode 3 short years');

  const dLong: SolarDate = { year: 2028, month: 2, day: 10 };
  eq(formatUnitCycle(d1, dLong, 436, 1), ['62', '周 2 天'], 'mode 1 long weeks');
  eq(formatUnitCycle(d1, dLong, 436, 2), ['14', '个月 9 天'], 'mode 2 long months+days');
  eq(formatUnitCycle(d1, dLong, 436, 3), ['1', '年 2 个月'], 'mode 3 long years+months');

  // 2. Lunar yearly count-up anniversary (fixes solar +12 months bug!)
  // 农历 2020 年八月十五 = 公历 2020-10-01；2026 年八月十五应为公历 2026-09-25（不是 2026-10-01！）
  const lunarEv: CountdownEvent = makeBaseEvent('2020-10-01');
  lunarEv.isLunar = true;
  lunarEv.lunarYear = 2020;
  lunarEv.lunarMonth = 8;
  lunarEv.lunarDay = 15;
  const ann2026 = nextCountUpAnniversary(lunarEv, { year: 2026, month: 9, day: 1 }, 'feb28');
  ok(ann2026 !== null, 'lunar anniversary resolved');
  if (ann2026) {
    eq(ann2026.dateText, '2026-09-25', 'lunar Mid-Autumn anniversary in 2026 is 2026-09-25, not 10-01');
    eq(ann2026.years, 6, '6th lunar anniversary');
    eq(ann2026.lunarText, '八月十五', 'lunar text matches');
  }

  // 农历腊月三十遇小月（2027 农历腊月仅 29 天 -> 2028-01-25 腊月廿九）
  const eveEv: CountdownEvent = makeBaseEvent('2022-01-31');
  eveEv.isLunar = true;
  eveEv.lunarYear = 2021;
  eveEv.lunarMonth = 12;
  eveEv.lunarDay = 30;
  const annShort = nextCountUpAnniversary(eveEv, { year: 2027, month: 12, day: 15 }, 'feb28');
  ok(annShort !== null, 'short lunar month anniversary clamped');
  if (annShort) {
    eq(annShort.dateText, '2028-01-25', 'clamped 12-30 to 12-29 in lunar 2027');
  }

  // Solar Feb 29 count-up anniversary respects leapDayRule
  const leapEv: CountdownEvent = makeBaseEvent('2024-02-29');
  const feb28Ann = nextCountUpAnniversary(leapEv, { year: 2026, month: 1, day: 10 }, 'feb28');
  const mar1Ann = nextCountUpAnniversary(leapEv, { year: 2026, month: 1, day: 10 }, 'mar1');
  eq(feb28Ann ? feb28Ann.dateText : '', '2026-02-28', 'solar Feb 29 -> Feb 28');
  eq(mar1Ann ? mar1Ann.dateText : '', '2026-03-01', 'solar Feb 29 -> Mar 1');

  // 3. Date calculator: interval & offset
  const interval = calculateDateInterval(parseDate('2025-07-05'), parseDate('2026-09-15'));
  eq(interval.signedDays, 437, 'exact days between 2025-07-05 and 2026-09-15');
  eq(interval.ymdText, '1 年 2 个月 10 天', 'Y-M-D breakdown');
  eq(interval.weeksText, '62 周 3 天', 'weeks breakdown');
  ok(interval.startLunar.indexOf('农历') === 0 && interval.endLunar.indexOf('农历') === 0, 'both lunar readouts populated');

  const plus100 = calculateDateOffset(parseDate('2026-12-06'), 100);
  eq(plus100.targetDate, '2027-03-16', '+100 days from 2026-12-06');
  const minus30 = calculateDateOffset(parseDate('2026-12-06'), -30);
  eq(minus30.targetDate, '2026-11-06', '-30 days from 2026-12-06');

  // 4. Time progress Monday vs Sunday week start
  // 2026-12-06 is Sunday (weekdayIndex = 0) at 12:00:00
  const sunNoon = new Date(2026, 11, 6, 12, 0, 0);
  const progMon = computeTimeProgress(sunNoon, 'mon');
  const progSun = computeTimeProgress(sunNoon, 'sun');
  eq(progMon[0].percent, 50, 'noon is 50% of day');
  eq(progMon[1].elapsedText, '第 7 / 7 天', 'Sunday is day 7 when week starts Monday');
  eq(progSun[1].elapsedText, '第 1 / 7 天', 'Sunday is day 1 when week starts Sunday');

  // Lunar roundtrip sanity
  const l = solarToLunar({ year: 2026, month: 2, day: 17 });
  ok(l !== null && formatDate(lunarToSolar(l) as SolarDate) === '2026-02-17', '2026 Spring Festival lunar roundtrip');
});
