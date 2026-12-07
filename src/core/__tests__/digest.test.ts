// Expected figures: items/FEAT-001-S1/scenarios S-01 (FIPS 180-4 / NIST examples), S-02
// (RFC 4231 cases 1 to 7) and S-03 (stableStringify), settled at the scenarios gate.

import { hmacSha256Hex, sha256Hex, stableStringify, utf8Bytes } from '../digest';

const ascii = (s: string): Uint8Array => Uint8Array.from(s, (c) => c.charCodeAt(0));
const repeat = (byte: number, n: number): Uint8Array => new Uint8Array(n).fill(byte);

describe('[logic] sha256Hex', () => {
  it('[S-01 A] abc, as a string and as bytes', () => {
    const expected = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
    expect(sha256Hex('abc')).toBe(expected);
    expect(sha256Hex(Uint8Array.of(0x61, 0x62, 0x63))).toBe(expected);
  });

  it('[S-01 B] the empty message', () => {
    const expected = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    expect(sha256Hex('')).toBe(expected);
    expect(sha256Hex(new Uint8Array(0))).toBe(expected);
  });

  it('[S-01 C] the 448-bit two-block message', () => {
    expect(sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')).toBe(
      '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
    );
  });

  it('[S-01 D] one million a, as a string and as bytes', () => {
    const expected = 'cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0';
    expect(sha256Hex('a'.repeat(1_000_000))).toBe(expected);
    expect(sha256Hex(repeat(0x61, 1_000_000))).toBe(expected);
    // No state is kept between calls.
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('[S-01 E] a precomposed e-acute is hashed as its UTF-8 bytes', () => {
    const expected = '4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c';
    expect(sha256Hex('é')).toBe(expected);
    expect(sha256Hex(Uint8Array.of(0xc3, 0xa9))).toBe(expected);
  });

  it('[S-01 F] 2- and 3-byte UTF-8 sequences', () => {
    const text = 'héllo wörld ✓';
    expect(Array.from(utf8Bytes(text), (b) => b.toString(16).padStart(2, '0')).join('')).toBe(
      '68c3a96c6c6f2077c3b6726c6420e29c93',
    );
    expect(sha256Hex(text)).toBe('c2a59c71097b678dc5af2eb1f98ddc575b63948b0fa6740071a945673aaada4d');
  });

  it('[logic] returns 64 lowercase hex characters and leaves the input unchanged', () => {
    const input = Uint8Array.of(1, 2, 3);
    expect(sha256Hex(input)).toMatch(/^[0-9a-f]{64}$/);
    expect(Array.from(input)).toEqual([1, 2, 3]);
  });

  it('[logic] encodes a 4-byte code point and a lone surrogate as TextEncoder does', () => {
    expect(Array.from(utf8Bytes('\u{1F600}'))).toEqual([0xf0, 0x9f, 0x98, 0x80]);
    expect(Array.from(utf8Bytes('a\ud800b'))).toEqual([0x61, 0xef, 0xbf, 0xbd, 0x62]);
  });

  it('[logic] pads correctly at the 55, 56 and 64 byte block edges', () => {
    // Values from NIST SHA2_Additional.pdf (55, 56 and 64 zero bytes), recorded in REVIEW.md.
    expect(sha256Hex(new Uint8Array(55))).toBe('02779466cdec163811d078815c633f21901413081449002f24aa3e80f0b88ef7');
    expect(sha256Hex(new Uint8Array(56))).toBe('d4817aa5497628e7c77e6b606107042bbba3130888c5f47a375e6179be789fbb');
    expect(sha256Hex(new Uint8Array(64))).toBe('f5a5fd42d16a20302798ef6ed309979b43003d2320d9f0e8ea9831a92759fb4b');
  });
});

describe('[logic] hmacSha256Hex (RFC 4231)', () => {
  const cases: Array<[string, Uint8Array, Uint8Array | string, string]> = [
    ['1', repeat(0x0b, 20), 'Hi There', 'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7'],
    ['2', ascii('Jefe'), 'what do ya want for nothing?', '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843'],
    ['3', repeat(0xaa, 20), repeat(0xdd, 50), '773ea91e36800e46854db8ebd09181a72959098b3ef8c122d9635514ced565fe'],
    [
      '4',
      Uint8Array.from({ length: 25 }, (_, i) => i + 1),
      repeat(0xcd, 50),
      '82558a389a443c0ea4cc819899f2083a85f0faa3e578f8077a2e3ff46729665b',
    ],
    [
      '6',
      repeat(0xaa, 131),
      'Test Using Larger Than Block-Size Key - Hash Key First',
      '60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54',
    ],
    [
      '7',
      repeat(0xaa, 131),
      'This is a test using a larger than block-size key and a larger than block-size data. The key needs to be hashed before being used by the HMAC algorithm.',
      '9b09ffa71b942fcb27635fbcd5b0e944bfdc63644f0713938a7f51535c3a35e2',
    ],
  ];

  it.each(cases)('[S-02 case %s]', (_id, key, data, expected) => {
    expect(hmacSha256Hex(key, data)).toBe(expected);
    if (typeof data === 'string') expect(hmacSha256Hex(key, ascii(data))).toBe(expected);
  });

  it('[S-02 case 5] matches the RFC truncation; the full value is a reference-implementation figure', () => {
    const key = repeat(0x0c, 20);
    const mac = hmacSha256Hex(key, 'Test With Truncation');
    expect(mac.slice(0, 32)).toBe('a3b6167473100ee06e0c796c2955552b'); // RFC 4231, 128 bits
    expect(mac).toBe('a3b6167473100ee06e0c796c2955552bfa6f7c0a6a8aef8b93f860aab0cd20c5'); // Python hmac
    expect(hmacSha256Hex(key, ascii('Test With Truncation'))).toBe(mac);
  });

  it('[S-02] keys are not modified and different keys give different MACs', () => {
    const key = repeat(0xaa, 131);
    hmacSha256Hex(key, 'x');
    expect(key.every((b) => b === 0xaa)).toBe(true);
    expect(hmacSha256Hex(ascii('Jefe'), 'Hi There')).not.toBe(
      'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7',
    );
  });
});

describe('[logic] stableStringify', () => {
  it.each<[string, unknown, string]>([
    ['1', { b: 1, a: 2 }, '{"a":2,"b":1}'],
    ['2', { a: 1, b: { d: 4, c: 3 } }, '{"a":1,"b":{"c":3,"d":4}}'],
    ['3', { z: [3, 1, 2], a: 'x' }, '{"a":"x","z":[3,1,2]}'],
    ['4', { a: 1, b: undefined, c: 3 }, '{"a":1,"c":3}'],
    ['5', { b: undefined }, '{}'],
    ['6', {}, '{}'],
    ['8', { n: 0, t: true, f: false, s: 'a b', z: null }, '{"f":false,"n":0,"s":"a b","t":true,"z":null}'],
    ['9', { a: { y: 1, x: { q: 1, p: 2 } } }, '{"a":{"x":{"p":2,"q":1},"y":1}}'],
  ])('[S-03 %s]', (_id, input, expected) => {
    expect(stableStringify(input)).toBe(expected);
  });

  it('[S-03 7] does not depend on key insertion order', () => {
    const one: Record<string, number> = {};
    one.b = 1;
    one.a = 2;
    const two: Record<string, number> = {};
    two.a = 2;
    two.b = 1;
    expect(stableStringify(one)).toBe('{"a":2,"b":1}');
    expect(stableStringify(two)).toBe('{"a":2,"b":1}');
  });

  it('[logic] refuses values it cannot write faithfully', () => {
    expect(() => stableStringify(undefined)).toThrow(TypeError);
    expect(() => stableStringify([1, undefined])).toThrow(TypeError);
    // eslint-disable-next-line no-sparse-arrays
    expect(() => stableStringify([1, , 3])).toThrow(TypeError);
    expect(() => stableStringify({ a: Number.NaN })).toThrow(TypeError);
    expect(() => stableStringify({ a: Infinity })).toThrow(TypeError);
    expect(() => stableStringify({ a: 1n })).toThrow(TypeError);
    expect(() => stableStringify({ a: new Map() })).toThrow(TypeError);
    expect(() => stableStringify(Object.assign([1, 2], { extra: 3 }))).toThrow(TypeError);
    expect(() => stableStringify({ a: 1, [Symbol('s')]: 2 })).toThrow(TypeError);
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    expect(() => stableStringify(loop)).toThrow(TypeError);
  });

  it('[logic] writes -0 as 0 and escapes strings as JSON does', () => {
    expect(stableStringify({ a: -0, s: 'q"\n' })).toBe('{"a":0,"s":"q\\"\\n"}');
    expect(stableStringify(Object.assign(Object.create(null), { b: 2, a: 1 }))).toBe('{"a":1,"b":2}');
  });
});
