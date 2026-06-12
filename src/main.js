/**
 * BABE — Content-script entry point
 *
 * Detects the host platform (Twitter / Instagram), walks text
 * nodes, runs them through the detection engine, and blurs
 * matches inline.  Reacts to DOM mutations for infinite-scroll
 * pages and exposes a Ctrl+Shift+B toggle.
 */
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
