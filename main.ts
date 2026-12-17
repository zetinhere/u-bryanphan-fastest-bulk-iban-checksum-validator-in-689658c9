// Fastest Bulk IBAN Checksum Validator (Node, main.ts)
// One pass over the input bytes, no per-line indexOf for clean lines:
// spaces skipped, a-z upper-cased via (c|32), adjacent alphanumeric pairs
// consumed in one step, and mod-97 accumulated for the body (chars from
// position 4 on) with the first four characters appended at the end,
// which is exactly the rearranged IBAN number. The remainder is only
// reduced once it passes 8e11: the largest step multiplies by 10000
// (two letters), so it stays below 8e15 < 2^53 and every integer and
// the % 97 stay exact. No BigInt, no regex, no per-line allocation;
// answers are written into one preallocated Buffer.
// CPU time counts every thread, so keep GC and recompilation off
// background threads: on a 1-CPU run they only contend with the loop.
require('node:v8').setFlagsFromString(
  '--no-incremental-marking --no-concurrent-marking ' +
  '--no-concurrent-recompilation --no-concurrent-sweeping ' +
  '--no-parallel-scavenge --no-parallel-marking ' +
  '--no-concurrent-sparkplug --no-concurrent-osr');
const { readFileSync, readdirSync, writeFileSync } = require('node:fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
let buf = readFileSync(inDir + '/' + name);
// The spec ends every line with LF; guard anyway so lookahead never
// runs off the end on a final unterminated line.
if (buf.length && buf[buf.length - 1] !== 10) {
  buf = Buffer.concat([buf, Buffer.from([10])]);
}
const n = buf.length;

let cap = (n >> 1) + 1024;
let out = Buffer.allocUnsafe(cap);
let o = 0;

let i = 0;
while (i < n) {
  let c1 = 88; // X, until two leading letters prove otherwise
  let c2 = 88;
  let valid = 0;
  let l1 = (buf[i] | 32) - 97;
  let l2 = 0;
  let d1 = 0;
  let d2 = 0;
  let body = -1;

  // Fast header: compact LLDD at the very start of the line (most lines).
  if ((l1 >>> 0) < 26) {
    l2 = (buf[i + 1] | 32) - 97;
    d1 = buf[i + 2] - 48;
    d2 = buf[i + 3] - 48;
    if ((l2 >>> 0) < 26 && (d1 >>> 0) < 10 && (d2 >>> 0) < 10) {
      body = i + 4;
    }
  }
  if (body >= 0) {
    c1 = l1 + 65;
    c2 = l2 + 65;
  } else {
    // Generic header: spaces may sit anywhere, case may be mixed.
    while (buf[i] === 32) i++;
    l1 = (buf[i] | 32) - 97;
    if ((l1 >>> 0) >= 26) {
      i = buf[i] === 10 ? i + 1 : buf.indexOf(10, i) + 1 || n;
    } else {
      i++;
      while (buf[i] === 32) i++;
      l2 = (buf[i] | 32) - 97;
      if ((l2 >>> 0) >= 26) {
        i = buf[i] === 10 ? i + 1 : buf.indexOf(10, i) + 1 || n;
      } else {
        c1 = l1 + 65;
        c2 = l2 + 65;
        i++;
        while (buf[i] === 32) i++;
        d1 = buf[i] - 48;
        if ((d1 >>> 0) < 10) {
          i++;
          while (buf[i] === 32) i++;
          d2 = buf[i] - 48;
          if ((d2 >>> 0) < 10) body = i + 1;
        }
        if (body < 0) {
          i = buf[i] === 10 ? i + 1 : buf.indexOf(10, i) + 1 || n;
        }
      }
    }
  }

  if (body >= 0) {
    let pos = 4; // stripped length so far
    let rem = 0;
    let bad = 0;
    let p = body;
    for (;;) {
      const c = buf[p];
      if (c >= 48 && c <= 57) {
        const cn = buf[p + 1];
        if (cn >= 48 && cn <= 57) {
          rem = rem * 100 + (c - 48) * 10 + cn - 48;
          if (rem > 800000000000) rem %= 97;
          p += 2;
          pos += 2;
          if (pos > 34) { bad = 1; break; }
          continue;
        }
        const ln = (cn | 32) - 97;
        if ((ln >>> 0) < 26) {
          rem = rem * 1000 + (c - 48) * 100 + ln + 10;
          if (rem > 800000000000) rem %= 97;
          p += 2;
          pos += 2;
          if (pos > 34) { bad = 1; break; }
          continue;
        }
        rem = rem * 10 + c - 48;
        if (rem > 800000000000) rem %= 97;
      } else if (c === 10) {
        break;
      } else if (c === 32) {
        p++;
        continue;
      } else {
        const l = (c | 32) - 97;
        if ((l >>> 0) >= 26) { bad = 1; break; }
        const cn = buf[p + 1];
        if (cn >= 48 && cn <= 57) {
          rem = rem * 1000 + (l + 10) * 10 + cn - 48;
          if (rem > 800000000000) rem %= 97;
          p += 2;
          pos += 2;
          if (pos > 34) { bad = 1; break; }
          continue;
        }
        const ln = (cn | 32) - 97;
        if ((ln >>> 0) < 26) {
          rem = rem * 10000 + (l + 10) * 100 + ln + 10;
          if (rem > 800000000000) rem %= 97;
          p += 2;
          pos += 2;
          if (pos > 34) { bad = 1; break; }
          continue;
        }
        rem = rem * 100 + l + 10;
        if (rem > 800000000000) rem %= 97;
      }
      p++;
      if (++pos > 34) { bad = 1; break; }
    }
    if (bad) {
      i = buf.indexOf(10, p) + 1 || n;
    } else {
      i = p + 1;
      if (pos >= 15) {
        rem %= 97;
        rem = rem * 100 + l1 + 10;
        rem = rem * 100 + l2 + 10;
        rem = rem * 10 + d1;
        rem = rem * 10 + d2;
        if (rem % 97 === 1) valid = 1;
      }
    }
  }

  if (o + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2);
    out.copy(bigger, 0, 0, o);
    out = bigger;
    cap *= 2;
  }
  out[o++] = c1;
  out[o++] = c2;
  if (valid) {
    out[o++] = 32; out[o++] = 86; out[o++] = 65; out[o++] = 76;
    out[o++] = 73; out[o++] = 68; out[o++] = 10;
  } else {
    out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
    out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
    out[o++] = 10;
  }
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
