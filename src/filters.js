/**
 * BABE — Detection engine
 *
 * Normalises text and checks it against tiered keyword lists.
 * Results are routed through `shouldBlock` which applies
 * sensitivity settings and the self-deprecation heuristic.
 */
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
