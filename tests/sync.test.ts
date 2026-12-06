import { suite, ok, eq } from './harness';
import { Category, CountdownEvent } from '../entry/src/main/ets/common/CoreTypes';
import {
  buildBasicAuthHeader,
  encodeBase64Utf8,
  mergeSyncData,
  normalizeWebDavFileUrl,
  parseWebDavConfig
} from '../entry/src/main/ets/model/SyncProtocol';

function mkEv(id: string, title: string, updatedAt: number): CountdownEvent {
  return {
    id: id,
    title: title,
    targetDate: '2026-12-20',
    endDate: '',
    isLunar: false,
    lunarYear: 0,
    lunarMonth: 0,
    lunarDay: 0,
    isLeapMonth: false,
    direction: 'down',
    repeat: 'none',
    categoryId: 'exam',
    pinned: false,
    archived: false,
    coverId: 'b_exam_night',
    customBgPath: '',
    remindDays: [0],
    remindTime: '09:00',
    note: '',
    checklist: [],
    createdAt: 1700000000000,
    updatedAt: updatedAt,
    sortOrder: 0
  };
}

suite('WebDAV sync protocol & timestamp merge', () => {
  eq(encodeBase64Utf8('alice:secret123'), 'YWxpY2U6c2VjcmV0MTIz', 'ASCII base64');
  eq(buildBasicAuthHeader('时光用户', '口令888'), `Basic ${encodeBase64Utf8('时光用户:口令888')}`, 'UTF-8 Basic Auth');

  eq(
    normalizeWebDavFileUrl('https://dav.jianguoyun.com/dav/moment/'),
    'https://dav.jianguoyun.com/dav/moment/moment-countdown-backup.json',
    'trailing slash appends default filename'
  );
  eq(
    normalizeWebDavFileUrl('https://dav.example.com/dav/moment'),
    'https://dav.example.com/dav/moment/moment-countdown-backup.json',
    'folder URL appends default filename'
  );
  eq(
    normalizeWebDavFileUrl('https://dav.example.com/dav/my-custom.json'),
    'https://dav.example.com/dav/my-custom.json',
    'explicit file URL preserved'
  );

  const cfg = parseWebDavConfig(JSON.stringify({
    enabled: true,
    url: 'https://dav.example.com/moment/',
    username: 'u@example.com',
    password: 'app-password',
    autoSync: true,
    lastSyncAt: 999
  }));
  ok(cfg.enabled && cfg.autoSync && cfg.username === 'u@example.com', 'config parsed');
  eq(parseWebDavConfig('not-json').enabled, false, 'invalid JSON falls back cleanly');

  // Smart merge test
  const localPhoto = mkEv('e_photo', '本地相册纪念', 100);
  localPhoto.coverId = 'photo';
  localPhoto.customBgPath = '/data/storage/el2/base/files/covers/e_photo.jpg';

  const remotePhotoNewer = mkEv('e_photo', '云端改名纪念', 200);
  remotePhotoNewer.coverId = 'photo';
  remotePhotoNewer.customBgPath = ''; // remote backup strips device-specific path

  const localNewer = mkEv('e_local_wins', '本地较新', 500);
  const remoteOlder = mkEv('e_local_wins', '远端较旧', 300);
  const remoteOnly = mkEv('e_remote_new', '远端新增', 400);

  const localCats: Category[] = [{ id: 'exam', name: '考试', emoji: '📚', builtin: true, sortOrder: 0 }];
  const remoteCats: Category[] = [{ id: 'c_custom1', name: '演出', emoji: '🎵', builtin: false, sortOrder: 8 }];

  const merged = mergeSyncData([localPhoto, localNewer], localCats, [remotePhotoNewer, remoteOlder, remoteOnly], remoteCats);
  eq(merged.addedEvents, 1, '1 new remote event added');
  eq(merged.updatedEvents, 1, '1 older local event updated');
  eq(merged.addedCategories, 1, '1 custom category merged');
  eq(merged.events[0].title, '云端改名纪念', 'newer remote title applied');
  eq(merged.events[0].customBgPath, '/data/storage/el2/base/files/covers/e_photo.jpg', 'preserved local photo sandbox path');
  eq(merged.events[1].title, '本地较新', 'newer local event kept');

  const spanRemote = mkEv('e_span_sync', '期末考试周', 800);
  spanRemote.endDate = '2026-12-25';
  const mergedSpan = mergeSyncData([], localCats, [spanRemote], []);
  eq(mergedSpan.events[0].endDate, '2026-12-25', 'WebDAV merge preserves multi-day endDate');
});
