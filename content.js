/**
 * BABE — Bullies And Bullying Eradicated
 * Built: 2026-06-12T13:10:50.053Z
 *
 * This file is generated.  Edit sources in src/ and run:
 *   node build.js
 */

// ── filters.js ──

(function () {
  'use strict';

  const SEVERE_TERMS = [
    // English
    'kill yourself', 'kys', 'end your life', 'go die', 'just die',
    'worthless piece of shit', 'waste of oxygen',
    'nobody likes you', 'no one likes you', 'everyone hates you',
    'should just give up', 'better off dead',
    'i hope you die', 'hope you get cancer',
    'fuck you dumb', 'stupid cunt', 'dumb cunt',
    'ugly ass', 'fat fuck', 'fat pig', 'fat cow',
    'retard', 'r3tard',
    'faggot', 'f@g', 'f4ggot',
    'nigger', 'n1gger', 'nigg3r',
    'tranny', 'tr4nny',
    'i will find you', 'come to your house', 'i know where you live',

    // Hinglish — Romanised
    'madarchod', 'maadarjaat', 'maa chuda', 'maa chudao',
    'muh me lele', 'muh me le', 'apni maa chuda',
    'bhenchod', 'behenchod', 'bhen ke lode', 'behen ke lode',
    'bhenkelode', 'bhen ke lawde',
    'bhosdike', 'bhosadi', 'bhosda', 'bhosdi', 'bhosdiwale',
    'bhosadike', 'bhosdi ke', 'bhosad',
    'randi', 'randiya', 'randikhana', 'randi khana',
    'randi rona', 'randibaaz', 'randi ka',
    'teri maa ki', 'teri maa', 'teri mummy', 'teri maa ka',
    'bhadve', 'bhadwa', 'bhadwi', 'bhadwe',
    'mc', 'bc', 'bkl',

    // Hinglish — Devanagari
    'मादरचोद', 'मादरजात', 'माँ चुदा', 'मां चुदा',
    'भेनचोद', 'भेन के लोडे', 'भेनकेलोडे',
    'भोसडीके', 'भोसडी', 'भोसडा', 'भोसड',
    'रंडी', 'रंडीखाना', 'रंडीबाज',
    'तेरी माँ की', 'तेरी मां की', 'तेरी मम्मी',
    'भड़वे', 'भड़वा',
    'बहनचोद', 'बहन के लोडे',
    'मुंह में ले', 'मुँह में लेले',
    'रंड', 'रंडी का', 'रंडी रोना'
  ];

  const MODERATE_TERMS = [
    // English
    'stupid', 'dumb', 'idiot', 'moron', 'loser',
    'shut up', 'shut the fuck up', 'stfu',
    'nobody cares', 'no one cares',
    'you suck', 'you\'re trash', 'you are trash',
    'garbage person', 'garbage human',
    'attention seeker', 'attention whore',
    'cry about it', 'cry more',
    'get a life', 'touch grass',
    'ratio', 'you\'re irrelevant', 'nobody asked',
    'brain dead', 'braindead', 'clown',

    // Hinglish — Romanised
    'chutiya', 'chutiye', 'chutiyaa', 'chutiyapa',
    'harami', 'haramkhor', 'haramzaade', 'haramzada',
    'harami sale', 'harami saala',
    'saale', 'saala', 'saali',
    'kamina', 'kamine', 'kameena', 'kamini',
    'gandu', 'gaandu', 'gandwe',
    'lawde', 'lode', 'lodu', 'lavde', 'laude',
    'lawda', 'loda', 'lowde',
    'jhantu', 'jhaantu', 'jhatu',
    'kutta', 'kutiya', 'kamine kutta',
    'suar', 'suar ki aulaad', 'suar ki aulad',
    'naali ke keede', 'naali ka keeda',
    'bakland', 'baklol', 'bakchod', 'bakchodi',
    'gawar', 'ganwar', 'ganvaar',
    'ullu', 'ullu ka pattha', 'ullu ke patthe',
    'nakli', 'fattu', 'darpok', 'darpoke',
    'chaka', 'chakka', 'chhakka',
    'napunsak', 'hijda', 'hijra',
    'bhadkhao', 'bhadkau',
    'dimag kharab', 'dimag ka dahi',
    'tatti', 'guh', 'gandagi', 'bakwas insaan',

    // Hinglish — Devanagari
    'चुटिया', 'चुटिये', 'चुटियापा',
    'हरामी', 'हरामखोर', 'हरामजादे',
    'साले', 'साला', 'साली',
    'कमीना', 'कमीने', 'कमीनी',
    'गांडू', 'गांड',
    'लवडे', 'लोडू', 'लौडे', 'लवड़ा',
    'झांटू', 'झाटू',
    'कुत्ता', 'कुतिया',
    'सुअर', 'सुअर की औलाद',
    'बकलैंड', 'बकलोल', 'बकचोद',
    'गंवार',
    'उल्लू', 'उल्लू का पट्ठा',
    'नकली', 'फट्टू', 'डरपोक',
    'हिजड़ा',
    'टट्टी', 'गू', 'बकवास इंसान',
    'छक्का', 'चक्का'
  ];

  const SHORT_TERMS = new Set(['mc', 'bc', 'bkl']);

  const LEET_MAP = {
    '0': 'o', '1': 'i', '2': 'z', '3': 'e', '4': 'a',
    '5': 's', '6': 'g', '7': 't', '8': 'b', '9': 'g',
    '@': 'a', '$': 's', '!': 'i', '+': 't', '|': 'l'
  };

  /**
   * Normalise text for comparison:
   *   - lowercase
   *   - resolve leet-speak substitutions (Latin only)
   *   - preserve Devanagari block (U+0900–U+097F)
   *   - collapse whitespace
   */
  function normalise(text) {
    let norm = text.toLowerCase();
    for (const [leet, ch] of Object.entries(LEET_MAP)) {
      norm = norm.split(leet).join(ch);
    }
    norm = norm.replace(/[^ऀ-ॿa-z0-9\s]/g, ' ');
    norm = norm.replace(/\s+/g, ' ').trim();
    return norm;
  }

  // First-person self-reference
  const FIRST_PERSON = /\b(?:i(?:\s+|'m|'ve|'ll|'d)|i\s+am|myself|me\s|my\s|i\s+feel|i\s+was|i\s+know|i\s+think|i\s+guess|i\s+mean|i'm\s)/i;

  // Second-person targeting
  const SECOND_PERSON = /\b(?:you(?:'re|'ve|'ll|'d|\s+r|\s+are|\s+should|\s+must|\s+need|\s+always|\s+never|\s+look|\s+so|\s+such|\s+really)?|ur\s|u\s+are|u\s+r)\b/i;

  function termMatches(normalised, normTerm, rawTerm) {
    if (SHORT_TERMS.has(rawTerm)) {
      const escaped = normTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp('\\b' + escaped + '\\b').test(normalised);
    }
    return normalised.includes(normTerm);
  }

  /**
   * Check text against the keyword lists.
   *
   * @param {string} text  Raw text from a text node.
   * @returns {{ matched: boolean, tier?: 'severe'|'moderate', matchedTerms?: string[], selfDeprecating?: boolean }}
   */
  function checkText(text) {
    if (!text || text.length < 2) return { matched: false };

    const normalised = normalise(text);
    const selfDep = FIRST_PERSON.test(text) && !SECOND_PERSON.test(text);

    for (const term of SEVERE_TERMS) {
      const n = normalise(term);
      if (n.length < 2) continue;
      if (termMatches(normalised, n, term)) {
        return { matched: true, tier: 'severe', matchedTerms: [term], selfDeprecating: selfDep };
      }
    }
    for (const term of MODERATE_TERMS) {
      const n = normalise(term);
      if (n.length < 2) continue;
      if (termMatches(normalised, n, term)) {
        return { matched: true, tier: 'moderate', matchedTerms: [term], selfDeprecating: selfDep };
      }
    }
    return { matched: false };
  }

  async function getSettings() {
    const defaults = { enabled: true, sensitivity: 'medium', customWords: [] };
    try {
      return await chrome.storage.sync.get(defaults);
    } catch (_) {
      return defaults;
    }
  }

  function shouldBlock(result, settings) {
    if (!settings.enabled) return false;
    if (result.tier === 'moderate' && result.selfDeprecating) return false;
    if (result.tier === 'severe') return true;
    if (result.tier === 'moderate' && settings.sensitivity !== 'low') return true;

    // Custom user-defined words
    if (settings.customWords && settings.customWords.length > 0) {
      const n = normalise(result._rawText || '');
      for (const w of settings.customWords) {
        if (w && n.includes(normalise(w))) return true;
      }
    }
    return false;
  }

  window.BABE = window.BABE || {};
  window.BABE.normalise = normalise;
  window.BABE.checkText = checkText;
  window.BABE.getSettings = getSettings;
  window.BABE.shouldBlock = shouldBlock;
  // Exported for position-mapping in overlay.js
  window.BABE.LEET_MAP = LEET_MAP;
  window.BABE.KEPT_CHARS = /[^ऀ-ॿa-z0-9\s]/;
})();

// ── overlay.js ──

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

// ── main.js ──

(function () {
  'use strict';

  const PLATFORM = (function () {
    const host = location.hostname;
    if (host.includes('twitter.com') || host.includes('x.com')) return 'twitter';
    if (host.includes('instagram.com')) return 'instagram';
    return null;
  })();

  if (!PLATFORM) return;

  const RESCAN_MS = PLATFORM === 'twitter' ? 3000 : 5000;
  const DEBOUNCE_MS = 250;

  const processed = new WeakSet();
  let enabled = true;

  /* ------------------------------------------------------------------
   * DOM helpers
   * ------------------------------------------------------------------ */

  function isInsideBlurred(node) {
    let el = node.parentElement;
    while (el) {
      if (el.classList && el.classList.contains('babe-word')) return true;
      el = el.parentElement;
    }
    return false;
  }

  function getTextNodes(root) {
    if (root.classList && root.classList.contains('babe-word')) return [];
    if (isInsideBlurred(root)) return [];

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.parentElement) return NodeFilter.FILTER_REJECT;
        const tag = node.parentElement.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' ||
            tag === 'INPUT'  || tag === 'TEXTAREA') {
          return NodeFilter.FILTER_REJECT;
        }
        if (isInsideBlurred(node)) return NodeFilter.FILTER_REJECT;
        if (node.textContent.trim().length < 3) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    return nodes;
  }

  /* ------------------------------------------------------------------
   * Processing
   * ------------------------------------------------------------------ */

  function truncate(text, max) {
    return text.length <= max ? text : text.slice(0, max) + '…';
  }

  async function logEntry(text, result) {
    try {
      const data = await chrome.storage.local.get('blockedLog');
      const log = data.blockedLog || [];
      log.unshift({
        text: truncate(text, 200),
        matchedTerm: result.matchedTerms[0],
        tier: result.tier,
        platform: PLATFORM,
        url: location.href,
        timestamp: Date.now()
      });
      if (log.length > 100) log.length = 100;
      await chrome.storage.local.set({ blockedLog: log });
    } catch (_) { /* storage may be full */ }
  }

  async function processTextNode(textNode) {
    if (processed.has(textNode)) return;
    processed.add(textNode);

    const rawText = textNode.textContent.trim();
    const result = window.BABE.checkText(rawText);
    if (!result.matched) return;

    result._rawText = rawText;
    const settings = await window.BABE.getSettings();
    if (!settings.enabled) return;

    // Check user-defined custom words
    if (settings.customWords && settings.customWords.length > 0) {
      const lower = rawText.toLowerCase().replace(/\s+/g, ' ').trim();
      for (const word of settings.customWords) {
        if (word && lower.includes(word.toLowerCase().trim())) {
          result.matched = true;
          result.tier = 'severe';
          result.selfDeprecating = false;
          result.matchedTerms = [word];
          break;
        }
      }
    }

    if (!window.BABE.shouldBlock(result, settings)) return;

    const blurred = window.BABE.blurWord(textNode, result.matchedTerms[0]);
    if (blurred) {
      logEntry(rawText, result);
      try { chrome.runtime.sendMessage({ action: 'incrementStat' }); } catch (_) {}
    }
  }

  async function scan(root) {
    if (!enabled) return;
    const nodes = getTextNodes(root);
    for (let i = 0; i < nodes.length; i++) {
      await processTextNode(nodes[i]);
    }
  }

  /* ------------------------------------------------------------------
   * Mutation observer (infinite scroll)
   * ------------------------------------------------------------------ */

  let scanTimer = null;

  function debouncedScan(el) {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(function () { scan(el); }, DEBOUNCE_MS);
  }

  function startObserver() {
    const selector = PLATFORM === 'twitter'
      ? '[data-testid="primaryColumn"], [role="main"], main, body'
      : 'main, article, body';

    const targets = document.querySelectorAll(selector);
    const target = targets.length > 0 ? targets[0] : document.body;

    const observer = new MutationObserver(function (mutations) {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            debouncedScan(node);
          }
        }
      }
    });
    observer.observe(target, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------------
   * Keyboard shortcut: Ctrl+Shift+B
   * ------------------------------------------------------------------ */

  function showBanner(state) {
    const old = document.getElementById('babe-banner');
    if (old) old.remove();

    const banner = document.createElement('div');
    banner.id = 'babe-banner';
    banner.textContent = state ? 'BABE: ON' : 'BABE: PAUSED';
    Object.assign(banner.style, {
      position: 'fixed', top: '16px', right: '16px', zIndex: '99999',
      padding: '10px 18px', borderRadius: '8px', fontSize: '14px',
      fontWeight: '700', fontFamily: 'system-ui, sans-serif', color: '#fff',
      background: state ? '#2d6a4f' : '#e63946',
      boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
      transition: 'opacity 0.4s', opacity: '1', pointerEvents: 'none'
    });
    document.body.appendChild(banner);
    setTimeout(function () {
      banner.style.opacity = '0';
      setTimeout(function () { if (banner.parentNode) banner.remove(); }, 400);
    }, 1500);
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey && e.shiftKey && e.key === 'B') {
      e.preventDefault();
      enabled = !enabled;
      chrome.storage.sync.set({ enabled: enabled });
      showBanner(enabled);
      if (enabled) scan(document.body);
    }
  });

  /* ------------------------------------------------------------------
   * Storage sync
   * ------------------------------------------------------------------ */

  chrome.storage.sync.get('enabled', function (data) {
    if (data.enabled !== undefined) enabled = data.enabled;
  });

  chrome.storage.onChanged.addListener(function (changes) {
    if (changes.enabled) {
      enabled = changes.enabled.newValue;
      if (enabled) scan(document.body);
    }
  });

  /* ------------------------------------------------------------------
   * Init
   * ------------------------------------------------------------------ */

  function init() {
    scan(document.body);
    startObserver();
    setInterval(function () { scan(document.body); }, RESCAN_MS);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
