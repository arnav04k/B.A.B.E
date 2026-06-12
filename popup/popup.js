document.addEventListener('DOMContentLoaded', async () => {
  const enabledToggle = document.getElementById('enabled');
  const sensitivityRadios = document.querySelectorAll('input[name="sensitivity"]');
  const customWordsArea = document.getElementById('customWords');
  const saveWordsBtn = document.getElementById('saveWords');
  const hiddenCount = document.getElementById('hiddenCount');
  const resetStatsBtn = document.getElementById('resetStats');
  const viewLogBtn = document.getElementById('viewLog');

  async function loadSettings() {
    const defaults = {
      enabled: true,
      sensitivity: 'medium',
      customWords: [],
      stats: { hidden: 0 }
    };
    const settings = await chrome.storage.sync.get(defaults);

    enabledToggle.checked = settings.enabled;

    for (const radio of sensitivityRadios) {
      radio.checked = radio.value === settings.sensitivity;
    }

    customWordsArea.value = (settings.customWords || []).join('\n');

    hiddenCount.textContent = (settings.stats && settings.stats.hidden) ? settings.stats.hidden : 0;
  }

  enabledToggle.addEventListener('change', () => {
    chrome.storage.sync.set({ enabled: enabledToggle.checked });
  });

  for (const radio of sensitivityRadios) {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        chrome.storage.sync.set({ sensitivity: radio.value });
      }
    });
  }

  saveWordsBtn.addEventListener('click', () => {
    const words = customWordsArea.value
      .split('\n')
      .map(w => w.trim())
      .filter(w => w.length > 0);
    chrome.storage.sync.set({ customWords: words });
    saveWordsBtn.textContent = 'Saved!';
    setTimeout(() => { saveWordsBtn.textContent = 'Save'; }, 1200);
  });

  resetStatsBtn.addEventListener('click', () => {
    chrome.storage.sync.set({ stats: { hidden: 0 } });
    hiddenCount.textContent = '0';
  });

  viewLogBtn.addEventListener('click', () => {
    const logUrl = chrome.runtime.getURL('log/log.html');
    chrome.tabs.create({ url: logUrl });
  });

  await loadSettings();
});
