/**
 * 应用隐私密码锁（4 位数字 PIN）：纯离线 TypeScript 加盐多轮 SHA-256 哈希与恒定时间校验。
 * 零系统敏感权限依赖，可在 ArkTS 与宿主机 Node 单测共用。
 */

const RECORD_PREFIX: string = 'v1:';
const STRETCH_ROUNDS: number = 600;

const K: number[] = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function utf8Bytes(text: string): number[] {
  const out: number[] = [];
  for (let i: number = 0; i < text.length; i++) {
    const code: number = text.charCodeAt(i);
    if (code < 0x80) {
      out.push(code);
    } else if (code < 0x800) {
      out.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
    } else if (code >= 0xD800 && code <= 0xDBFF && i + 1 < text.length) {
      const next: number = text.charCodeAt(++i);
      const cp: number = 0x10000 + (((code & 0x3FF) << 10) | (next & 0x3FF));
      out.push(
        0xF0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3F),
        0x80 | ((cp >> 6) & 0x3F),
        0x80 | (cp & 0x3F)
      );
    } else {
      out.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
    }
  }
  return out;
}

function hex32(n: number): string {
  const u: number = n >>> 0;
  const s: string = u.toString(16);
  return '00000000'.substring(s.length) + s;
}

/** 标准 FIPS 180-4 SHA-256 十六进制摘要（小写 64 字符）。 */
export function sha256Hex(message: string): string {
  const bytes: number[] = utf8Bytes(message);
  const bitLenHi: number = Math.floor((bytes.length * 8) / 4294967296);
  const bitLenLo: number = (bytes.length * 8) >>> 0;

  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) {
    bytes.push(0);
  }
  bytes.push(
    (bitLenHi >>> 24) & 0xFF, (bitLenHi >>> 16) & 0xFF, (bitLenHi >>> 8) & 0xFF, bitLenHi & 0xFF,
    (bitLenLo >>> 24) & 0xFF, (bitLenLo >>> 16) & 0xFF, (bitLenLo >>> 8) & 0xFF, bitLenLo & 0xFF
  );

  let h0: number = 0x6a09e667;
  let h1: number = 0xbb67ae85;
  let h2: number = 0x3c6ef372;
  let h3: number = 0xa54ff53a;
  let h4: number = 0x510e527f;
  let h5: number = 0x9b05688c;
  let h6: number = 0x1f83d9ab;
  let h7: number = 0x5be0cd19;

  const w: number[] = new Array<number>(64);

  for (let offset: number = 0; offset < bytes.length; offset += 64) {
    for (let i: number = 0; i < 16; i++) {
      const j: number = offset + i * 4;
      w[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (let i: number = 16; i < 64; i++) {
      const s0: number = (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) >>> 0;
      const s1: number = (rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)) >>> 0;
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a: number = h0;
    let b: number = h1;
    let c: number = h2;
    let d: number = h3;
    let e: number = h4;
    let f: number = h5;
    let g: number = h6;
    let h: number = h7;

    for (let i: number = 0; i < 64; i++) {
      const S1: number = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
      const ch: number = ((e & f) ^ ((~e) & g)) >>> 0;
      const temp1: number = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0: number = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
      const maj: number = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2: number = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return hex32(h0) + hex32(h1) + hex32(h2) + hex32(h3) + hex32(h4) + hex32(h5) + hex32(h6) + hex32(h7);
}

/** 校验是否为合法的 4 位数字密码。 */
export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/** 生成 16 位十六进制随机盐。 */
export function generatePinSalt(nowMs: number = Date.now(), rand: number = Math.random()): string {
  const hi: number = (nowMs ^ Math.floor(rand * 0xFFFFFFFF)) >>> 0;
  const lo: number = (Math.imul(nowMs & 0xFFFFFFFF, 2654435761) ^ Math.floor(rand * 0x7FFFFFFF)) >>> 0;
  return hex32(hi) + hex32(lo);
}

function deriveDigest(pin: string, salt: string): string {
  let acc: string = sha256Hex(`moment_pin:${salt}:${pin}`);
  for (let i: number = 0; i < STRETCH_ROUNDS; i++) {
    acc = sha256Hex(`${acc}:${salt}:${pin}:${i}`);
  }
  return acc;
}

/** 创建持久化密码锁记录 `v1:<salt>:<sha256>`；非法 PIN 返回空串。 */
export function createPinRecord(pin: string, explicitSalt: string = ''): string {
  if (!isValidPin(pin)) {
    return '';
  }
  const salt: string = explicitSalt && /^[0-9a-fA-F]{8,32}$/.test(explicitSalt)
    ? explicitSalt.toLowerCase()
    : generatePinSalt();
  const digest: string = deriveDigest(pin, salt);
  return `${RECORD_PREFIX}${salt}:${digest}`;
}

/** 是否已配置有效密码锁记录。 */
export function hasPinRecord(storedRecord: string): boolean {
  if (!storedRecord || !storedRecord.startsWith(RECORD_PREFIX)) {
    return false;
  }
  const rest: string = storedRecord.substring(RECORD_PREFIX.length);
  const sep: number = rest.indexOf(':');
  return sep >= 8 && rest.length - sep - 1 === 64;
}

/** 恒定时间比较校验 4 位 PIN 是否匹配已存储的加盐哈希记录。 */
export function verifyPin(pin: string, storedRecord: string): boolean {
  if (!isValidPin(pin) || !hasPinRecord(storedRecord)) {
    return false;
  }
  const rest: string = storedRecord.substring(RECORD_PREFIX.length);
  const sep: number = rest.indexOf(':');
  const salt: string = rest.substring(0, sep);
  const expected: string = rest.substring(sep + 1).toLowerCase();
  const actual: string = deriveDigest(pin, salt);
  if (actual.length !== expected.length) {
    return false;
  }
  let diff: number = 0;
  for (let i: number = 0; i < expected.length; i++) {
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
