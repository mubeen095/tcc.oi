/* ============================================================================
 * emoji-utils.cjs — shared emoji detection and removal helpers.
 *
 * Used by the build pipeline (remove-emoji.mjs, projects directory generators)
 * so every generated or deployed page strips picture emoji consistently while
 * keeping typographic marks (arrows, checks, crosses, © ® ™).
 * ==========================================================================*/
'use strict';

const ALLOWED = new Set([
  '→', '←', '↑', '↓', '✓', '✗', '✕', '⇄', '↔', '↕', '⇒', '⇐', '↳', '↪', '⟶', '⟵',
  '©', '®', '™',
]);

const ALLOWED_LIST = [...ALLOWED];
const PLACEHOLDERS = ALLOWED_LIST.map((ch, i) => [ch, String.fromCodePoint(0xe000 + i)]);
const PLACEHOLDER_TO_CHAR = new Map(PLACEHOLDERS.map(([ch, ph]) => [ph, ch]));

/* Picture-glyph pieces: base emoji, variation selectors, ZWJ, keycaps,
   regional-indicator flags, skin tones and emoji tag sequences. */
const EMOJI_PIECE_CHARS =
  '\\p{Extended_Pictographic}\\uFE0F\\uFE0E\\u200D\\u20E3\\u{1F1E6}-\\u{1F1FF}\\u{1F3FB}-\\u{1F3FF}\\u{E0020}-\\u{E007E}';
const EMOJI_PIECE_RE = new RegExp(`[${EMOJI_PIECE_CHARS}]`, 'gu');
const EMOJI_PIECE_TEST_RE = new RegExp(`[${EMOJI_PIECE_CHARS}]`, 'u');
const HAS_EMOJI_RE = new RegExp(`[${EMOJI_PIECE_CHARS}]`, 'u');
const BASE_EMOJI_RE = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;

/* Replacements that keep the meaning of a frequent mark without the emoji. */
function normaliseMarks(text) {
  return String(text ?? '')
    .replace(/\u2705/g, '✓')
    .replace(/\u2714/g, '✓')
    .replace(/\u274C/g, '✗')
    .replace(/[\u2196\u2197\u2198\u2199\u21A9\u2935]/g, '→');
}

/* Numeric entities for emoji, e.g. &#128640; or &#x1F680;. */
function stripEmojiEntities(text) {
  return String(text ?? '').replace(/&#(x?[0-9a-f]+);/gi, (match, code) => {
    const cp = code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : parseInt(code, 10);
    if (!Number.isFinite(cp) || cp < 0 || cp > 0x10ffff) return match;
    const ch = String.fromCodePoint(cp);
    if (ALLOWED.has(ch)) return match;
    return EMOJI_PIECE_TEST_RE.test(ch) ? '' : match;
  });
}

function stripEmojiTextDetailed(text, { marks = true } = {}) {
  let out = stripEmojiEntities(text);
  if (marks) out = normaliseMarks(out);

  for (const [ch, ph] of PLACEHOLDERS) out = out.split(ch).join(ph);

  let count = 0;
  out = out.replace(EMOJI_PIECE_RE, () => {
    count++;
    return '';
  });

  for (const [ph, ch] of PLACEHOLDER_TO_CHAR) out = out.split(ph).join(ch);
  return { text: out, count };
}

function stripEmojiText(text, options) {
  return stripEmojiTextDetailed(text, options).text;
}

function encodeJsEscape(cp) {
  if (cp <= 0xffff) return `\\u${cp.toString(16).toUpperCase().padStart(4, '0')}`;
  const v = cp - 0x10000;
  const hi = 0xd800 + (v >> 10);
  const lo = 0xdc00 + (v & 0x3ff);
  return `\\u${hi.toString(16).toUpperCase()}\\u${lo.toString(16).toUpperCase()}`;
}

function decodeEscapeRun(run) {
  const tokens = run.match(/\\u(?:\{[0-9a-fA-F]{1,6}\}|[0-9a-fA-F]{4})/g) || [];
  const cps = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    let cp = parseInt(token[2] === '{' ? token.slice(3, -1) : token.slice(2), 16);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < tokens.length) {
      const next = tokens[i + 1];
      const lo = parseInt(next[2] === '{' ? next.slice(3, -1) : next.slice(2), 16);
      if (lo >= 0xdc00 && lo <= 0xdfff) {
        cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
        i++;
      }
    }
    cps.push(cp);
  }
  let decoded = '';
  for (const cp of cps) {
    try { decoded += String.fromCodePoint(cp); } catch { decoded += '\uFFFD'; }
  }
  return decoded;
}

const ESCAPE_RUN_RE = /(?:\\u(?:\{[0-9a-fA-F]{1,6}\}|[0-9a-fA-F]{4}))+/g;

/* Clean emoji that are written as JS/JSON unicode escapes, e.g. "\u2705".
   Only rewrites escape runs that decode to a real picture emoji, so regex
   ranges such as [\u200C-\u200D] stay untouched. */
function stripEscapedEmojiInJs(text) {
  return String(text ?? '').replace(ESCAPE_RUN_RE, (run) => {
    const decoded = decodeEscapeRun(run);
    if (!BASE_EMOJI_RE.test(decoded)) return run;
    const cleaned = stripEmojiText(decoded, { marks: true });
    let out = '';
    for (const ch of cleaned) out += encodeJsEscape(ch.codePointAt(0));
    return out;
  });
}

function findEscapedEmoji(text) {
  const out = [];
  const source = String(text ?? '');
  ESCAPE_RUN_RE.lastIndex = 0;
  let m;
  while ((m = ESCAPE_RUN_RE.exec(source))) {
    const decoded = decodeEscapeRun(m[0]);
    if (!BASE_EMOJI_RE.test(decoded)) continue;
    for (const ch of decoded) {
      if (ALLOWED.has(ch) || !EMOJI_PIECE_TEST_RE.test(ch)) continue;
      out.push({ index: m.index, raw: m[0], ch });
    }
  }
  return out;
}

function findEntityEmoji(text) {
  const out = [];
  const source = String(text ?? '');
  const re = /&#(x?[0-9a-f]+);/gi;
  let m;
  while ((m = re.exec(source))) {
    const cp = m[1][0].toLowerCase() === 'x' ? parseInt(m[1].slice(1), 16) : parseInt(m[1], 10);
    if (!Number.isFinite(cp) || cp < 0 || cp > 0x10ffff) continue;
    const ch = String.fromCodePoint(cp);
    if (ALLOWED.has(ch) || !EMOJI_PIECE_TEST_RE.test(ch)) continue;
    out.push({ index: m.index, raw: m[0], ch });
  }
  return out;
}

module.exports = {
  ALLOWED,
  EMOJI_PIECE_RE,
  HAS_EMOJI_RE,
  BASE_EMOJI_RE,
  normaliseMarks,
  stripEmojiEntities,
  stripEmojiText,
  stripEmojiTextDetailed,
  stripEscapedEmojiInJs,
  findEscapedEmoji,
  findEntityEmoji,
};
