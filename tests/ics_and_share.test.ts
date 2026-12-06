import { suite, ok, eq } from './harness';
import { CountdownEvent } from '../entry/src/main/ets/common/CoreTypes';
import { exportEventsToIcs, parseIcsToEvents } from '../entry/src/main/ets/model/IcsCodec';
import { buildShareCodeMessage, decodeShareCode, encodeShareCode } from '../entry/src/main/ets/model/ShareCode';

function richEvent(): CountdownEvent {
  return {
    id: 'ev_rich_01',
    title: '妈妈生日',
    targetDate: '1990-10-03',
    endDate: '',
    isLunar: true,
    lunarYear: 1990,
    lunarMonth: 8,
    lunarDay: 15,
    isLeapMonth: false,
    direction: 'down',
    repeat: 'yearly',
    categoryId: 'bday',
    pinned: true,
    archived: false,
    coverId: 'i_bday_cake',
    customBgPath: '',
    remindDays: [0, 3, 7],
    remindTime: '08:30',
    note: '订鲜花与无糖蛋糕，提前订餐厅；注意备注里有逗号,分号;和换行\n第二行提醒',
    checklist: [
      { id: 'c1', text: '预订餐厅包厢', done: true },
      { id: 'c2', text: '买生日蛋糕', done: false }
    ],
    createdAt: 1700000000000,
    updatedAt: 1700000050000,
    sortOrder: 0
  };
}

suite('RFC 5545 .ics codec & MCD1 share code codec', () => {
  // 1. Lossless .ics round-trip
  const ev1 = richEvent();
  const ev2: CountdownEvent = {
    ...richEvent(),
    id: 'ev_weekly_02',
    title: '项目周会',
    targetDate: '2026-12-07',
    isLunar: false,
    lunarYear: 0,
    lunarMonth: 0,
    lunarDay: 0,
    direction: 'down',
    repeat: 'weekly',
    categoryId: 'work',
    pinned: false,
    remindDays: [0, 1],
    note: '',
    checklist: []
  };

  const ics = exportEventsToIcs([ev1, ev2], [{ id: 'bday', name: '生日', emoji: '🎂', builtin: true, sortOrder: 0 }], 1765000000000, '时光倒数');
  ok(ics.indexOf('BEGIN:VCALENDAR') >= 0 && ics.indexOf('END:VCALENDAR') >= 0, 'valid VCALENDAR wrapper');
  ok(ics.indexOf('RRULE:FREQ=YEARLY') >= 0 && ics.indexOf('RRULE:FREQ=WEEKLY') >= 0, 'RRULE exported');
  ok(ics.indexOf('BEGIN:VALARM') >= 0, 'VALARM exported');

  const parsed = parseIcsToEvents(ics, 1765000000000);
  eq(parsed.length, 2, 'parsed 2 events back from .ics');
  eq(parsed[0].id, 'ev_rich_01', 'preserved id');
  eq(parsed[0].title, '妈妈生日', 'preserved CJK title');
  eq(parsed[0].isLunar, true, 'preserved lunar flag');
  eq([parsed[0].lunarYear, parsed[0].lunarMonth, parsed[0].lunarDay], [1990, 8, 15], 'preserved lunar Y/M/D');
  eq(parsed[0].repeat, 'yearly', 'preserved yearly repeat');
  eq(parsed[0].remindDays, [0, 3, 7], 'preserved remindDays');
  eq(parsed[0].remindTime, '08:30', 'preserved remindTime');
  eq(parsed[0].note, ev1.note, 'unescaped commas, semicolons, newlines & folded lines');
  eq(parsed[0].checklist.length, 2, 'preserved sub-checklist in .ics');
  eq(parsed[0].checklist[0].done, true, 'preserved checklist done status');
  eq(parsed[1].repeat, 'weekly', 'preserved weekly repeat');

  // 2. External Huawei / Apple Calendar .ics import
  const externalIcs = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'UID:external-huawei-cal-9988',
    'DTSTART;VALUE=DATE:20270607',
    'SUMMARY:高考首日',
    'CATEGORIES:考试',
    'RRULE:FREQ=YEARLY',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-P7D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:PT9H0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const extParsed = parseIcsToEvents(externalIcs, 1765000000000);
  eq(extParsed.length, 1, 'parsed external calendar VEVENT');
  eq(extParsed[0].title, '高考首日', 'external summary');
  eq(extParsed[0].targetDate, '2027-06-07', 'external DTSTART');
  eq(extParsed[0].categoryId, 'exam', 'mapped external category 考试 -> exam');
  eq(extParsed[0].repeat, 'yearly', 'external RRULE YEARLY');
  eq(extParsed[0].remindDays, [0, 7], 'extracted remindDays [0, 7] from VALARM triggers');

  // 3. ShareCode MCD1 round-trip (raw code + wrapped message)
  const rawCode = encodeShareCode(ev1);
  ok(rawCode.startsWith('MCD1:'), 'share code starts with MCD1:');
  const fullMsg = buildShareCodeMessage(ev1, '还有 19 天', '时光倒数');
  const decoded = decodeShareCode(fullMsg, 'new_shared_id', 1765000000000);
  ok(decoded !== null, 'decoded share code embedded in chat copy');
  if (decoded) {
    eq(decoded.id, 'new_shared_id', 'assigned fresh event ID');
    eq(decoded.title, '妈妈生日', 'decoded title');
    eq(decoded.isLunar, true, 'decoded lunar');
    eq([decoded.lunarYear, decoded.lunarMonth, decoded.lunarDay], [1990, 8, 15], 'decoded lunar date');
    eq(decoded.checklist.length, 2, 'decoded checklist items');
    eq(decoded.note, ev1.note, 'decoded note with special chars');
  }
  eq(decodeShareCode('hello without code', 'x'), null, 'rejects text without MCD1');
  eq(decodeShareCode('MCD1:!!!invalid!!!', 'x'), null, 'rejects malformed base64');

  // 4. Multi-day endDate round-trip in .ics (DTEND + X-MCD-END-DATE + external multi-day VEVENT) and MCD1 share code
  const spanEv: CountdownEvent = {
    ...richEvent(),
    id: 'ev_span_03',
    title: '国庆川西自驾',
    targetDate: '2026-10-01',
    endDate: '2026-10-07',
    isLunar: false,
    lunarYear: 0,
    lunarMonth: 0,
    lunarDay: 0,
    direction: 'down',
    repeat: 'none',
    categoryId: 'trip'
  };
  const spanIcs = exportEventsToIcs([spanEv]);
  ok(spanIcs.indexOf('DTSTART;VALUE=DATE:20261001') >= 0, 'multi-day DTSTART');
  ok(spanIcs.indexOf('DTEND;VALUE=DATE:20261008') >= 0, 'multi-day exclusive DTEND is Oct 8');
  ok(spanIcs.indexOf('X-MCD-END-DATE:2026-10-07') >= 0, 'multi-day X-MCD-END-DATE');
  const spanBack = parseIcsToEvents(spanIcs);
  eq(spanBack[0].endDate, '2026-10-07', 'lossless endDate from .ics');

  const extSpanIcs = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'UID:ext-trip-2027',
    'DTSTART;VALUE=DATE:20270501',
    'DTEND;VALUE=DATE:20270506',
    'SUMMARY:五一假期',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const extSpanBack = parseIcsToEvents(extSpanIcs);
  eq(extSpanBack[0].targetDate, '2027-05-01', 'external multi-day start');
  eq(extSpanBack[0].endDate, '2027-05-05', 'external exclusive DTEND 05-06 -> inclusive endDate 05-05');

  const spanShare = decodeShareCode(encodeShareCode(spanEv), 'shared_span');
  ok(spanShare !== null, 'decoded multi-day share code');
  if (spanShare) {
    eq(spanShare.endDate, '2026-10-07', 'preserved endDate in MCD1 share code');
  }
});
