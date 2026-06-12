chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(null, (items) => {
    if (items.enabled === undefined) {
      chrome.storage.sync.set({
        enabled: true,
        sensitivity: 'medium',
        customWords: [],
        stats: { hidden: 0 }
      });
    }
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getStats') {
    chrome.storage.sync.get('stats', (data) => {
      sendResponse(data.stats || { hidden: 0 });
    });
    return true;
  }
  if (message.action === 'incrementStat') {
    chrome.storage.sync.get('stats', (data) => {
      const stats = data.stats || { hidden: 0 };
      stats.hidden = (stats.hidden || 0) + 1;
      chrome.storage.sync.set({ stats });
    });
    return true;
  }
  if (message.action === 'getBlockedLog') {
    chrome.storage.local.get('blockedLog', (data) => {
      sendResponse(data.blockedLog || []);
    });
    return true;
  }
  if (message.action === 'clearBlockedLog') {
    chrome.storage.local.set({ blockedLog: [] }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});
