/**
 * BABE — Inline blur overlay
 *
 * Injects minimal CSS and provides `blurWord` which finds
 * a matched term inside a text node, splits the node around
 * the match, and wraps only the offending word in a blurred
 * <span>.  Click to reveal.
 */
(function () {
  'use strict';

  function injectStyles() {
    if (document.getElementById('babe-styles')) return;

    const style = document.createElement('style');
    style.id = 'babe-styles';
    style.textContent = [
      '.babe-word{',
      '  filter:blur(4px);',
      '  padding:2px 5px;',
      '  margin:0 1px;',
      '  border-radius:5px;',
      '  background:rgba(120,120,120,0.08);',
      '  cursor:pointer;',
      '  transition:filter 0.3s ease, background 0.3s ease;',
      '  vertical-align:baseline;',
      '  display:inline-block;',
      '}',
      '.babe-word:hover{',
      '  filter:blur(1px);',
      '  background:rgba(120,120,120,0.15);',
      '}',
      '.babe-word.revealed{',
      '  filter:none;',
      '  background:transparent;',
      '  cursor:default;',
      '}'
    ].join('');
    document.head.appendChild(style);
  }

  /**
   * Locate `term` in `rawText` and return `{ idx, len }`.
   *
   * Fast path: case-insensitive substring match.
   * Fallback:  replicates every step of `normalise()` (lowercase →
   * leet-speak → strip disallowed chars → collapse whitespace →
   * trim) while building a position map back to the original text,
   * so leet-speak and punctuation-heavy terms are found at the
   * correct offset regardless of substitution complexity.
   */
  function findMatchPosition(rawText, term, normaliseFn) {
    // ── Fast path: verbatim case-insensitive match ──────────
    const directIdx = rawText.toLowerCase().indexOf(term.toLowerCase());
    if (directIdx >= 0) {
      return { idx: directIdx, len: term.length };
    }

    if (!normaliseFn) return null;

    var LEET_MAP = window.BABE.LEET_MAP || {};
    var KEPT_RE  = window.BABE.KEPT_CHARS || /[^a-z0-9\s]/;

    var normTerm = normaliseFn(term);
    if (!normTerm || normTerm.length < 2) return null;

    // ── Step 1: lowercase + leet substitutions ──────────────
    // All leet substitutions in LEET_MAP are 1-char → 1-char,
    // so the string length does not change and step1[i] maps
    // directly to rawText[i].
    var step1 = rawText.toLowerCase();
    for (var k in LEET_MAP) {
      if (LEET_MAP.hasOwnProperty(k)) {
        step1 = step1.split(k).join(LEET_MAP[k]);
      }
    }

    // ── Step 2: strip disallowed chars + collapse whitespace
    var step2 = '';
    var step2ToOrig = [];   // step2ToOrig[p] = position in rawText
    for (var i = 0; i < step1.length; i++) {
      var ch = step1[i];
      if (KEPT_RE.test(ch)) continue;
      // Collapse consecutive whitespace
      if (ch === ' ' && step2.slice(-1) === ' ') continue;
      step2ToOrig.push(i);
      step2 += ch;
    }

    // ── Step 3: trim (matches normalise's .trim()) ──────────
    var leading = 0;
    while (leading < step2.length && step2[leading] === ' ') leading++;
    var trimmed = step2.slice(leading).trimEnd();

    var normIdx = trimmed.indexOf(normTerm);
    if (normIdx < 0) return null;

    // Map back through the position tables
    var step2Start = leading + normIdx;
    var step2End   = step2Start + normTerm.length - 1;
    var startOrig  = step2ToOrig[step2Start];
    var endOrig    = step2ToOrig[step2End];

    if (startOrig == null || endOrig == null) return null;
    return { idx: startOrig, len: endOrig - startOrig + 1 };
  }

  /**
   * Split `textNode` around the occurrence of `term` and wrap
   * the matching portion in a blurred <span>.
   *
   * @returns {boolean}  Whether the word was successfully blurred.
   */
  function blurWord(textNode, term, normaliseFn) {
    injectStyles();

    const pos = findMatchPosition(textNode.textContent, term, normaliseFn || window.BABE.normalise);
    if (!pos || pos.idx < 0) return false;

    try {
      const afterNode = textNode.splitText(pos.idx);
      const matchNode = afterNode.splitText(pos.len);

      const span = document.createElement('span');
      span.className = 'babe-word';
      span.title = 'Hidden by BABE — click to reveal';
      afterNode.parentNode.insertBefore(span, afterNode);
      span.appendChild(afterNode);

      span.addEventListener('click', function (e) {
        e.stopPropagation();
        span.classList.add('revealed');
        span.title = '';
      });

      return true;
    } catch (_) {
      return false;
    }
  }

  window.BABE = window.BABE || {};
  window.BABE.blurWord = blurWord;
  window.BABE.findMatchPosition = findMatchPosition;
})();
