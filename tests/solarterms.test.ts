import { suite, ok, eq } from './harness';
import { solarTermsOfYear, upcomingSolarTermsAndFestivals } from '../entry/src/main/ets/model/SolarTerms';

suite('24 solar terms & traditional/solar festivals', () => {
  const terms2025 = solarTermsOfYear(2025);
  eq(terms2025.length, 24, '24 solar terms in 2025');
  eq(terms2025[0].name, '小寒', 'starts with Xiaohan');
  eq(terms2025[0].dateText, '2025-01-05', '2025 小寒 01-05');
  eq(terms2025[2].dateText, '2025-02-03', '2025 立春 02-03');
  eq(terms2025[6].dateText, '2025-04-04', '2025 清明 04-04');
  eq(terms2025[23].dateText, '2025-12-21', '2025 冬至 12-21');

  const terms2026 = solarTermsOfYear(2026);
  eq(terms2026[2].dateText, '2026-02-04', '2026 立春 02-04');
  eq(terms2026[6].dateText, '2026-04-05', '2026 清明 04-05');
  eq(terms2026[11].dateText, '2026-06-21', '2026 夏至 06-21');
  eq(terms2026[17].dateText, '2026-09-23', '2026 秋分 09-23');
  eq(terms2026[23].dateText, '2026-12-22', '2026 冬至 12-22');

  const terms2027 = solarTermsOfYear(2027);
  eq(terms2027[3].dateText, '2027-02-19', '2027 雨水 02-19');
  eq(terms2027[4].dateText, '2027-03-06', '2027 惊蛰 03-06');
  eq(terms2027[5].dateText, '2027-03-21', '2027 春分 03-21');

  // Upcoming list from 2026-12-06: 大雪 (2026-12-07) should be 1 day away!
  const upcoming = upcomingSolarTermsAndFestivals({ year: 2026, month: 12, day: 6 });
  ok(upcoming.length >= 40, 'all 24 solar terms + lunar & solar festivals returned');
  eq(upcoming[0].name, '大雪', 'nearest term after 2026-12-06 is 大雪');
  eq(upcoming[0].daysUntil, 1, '大雪 is 1 day away on 2026-12-07');

  // Verify 2027 Spring Festival (2027-02-06) and 2026 Lunar New Year Eve (2027-02-05, 29-day 腊月!)
  const chuxi = upcoming.find((e) => e.name === '除夕');
  const chunjie = upcoming.find((e) => e.name === '春节');
  ok(chuxi !== undefined && chuxi.solarDate === '2027-02-05', '除夕 in 29-day lunar month 2026 is 2027-02-05');
  ok(chunjie !== undefined && chunjie.solarDate === '2027-02-06', '2027 春节 is 2027-02-06');

  // Sorted monotonically by daysUntil
  let sorted = true;
  for (let i = 1; i < upcoming.length; i++) {
    if (upcoming[i].daysUntil < upcoming[i - 1].daysUntil) {
      sorted = false;
    }
  }
  ok(sorted, 'upcoming entries sorted ascending by daysUntil');
});
