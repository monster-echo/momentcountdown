import { describe, it, expect } from '@ohos/hypium';
import {
  addMonths,
  calculateDateInterval,
  calculateDateOffset,
  compareEvents,
  computeView,
  daysInMonth,
  diffDays,
  formatDate,
  formatDisplayDate,
  formatUnitCycle,
  isLeapYear,
  nextCountUpAnniversary,
  parseDate,
  resolveOccurrence,
  weekdayIndex
} from '../main/ets/model/DateCalc';
import {
  LunarDate,
  LunarMonthInfo,
  SolarDate,
  clampLunarDate,
  fromDayNumber,
  leapMonthOf,
  lunarDateText,
  lunarMonthsOfYear,
  lunarToSolar,
  lunarYearDays,
  solarToLunar,
  toDayNumber
} from '../main/ets/model/LunarCalendar';
import { computeAnniversaryMilestones, computeCountdownCheckpoints } from '../main/ets/model/Milestones';
import { solarTermsOfYear, upcomingSolarTermsAndFestivals } from '../main/ets/model/SolarTerms';
import { exportEventsToIcs, parseIcsToEvents } from '../main/ets/model/IcsCodec';
import { buildShareCodeMessage, decodeShareCode } from '../main/ets/model/ShareCode';
import { normalizeWebDavFileUrl } from '../main/ets/model/SyncProtocol';
import { buildMonthCalendarGrid, eventsOccurringOnDate } from '../main/ets/model/DateCalc';
import { calendarSpecialLabel } from '../main/ets/model/SolarTerms';
import { constellationOfSolar, ganZhiAndZodiacOfLunarYear, getAlmanacProfile } from '../main/ets/model/AlmanacInfo';
import { createPinRecord, sha256Hex, verifyPin } from '../main/ets/model/PinLock';
import { CountdownEvent, EventDirection, EventRepeat } from '../main/ets/common/Types';

function solar(year: number, month: number, day: number): SolarDate {
  return { year: year, month: month, day: day };
}

function lunar(year: number, month: number, day: number, isLeap: boolean): LunarDate {
  return { year: year, month: month, day: day, isLeap: isLeap };
}

function dateText(date: SolarDate): string {
  return formatDate(date);
}

/** 一条「考研」式倒数日，createdAt 固定 2026-11-18 12:00（本地时区）。 */
function makeEvent(targetDate: string): CountdownEvent {
  return {
    id: 'e1',
    title: '考研',
    targetDate: targetDate,
    endDate: '',
    isLunar: false,
    lunarYear: 0,
    lunarMonth: 0,
    lunarDay: 0,
    isLeapMonth: false,
    direction: 'down' as EventDirection,
    repeat: 'none' as EventRepeat,
    categoryId: 'exam',
    pinned: false,
    archived: false,
    coverId: 'b_exam_night',
    customBgPath: '',
    remindDays: [0],
    remindTime: '09:00',
    note: '',
    checklist: [],
    createdAt: new Date(2026, 10, 18, 12, 0, 0).getTime(),
    updatedAt: 0,
    sortOrder: 0
  };
}

export default function localUnitTest() {
  describe('momentDateMath', () => {
    it('knowsLeapYearsAndMonthLengths', 0, () => {
      expect(isLeapYear(2024)).assertTrue();
      expect(isLeapYear(2026)).assertFalse();
      expect(isLeapYear(1900)).assertFalse();
      expect(isLeapYear(2000)).assertTrue();
      expect(daysInMonth(2026, 2)).assertEqual(28);
      expect(daysInMonth(2024, 2)).assertEqual(29);
      expect(daysInMonth(2026, 4)).assertEqual(30);
      expect(daysInMonth(2026, 12)).assertEqual(31);
    });

    it('clampsMonthArithmeticToMonthEnd', 0, () => {
      expect(dateText(addMonths(solar(2026, 1, 31), 1))).assertEqual('2026-02-28');
      expect(dateText(addMonths(solar(2024, 1, 31), 1))).assertEqual('2024-02-29');
      expect(dateText(addMonths(solar(2026, 12, 15), 1))).assertEqual('2027-01-15');
      expect(dateText(addMonths(solar(2026, 3, 31), -1))).assertEqual('2026-02-28');
    });

    it('computesWeekdayAndDisplayText', 0, () => {
      expect(weekdayIndex(solar(2026, 12, 20))).assertEqual(0);
      expect(weekdayIndex(solar(2026, 11, 28))).assertEqual(6);
      expect(formatDisplayDate(solar(2026, 12, 20))).assertEqual('2026.12.20 周日');
      expect(formatDisplayDate(solar(2026, 11, 28))).assertEqual('2026.11.28 周六');
    });

    it('roundTripsDayNumbersAndParsesText', 0, () => {
      const samples: SolarDate[] = [
        solar(1900, 1, 31), solar(2000, 2, 29), solar(2026, 11, 28), solar(2100, 12, 31)
      ];
      for (const date of samples) {
        expect(dateText(fromDayNumber(toDayNumber(date)))).assertEqual(dateText(date));
      }
      expect(dateText(parseDate('2026-1-5'))).assertEqual('2026-01-05');
      expect(diffDays(solar(2026, 11, 28), solar(2026, 12, 20))).assertEqual(22);
      expect(diffDays(solar(2026, 12, 20), solar(2026, 11, 28))).assertEqual(-22);
    });
  });

  describe('momentRepeatRules', () => {
    it('keepsNonRepeatingTarget', 0, () => {
      const event: CountdownEvent = makeEvent('2026-12-20');
      expect(dateText(resolveOccurrence(event, solar(2026, 11, 28), 'feb28'))).assertEqual('2026-12-20');
      expect(dateText(resolveOccurrence(event, solar(2027, 1, 1), 'feb28'))).assertEqual('2026-12-20');
    });

    it('rollsWeeklyAndMonthlyForward', 0, () => {
      const weekly: CountdownEvent = makeEvent('2026-11-20');
      weekly.repeat = 'weekly';
      expect(dateText(resolveOccurrence(weekly, solar(2026, 11, 28), 'feb28'))).assertEqual('2026-12-04');

      const monthly: CountdownEvent = makeEvent('2026-01-31');
      monthly.repeat = 'monthly';
      expect(dateText(resolveOccurrence(monthly, solar(2026, 2, 28), 'feb28'))).assertEqual('2026-02-28');
      expect(dateText(resolveOccurrence(monthly, solar(2026, 4, 1), 'feb28'))).assertEqual('2026-04-30');
      expect(dateText(resolveOccurrence(monthly, solar(2026, 6, 15), 'feb28'))).assertEqual('2026-06-30');
    });

    it('handlesLeapDayBirthdayRule', 0, () => {
      const event: CountdownEvent = makeEvent('2024-02-29');
      event.repeat = 'yearly';
      const today: SolarDate = solar(2026, 11, 28);
      expect(dateText(resolveOccurrence(event, today, 'feb28'))).assertEqual('2027-02-28');
      expect(dateText(resolveOccurrence(event, today, 'mar1'))).assertEqual('2027-03-01');
    });

    it('resolvesLunarBirthdayWithClamp', 0, () => {
      const event: CountdownEvent = makeEvent('1990-10-03');
      event.isLunar = true;
      event.lunarYear = 1990;
      event.lunarMonth = 8;
      event.lunarDay = 15;
      event.isLeapMonth = false;
      event.repeat = 'yearly';
      const today: SolarDate = solar(2026, 9, 20);
      expect(dateText(resolveOccurrence(event, today, 'feb28'))).assertEqual('2026-09-25');

      const view = computeView(event, today, 'day1', 'feb28');
      expect(view.occurrenceIndex).assertEqual(37);
      expect(view.lunarText).assertEqual('八月十五');

      const shortMonth: CountdownEvent = makeEvent('1990-01-01');
      shortMonth.isLunar = true;
      shortMonth.lunarYear = 1990;
      shortMonth.lunarMonth = 12;
      shortMonth.lunarDay = 30;
      shortMonth.repeat = 'yearly';
      expect(dateText(resolveOccurrence(shortMonth, solar(2027, 12, 1), 'feb28'))).assertEqual('2028-01-25');
    });

    it('computesLunarCountUpAnniversaryInLunarCalendar', 0, () => {
      const upLunar: CountdownEvent = makeEvent('2020-10-01');
      upLunar.direction = 'up';
      upLunar.repeat = 'yearly';
      upLunar.isLunar = true;
      upLunar.lunarYear = 2020;
      upLunar.lunarMonth = 8;
      upLunar.lunarDay = 15;
      const ann = nextCountUpAnniversary(upLunar, solar(2026, 9, 1), 'feb28');
      expect(ann !== null).assertTrue();
      if (ann) {
        expect(ann.dateText).assertEqual('2026-09-25');
        expect(ann.years).assertEqual(6);
      }
    });
  });

  describe('momentEventView', () => {
    const today: SolarDate = solar(2026, 11, 28);

    it('computesCountdownStates', 0, () => {
      const future = computeView(makeEvent('2026-12-20'), today, 'day1', 'feb28');
      expect(future.state).assertEqual('future');
      expect(future.days).assertEqual(22);
      expect(future.numberText).assertEqual('22');
      expect(future.captionText).assertEqual('还有 · 天');
      expect(future.dateText).assertContain('2026.12.20 周日');

      const todayView = computeView(makeEvent('2026-11-28'), today, 'day1', 'feb28');
      expect(todayView.state).assertEqual('today');
      expect(todayView.days).assertEqual(0);
      expect(todayView.numberText).assertEqual('今天');

      const past = computeView(makeEvent('2026-11-01'), today, 'day1', 'feb28');
      expect(past.state).assertEqual('past');
      expect(past.days).assertEqual(27);
      expect(past.captionText).assertEqual('已过 · 可转正数');
    });

    it('computesUpCountingModes', 0, () => {
      const up: CountdownEvent = makeEvent('2026-11-01');
      up.direction = 'up';
      expect(computeView(up, today, 'day1', 'feb28').days).assertEqual(28);
      expect(computeView(up, today, 'day0', 'feb28').days).assertEqual(27);

      const pending: CountdownEvent = makeEvent('2026-12-01');
      pending.direction = 'up';
      const pendingView = computeView(pending, today, 'day1', 'feb28');
      expect(pendingView.state).assertEqual('upPending');
      expect(pendingView.days).assertEqual(3);
      expect(pendingView.captionText).assertEqual('还有 · 天');
    });

    it('computesProgressAndYearlyMilestone', 0, () => {
      const view = computeView(makeEvent('2026-12-28'), today, 'day1', 'feb28');
      expect(view.totalDays).assertEqual(40);
      expect(view.elapsedDays).assertEqual(10);
      expect(view.progressPercent).assertEqual(25);

      const yearly: CountdownEvent = makeEvent('2020-07-05');
      yearly.repeat = 'yearly';
      const yearlyView = computeView(yearly, today, 'day1', 'feb28');
      expect(dateText(yearlyView.occurrence)).assertEqual('2027-07-05');
      expect(yearlyView.occurrenceIndex).assertEqual(8);
      expect(yearlyView.progressPercent).assertEqual(0);
    });

    it('sortsPinnedTodayFutureAndPast', 0, () => {
      const pinned: CountdownEvent = makeEvent('2026-11-01');
      pinned.pinned = true;
      const todayEvent: CountdownEvent = makeEvent('2026-11-28');
      const future: CountdownEvent = makeEvent('2026-12-20');
      const past: CountdownEvent = makeEvent('2026-11-10');

      const pinnedView = computeView(pinned, today, 'day1', 'feb28');
      const todayView = computeView(todayEvent, today, 'day1', 'feb28');
      const futureView = computeView(future, today, 'day1', 'feb28');
      const pastView = computeView(past, today, 'day1', 'feb28');

      expect(compareEvents(pinnedView, futureView) < 0).assertTrue();
      expect(compareEvents(todayView, futureView) < 0).assertTrue();
      expect(compareEvents(pastView, futureView) > 0).assertTrue();

      const first: CountdownEvent = makeEvent('2026-12-20');
      first.sortOrder = 1;
      const second: CountdownEvent = makeEvent('2026-12-21');
      second.sortOrder = 2;
      expect(compareEvents(computeView(first, today, 'day1', 'feb28'),
        computeView(second, today, 'day1', 'feb28')) < 0).assertTrue();
    });

    it('cyclesUnitsAcrossModes', 0, () => {
      const pair1 = formatUnitCycle(solar(2026, 11, 28), solar(2026, 12, 20), 22, 1);
      expect(pair1[0]).assertEqual('3');
      expect(pair1[1]).assertEqual('周 1 天');
      const pair2 = formatUnitCycle(solar(2026, 1, 1), solar(2027, 3, 5), 428, 3);
      expect(pair2[0]).assertEqual('1');
      expect(pair2[1]).assertEqual('年 2 个月');
    });
  });

  describe('momentLunarTable', () => {
    it('convertsKnownSolarDates', 0, () => {
      const spring: LunarDate = solarToLunar(solar(2026, 2, 17)) as LunarDate;
      expect(spring.year).assertEqual(2026);
      expect(spring.month).assertEqual(1);
      expect(spring.day).assertEqual(1);
      expect(spring.isLeap).assertFalse();

      const winter: LunarDate = solarToLunar(solar(2026, 12, 20)) as LunarDate;
      expect(winter.month).assertEqual(11);
      expect(winter.day).assertEqual(12);
      expect(lunarDateText(winter)).assertEqual('冬月十二');

      const leap: LunarDate = solarToLunar(solar(2025, 7, 25)) as LunarDate;
      expect(leap.month).assertEqual(6);
      expect(leap.day).assertEqual(1);
      expect(leap.isLeap).assertTrue();

      const eve: LunarDate = solarToLunar(solar(2027, 2, 5)) as LunarDate;
      expect(eve.year).assertEqual(2026);
      expect(eve.month).assertEqual(12);
      expect(eve.day).assertEqual(29);
    });

    it('convertsBackFromLunarAndRejectsInvalid', 0, () => {
      expect(dateText(lunarToSolar(lunar(2026, 11, 12, false)) as SolarDate)).assertEqual('2026-12-20');
      expect(dateText(lunarToSolar(lunar(2025, 6, 1, true)) as SolarDate)).assertEqual('2025-07-25');
      expect(lunarToSolar(lunar(2027, 12, 30, false))).assertNull();
      expect(lunarToSolar(lunar(2026, 6, 1, true))).assertNull();
      expect(solarToLunar(solar(1899, 12, 31))).assertNull();
    });

    it('reportsLunarYearShape', 0, () => {
      expect(lunarYearDays(2025)).assertEqual(384);
      expect(lunarYearDays(2026)).assertEqual(354);
      expect(leapMonthOf(2025)).assertEqual(6);
      expect(leapMonthOf(2026)).assertEqual(0);
      const months: LunarMonthInfo[] = lunarMonthsOfYear(2025);
      expect(months.length).assertEqual(13);
      expect(months[6].isLeap).assertTrue();
      expect(months[6].month).assertEqual(6);
    });

    it('clampsLeapMonthAndShortMonth', 0, () => {
      const shortMonth: LunarDate = clampLunarDate(lunar(2027, 12, 30, false), 2027);
      expect(shortMonth.month).assertEqual(12);
      expect(shortMonth.day).assertEqual(29);
      expect(shortMonth.isLeap).assertFalse();

      const plainMonth: LunarDate = clampLunarDate(lunar(2026, 6, 12, true), 2026);
      expect(plainMonth.month).assertEqual(6);
      expect(plainMonth.day).assertEqual(12);
      expect(plainMonth.isLeap).assertFalse();

      const keepLeap: LunarDate = clampLunarDate(lunar(2025, 6, 12, true), 2025);
      expect(keepLeap.isLeap).assertTrue();
    });

    it('roundTripsEveryLunarYearInRange', 0, () => {
      for (let year: number = 1901; year <= 2099; year++) {
        const first: SolarDate | null = lunarToSolar(lunar(year, 1, 1, false));
        expect(first !== null).assertTrue();
        const back: LunarDate | null = solarToLunar(first as SolarDate);
        expect(back !== null).assertTrue();
        const lunarBack: LunarDate = back as LunarDate;
        expect(lunarBack.year).assertEqual(year);
        expect(lunarBack.month).assertEqual(1);
        expect(lunarBack.day).assertEqual(1);
      }
    });
  });

  describe('momentToolsAndCodecs', () => {
    it('computesMilestonesAndCheckpoints', 0, () => {
      const up: CountdownEvent = makeEvent('2026-01-01');
      up.direction = 'up';
      const ms = computeAnniversaryMilestones(up, solar(2026, 5, 1), 'day1', 'feb28');
      expect(ms.length).assertEqual(13);
      expect(ms[0].solarDate).assertEqual('2026-04-10');

      const cps = computeCountdownCheckpoints(makeEvent('2026-12-20'), solar(2026, 12, 6), 'feb28');
      expect(cps.length).assertEqual(7);
    });

    it('computesSolarTermsAndCalculator', 0, () => {
      const terms = solarTermsOfYear(2026);
      expect(terms.length).assertEqual(24);
      expect(terms[2].dateText).assertEqual('2026-02-04');
      expect(terms[23].dateText).assertEqual('2026-12-22');

      const upcoming = upcomingSolarTermsAndFestivals(solar(2026, 12, 6));
      expect(upcoming.length > 35).assertTrue();
      expect(upcoming[0].name).assertEqual('大雪');

      const interval = calculateDateInterval(solar(2026, 1, 1), solar(2026, 4, 11));
      expect(interval.absDays).assertEqual(100);
      const offset = calculateDateOffset(solar(2026, 12, 6), 100);
      expect(offset.targetDate).assertEqual('2027-03-16');
    });

    it('roundTripsIcsShareCodeAndWebDavUrl', 0, () => {
      const ev: CountdownEvent = makeEvent('2026-12-20');
      ev.note = '冲刺政治与数学';
      ev.checklist = [{ id: 'c1', text: '打印准考证', done: false }];

      const ics = exportEventsToIcs([ev]);
      const backIcs = parseIcsToEvents(ics);
      expect(backIcs.length).assertEqual(1);
      expect(backIcs[0].title).assertEqual('考研');
      expect(backIcs[0].checklist.length).assertEqual(1);

      const msg = buildShareCodeMessage(ev, '还有 14 天', '时光倒数');
      const backShare = decodeShareCode(msg, 'new_id');
      expect(backShare !== null).assertTrue();
      if (backShare) {
        expect(backShare.title).assertEqual('考研');
        expect(backShare.checklist.length).assertEqual(1);
      }

      expect(normalizeWebDavFileUrl('https://dav.example.com/moment/'))
        .assertEqual('https://dav.example.com/moment/moment-countdown-backup.json');
    });

    it('supportsMultiDayEndDateCalendarAlmanacAndPinLock', 0, () => {
      // 1. Multi-day endDate
      const spanEv: CountdownEvent = makeEvent('2026-12-10');
      spanEv.endDate = '2026-12-14';
      const day2 = computeView(spanEv, solar(2026, 12, 11), 'day1', 'feb28');
      expect(day2.inSpan).assertTrue();
      expect(day2.spanDayIndex).assertEqual(2);
      expect(day2.spanTotalDays).assertEqual(5);
      expect(day2.spanRemainDays).assertEqual(3);
      expect(day2.spanStatusText).assertEqual('进行中 · 第 2 / 5 天（还剩 3 天结束）');

      const spanIcs = parseIcsToEvents(exportEventsToIcs([spanEv]));
      expect(spanIcs[0].endDate).assertEqual('2026-12-14');

      // 2. Monthly calendar projection
      const grid = buildMonthCalendarGrid(2026, 12, [spanEv], solar(2026, 12, 6), 'mon', 'feb28', calendarSpecialLabel);
      expect(grid.weekdayHeaders[0]).assertEqual('一');
      const hits = eventsOccurringOnDate([spanEv], solar(2026, 12, 12), 'feb28');
      expect(hits.length).assertEqual(1);
      expect(hits[0].badgeText).assertEqual('第 3 / 5 天');

      // 3. GanZhi, Zodiac & Constellation
      expect(ganZhiAndZodiacOfLunarYear(2026).fullText).assertEqual('丙午年 · 生肖马');
      expect(constellationOfSolar(11, 8)).assertEqual('天蝎座');
      const profile = getAlmanacProfile(solar(2026, 2, 16));
      expect(profile.ganZhiZodiac).assertEqual('乙巳年 · 生肖蛇');

      // 4. PIN hash & verification
      expect(sha256Hex('abc')).assertEqual('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
      const pinRec = createPinRecord('1357', '1234567890abcdef');
      expect(verifyPin('1357', pinRec)).assertTrue();
      expect(verifyPin('2468', pinRec)).assertFalse();
    });
  });
}
